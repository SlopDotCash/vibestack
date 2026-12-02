import { execFile, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import type { Plugin } from "vite";
import { defineCommand, type CliContext, type CommandResult, type FlagSpecs, type FlagValues } from "../runner.ts";
import { readJsonRecord } from "../workspace.ts";

type NonEmpty<T> = readonly [T, ...T[]];

interface UsbForward {
  readonly command: string;
  readonly url: string;
}

type Platform = "ios" | "android";

interface Opened {
  readonly platform: Platform;
  readonly device: string;
  readonly name: string;
  readonly booted: boolean;
  readonly url: string;
}

interface DeviceServer {
  readonly app: string;
  readonly reused: boolean;
  readonly port: number;
  readonly urls: NonEmpty<string>;
  readonly warning?: string;
  readonly usb?: UsbForward;
  readonly opened?: NonEmpty<Opened>;
}

interface Simulator {
  readonly udid: string;
  readonly name: string;
  readonly booted: boolean;
}

interface AndroidSdk {
  readonly adb: string;
  readonly emulator: string;
}

type AndroidChoice =
  | { readonly kind: "attached"; readonly serial: string; readonly name: string }
  | { readonly kind: "avd"; readonly name: string };

type Choice =
  | { readonly platform: "ios"; readonly simulator: Simulator }
  | { readonly platform: "android"; readonly sdk: AndroidSdk; readonly device: AndroidChoice };

interface Ran {
  readonly ok: boolean;
  readonly out: string;
  readonly err: string;
}

class Refusal extends Error {
  readonly exitCode: 1 | 2;
  constructor(message: string, exitCode: 1 | 2) {
    super(message);
    this.exitCode = exitCode;
  }
}

type PortState = "ours" | "taken" | "free";

const PORTS_TRIED = 20;
const PROBE_MS = 2000;
const STEP_MS = 60_000;
const BOOT_MS = 300_000;
const CONSOLE_PORTS = { first: 5554, last: 5584 };
const ANDROID_BOOTED = 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done';
const APP_DIR_PATH = "__vibestack/app-dir";
const EXPOSURE = "Anyone on this network can open this server and read the project's files through it while it runs.";
const PLATFORMS: readonly Platform[] = ["ios", "android"];
const PLATFORM_NAMES: Readonly<Record<Platform, string>> = { ios: "iOS Simulator", android: "Android emulator" };
const VIRTUAL_INTERFACE = /^(utun|tun|tap|ppp|docker|br-|bridge|virbr|veth|vmnet|vboxnet|tailscale|zt|wg)/i;

function lanAddresses(): string[] {
  return Object.entries(os.networkInterfaces())
    .flatMap(([name, entries]) => (entries ?? []).map((entry) => ({ ...entry, virtual: VIRTUAL_INTERFACE.test(name) || entry.address.startsWith("169.254.") })))
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .sort((a, b) => Number(a.virtual) - Number(b.virtual))
    .map((entry) => entry.address);
}

function answersLoopback(host: string): boolean {
  return host.startsWith("127.") || host === "0.0.0.0";
}

function loopbackOnly(host: string): string {
  return `--ios and --android open the app at localhost, which a server on --host ${host} does not answer: pass --host 127.0.0.1, or no --host.`;
}

function executable(binary: string): string {
  return process.platform === "win32" ? `${binary}.exe` : binary;
}

function onPath(binary: string): boolean {
  return (process.env.PATH ?? "").split(path.delimiter).some((dir) => dir !== "" && fs.existsSync(path.join(dir, executable(binary))));
}

function androidSdk(): AndroidSdk {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(os.homedir(), process.platform === "darwin" ? "Library/Android/sdk" : "Android/Sdk");
  const tool = (dir: string, binary: string) => {
    const inSdk = path.join(sdk, dir, executable(binary));
    return fs.existsSync(inSdk) ? inSdk : binary;
  };
  return { adb: tool("platform-tools", "adb"), emulator: tool("emulator", "emulator") };
}

function execute(file: string, args: readonly string[], options: { readonly timeout?: number; readonly signal?: AbortSignal } = {}): Promise<Ran> {
  return new Promise((resolve) => {
    execFile(file, args, { encoding: "utf8", timeout: options.timeout ?? STEP_MS, ...(options.signal ? { signal: options.signal } : {}) }, (error, out, err) => {
      resolve({ ok: error === null, out, err: err.trim() || (error?.message ?? "") });
    });
  });
}

async function must(file: string, args: readonly string[], timeout?: number): Promise<string> {
  const ran = await execute(file, args, timeout === undefined ? {} : { timeout });
  if (!ran.ok) throw new Refusal(`${[path.basename(file), ...args].join(" ")} failed: ${ran.err}`, 1);
  return ran.out;
}

function lines(text: string): string[] {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

function simulators(listed: unknown): readonly Simulator[] {
  const devices = typeof listed === "object" && listed !== null && "devices" in listed && typeof listed.devices === "object" && listed.devices !== null ? listed.devices : {};
  return Object.entries(devices)
    .flatMap(([runtime, entries]: [string, unknown]) => {
      const version = /SimRuntime\.iOS-(\d+)-(\d+)$/.exec(runtime);
      if (version === null || !Array.isArray(entries)) return [];
      return entries.flatMap((entry: unknown) => {
        const { udid, name, state } = typeof entry === "object" && entry !== null ? entry as Record<string, unknown> : {};
        return typeof udid === "string" && typeof name === "string" ? [{ udid, name, booted: state === "Booted", ios: Number(version[1]) * 1000 + Number(version[2]) }] : [];
      });
    })
    .sort((a, b) => b.ios - a.ios)
    .map(({ udid, name, booted }) => ({ udid, name, booted }));
}

function chooseSimulator(available: readonly Simulator[], current: string | undefined, target: string | undefined): Simulator {
  const named = (list: readonly Simulator[]) => list.map((simulator) => `${simulator.name} (${simulator.udid})`).join(", ");
  if (target !== undefined) {
    const matches = available.filter((simulator) => simulator.udid === target || simulator.name === target);
    const found = matches.find((simulator) => simulator.booted) ?? matches[0];
    if (found === undefined) throw new Refusal(`No available simulator is named "${target}"; there are ${named(available) || "none"}.`, 2);
    return found;
  }
  const booted = available.filter((simulator) => simulator.booted);
  if (booted.length > 1) throw new Refusal(`${String(booted.length)} simulators are booted: pass --target with one of ${named(booted)}.`, 2);
  const found = booted[0] ?? available.find((simulator) => simulator.udid === current) ?? available.find((simulator) => simulator.name.startsWith("iPhone"));
  if (found === undefined) throw new Refusal("--ios found no iPhone simulator: add one in Xcode, under Window > Devices and Simulators.", 1);
  return found;
}

async function chooseIos(target: string | undefined): Promise<Choice> {
  const listed = await execute("xcrun", ["simctl", "list", "devices", "available", "--json"]);
  if (!listed.ok) throw new Refusal(`--ios needs Xcode's Simulator: ${listed.err}`, 1);
  const current = target === undefined ? (await execute("defaults", ["read", "com.apple.iphonesimulator", "CurrentDeviceUDID"])).out.trim() : "";
  return { platform: "ios", simulator: chooseSimulator(simulators(JSON.parse(listed.out)), current || undefined, target) };
}

async function chooseAndroid(target: string | undefined): Promise<Choice> {
  const sdk = androidSdk();
  const listed = await execute(sdk.adb, ["devices"]);
  if (!listed.ok) throw new Refusal(`--android needs the Android SDK's adb: install Android Studio, or set ANDROID_HOME. ${listed.err}`, 1);
  const serials = lines(listed.out).slice(1).map((line) => line.split(/\s+/)).filter(([, state]) => state === "device" || state === "offline").map(([serial]) => serial ?? "");
  const attached = await Promise.all(serials.map(async (serial) => {
    if (!serial.startsWith("emulator-")) return { serial, name: serial, err: "" };
    const named = await execute(sdk.adb, ["-s", serial, "emu", "avd", "name"]);
    return { serial, name: named.ok ? lines(named.out)[0] : undefined, err: named.err };
  }));
  const avds = lines((await execute(sdk.emulator, ["-list-avds"])).out).filter((line) => /^[\w.-]+$/.test(line));
  const choose = (device: AndroidChoice): Choice => ({ platform: "android", sdk, device });
  const running = attached.find((device) => device.serial === target || device.name === target);
  if (running !== undefined) return choose({ kind: "attached", serial: running.serial, name: running.name ?? running.serial });
  const unnamed = attached.find((device) => device.name === undefined);
  if (target !== undefined && avds.includes(target) && unnamed !== undefined) {
    throw new Refusal(`${unnamed.serial} did not say which AVD it runs, so ${target} may be running there already: pass --target ${unnamed.serial} to open it. ${unnamed.err}`.trim(), 1);
  }
  if (target !== undefined && avds.includes(target)) return choose({ kind: "avd", name: target });
  const listing = `attached: ${attached.map((device) => device.serial).join(", ") || "none"}; AVDs: ${avds.join(", ") || "none"}`;
  if (target !== undefined) throw new Refusal(`No attached device or AVD is "${target}" (${listing}).`, 2);
  const [only, ...more] = attached;
  if (only !== undefined && more.length === 0) return choose({ kind: "attached", serial: only.serial, name: only.name ?? only.serial });
  const [avd, ...moreAvds] = avds;
  if (only === undefined && avd !== undefined && moreAvds.length === 0) return choose({ kind: "avd", name: avd });
  if (only === undefined && avd === undefined) throw new Refusal("--android found no device: create an AVD in Android Studio's Device Manager, or attach a phone with USB debugging on.", 1);
  throw new Refusal(`Pass --target with the device to open (${listing}).`, 2);
}

async function freeConsolePort(): Promise<number> {
  for (let port = CONSOLE_PORTS.first; port <= CONSOLE_PORTS.last; port += 2) {
    if (!(await accepts("127.0.0.1", port)) && !(await accepts("127.0.0.1", port + 1))) return port;
  }
  throw new Refusal(`Every emulator console port from ${String(CONSOLE_PORTS.first)} to ${String(CONSOLE_PORTS.last)} is in use.`, 1);
}

async function bootAvd(sdk: AndroidSdk, name: string): Promise<string> {
  const port = await freeConsolePort();
  const serial = `emulator-${String(port)}`;
  const log = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-emulator-")), `${name}.log`);
  const output = fs.openSync(log, "wx");
  const emulator = spawn(sdk.emulator, ["-avd", name, "-port", String(port)], { detached: true, stdio: ["ignore", output, output] });
  fs.closeSync(output);
  emulator.unref();
  let stop = () => undefined;
  const stopped = new Promise<"stopped">((resolve) => { stop = () => { resolve("stopped"); }; });
  emulator.once("exit", stop);
  const waiting = new AbortController();
  const booted = await Promise.race([execute(sdk.adb, ["-s", serial, "wait-for-device", "shell", ANDROID_BOOTED], { timeout: BOOT_MS, signal: waiting.signal }), stopped]);
  emulator.off("exit", stop);
  if (booted === "stopped") {
    waiting.abort();
    throw new Refusal(`The emulator stopped before ${name} booted; its output is in ${log}.`, 1);
  }
  if (!booted.ok) throw new Refusal(`${name} did not boot within ${String(BOOT_MS / 1000)} s: ${booted.err}`, 1);
  return serial;
}

async function open(choice: Choice, port: number, url: string): Promise<Opened> {
  if (choice.platform === "ios") {
    const { udid, name, booted } = choice.simulator;
    await must("xcrun", ["simctl", "bootstatus", udid, "-b"], BOOT_MS);
    await must("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", udid]);
    await must("xcrun", ["simctl", "openurl", udid, url]);
    return { platform: "ios", device: udid, name, booted: !booted, url };
  }
  const { sdk, device } = choice;
  const serial = device.kind === "avd" ? await bootAvd(sdk, device.name) : device.serial;
  if (device.kind === "attached") await must(sdk.adb, ["-s", serial, "wait-for-device", "shell", ANDROID_BOOTED], BOOT_MS);
  await must(sdk.adb, ["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`]);
  const started = await must(sdk.adb, ["-s", serial, "shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url]);
  if (started.includes("Error")) throw new Refusal(`${serial} could not open ${url}: ${started.trim()}`, 1);
  return { platform: "android", device: serial, name: device.name, booted: device.kind === "avd", url };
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

function formatDevice(server: DeviceServer, qr: string, again: string, loopback: boolean): readonly string[] {
  const hinted = loopback ? PLATFORMS.filter((platform) => (platform !== "ios" || process.platform === "darwin") && !server.opened?.some((opened) => opened.platform === platform)) : [];
  return [
    qr,
    "",
    ...server.urls,
    "Open it on a phone on this Wi-Fi.",
    ...(server.warning === undefined ? [] : [server.warning]),
    ...(server.usb ? [`Android over USB: ${server.usb.command}, then ${server.usb.url}`] : []),
    ...(server.opened ?? []).map((opened) => `Opened in ${opened.name}${opened.booted ? ", which this run booted" : ""}: ${opened.url}`),
    ...hinted.map((platform) => `${PLATFORM_NAMES[platform]}: pnpm cli device --${platform} ${again}`),
    server.reused ? `Already serving on port ${String(server.port)}.` : "Serving until Ctrl+C.",
  ];
}

const deviceFlags = {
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
  ios: {
    kind: "boolean",
    description: "Open the app in an iOS Simulator, booting one if none is",
  },
  android: {
    kind: "boolean",
    description: "Open the app in an Android emulator, or a phone attached over USB, booting the only AVD if none is attached",
  },
  target: {
    kind: "string",
    description: "The simulator's name or UDID, or the AVD's name or adb serial, to open with --ios or --android",
  },
} as const satisfies FlagSpecs;

type DeviceFlags = FlagValues<typeof deviceFlags>;

export const deviceCommand = defineCommand({
  name: "device",
  summary: "Serve the app on the local network with hot reload, and print a QR code for a phone",
  usage: "pnpm cli device [--app <path>] [--port <number>] [--host <address>] [--ios] [--android] [--target <device>] [--json]",
  flags: deviceFlags,
  run: ({ flags }, ctx) => serve(flags, ctx).catch((error: unknown) => {
    if (error instanceof Refusal) return { ok: false, message: error.message, exitCode: error.exitCode };
    throw error;
  }),
});

async function serve(flags: DeviceFlags, ctx: CliContext): Promise<CommandResult> {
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
  const platforms = PLATFORMS.filter((platform) => flags[platform]);
  if (flags.target !== undefined && platforms.length !== 1) {
    return { ok: false, message: "--target names one device: pass it with --ios or with --android.", exitCode: 2 };
  }
  if (platforms.length > 0 && flags.host !== undefined && !answersLoopback(flags.host)) {
    return { ok: false, message: loopbackOnly(flags.host), exitCode: 2 };
  }
  const choices: Choice[] = [];
  for (const platform of platforms) choices.push(platform === "ios" ? await chooseIos(flags.target) : await chooseAndroid(flags.target));
  const [firstHost, ...otherHosts] = flags.host === undefined ? lanAddresses() : [flags.host];
  if (firstHost === undefined) {
    return { ok: false, message: "This computer has no network address: join the Wi-Fi the phone is on, or pass --host 127.0.0.1 with --ios or --android.", exitCode: 1 };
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
  const loopback = await accepts("127.0.0.1", chosen.port);
  const local = url("localhost", chosen.port);
  const opening = async (): Promise<Opened[]> => {
    if (choices.length > 0 && !loopback) throw new Refusal(loopbackOnly(firstHost), 2);
    const opened: Opened[] = [];
    for (const choice of choices) opened.push(await open(choice, chosen.port, local));
    return opened;
  };
  const [opened, ...moreOpened] = await opening().catch(async (error: unknown) => {
    if (!chosen.reused) await server.close();
    throw error;
  });
  const { adb } = androidSdk();
  const data: DeviceServer = {
    app,
    reused: chosen.reused,
    port: chosen.port,
    urls: [url(firstHost, chosen.port), ...otherHosts.map((host) => url(host, chosen.port))],
    ...(firstHost.startsWith("127.") ? {} : { warning: EXPOSURE }),
    ...(opened === undefined ? {} : { opened: [opened, ...moreOpened] }),
    ...(!flags.android && loopback && (path.isAbsolute(adb) || onPath(adb)) ? { usb: { command: `${adb} reverse tcp:${String(chosen.port)} tcp:${String(chosen.port)}`, url: local } } : {}),
  };
  const { renderUnicodeCompact } = await import("uqr");
  const again = [...(flags.app === undefined ? [] : [`--app ${flags.app}`]), `--port ${String(chosen.port)}`, ...(flags.host === undefined ? [] : [`--host ${flags.host}`])].join(" ");
  return { ok: true, data, lines: formatDevice(data, renderUnicodeCompact(data.urls[0]), again, loopback) };
}
