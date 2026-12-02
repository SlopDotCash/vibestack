import { execFile, spawn } from "node:child_process";
import { X509Certificate } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { text } from "node:stream/consumers";
import type { Plugin, UserConfig, ViteDevServer } from "vite";
import type { CliContext, CommandResult } from "../runner.ts";
import { findBin, readJsonRecord } from "../workspace.ts";

type NonEmpty<T> = readonly [T, ...T[]];

export interface DeviceFlags {
  readonly app: string | undefined;
  readonly port: string | undefined;
  readonly host: string | undefined;
  readonly ios: boolean;
  readonly android: boolean;
  readonly target: string | undefined;
  readonly https: boolean;
}

interface UsbForward {
  readonly command: string;
  readonly url: string;
}

interface Forwarded {
  readonly serial: string;
  readonly ports: NonEmpty<number>;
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
  readonly bonjour?: string;
  readonly warning?: string;
  readonly forwarded?: NonEmpty<Forwarded>;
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

interface Forwarding {
  readonly sdk: AndroidSdk;
  readonly ports: NonEmpty<number>;
  readonly present: ReadonlySet<string>;
}

interface Certificate {
  readonly key: Buffer;
  readonly cert: Buffer;
}

interface Shown {
  readonly qr: string;
  readonly again: string;
  readonly loopback: boolean;
  readonly watched: string | undefined;
}

interface Ran {
  readonly ok: boolean;
  readonly out: string;
  readonly err: string;
}

interface ViteHints {
  readonly port: number;
  readonly base: string;
  readonly canFastReuse: boolean;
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
const DEFAULT_VITE_PORT = 5173;
const TCP_PROBE_MS = 250;
const PROBE_MS = 2000;
const CLEANUP_MS = 10_000;
const STEP_MS = 60_000;
const BOOT_MS = 300_000;
const CERTIFICATE_DAYS = 30;
const CONSOLE_PORTS = { first: 5554, last: 5584 };
const ANDROID_BOOTED = 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done';
const APP_DIR_PATH = "__vibestack/app-dir";
const EXPOSURE = "Anyone on this network can open this server and read the project's files through it while it runs.";
const PLATFORMS: readonly Platform[] = ["ios", "android"];
const PLATFORM_NAMES: Readonly<Record<Platform, string>> = { ios: "iOS Simulator", android: "Android emulator" };
const VIRTUAL_INTERFACE = /^(utun|tun|tap|ppp|docker|br-|bridge|virbr|veth|vmnet|vboxnet|tailscale|zt|wg|awdl|llw|anpi|ap\d)/i;
const WIFI_INTERFACE = "en0";
const LOCAL_NAMES: ReadonlySet<string> = new Set(["localhost", "127.0.0.1", "[::1]"]);

function lanAddresses(): string[] {
  return Object.entries(os.networkInterfaces())
    .flatMap(([name, entries]) => (entries ?? []).map((entry) => ({ ...entry, wifi: name === WIFI_INTERFACE, virtual: VIRTUAL_INTERFACE.test(name) || entry.address.startsWith("169.254.") })))
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .sort((a, b) => Number(a.virtual) - Number(b.virtual) || Number(b.wifi) - Number(a.wifi))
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

function execute(file: string, args: readonly string[], options: { readonly cwd?: string; readonly maxBuffer?: number; readonly timeout?: number; readonly signal?: AbortSignal } = {}): Promise<Ran> {
  return new Promise((resolve) => {
    execFile(
      file,
      args,
      {
        encoding: "utf8",
        timeout: options.timeout ?? STEP_MS,
        ...(options.cwd !== undefined ? { cwd: options.cwd } : {}),
        ...(options.maxBuffer !== undefined ? { maxBuffer: options.maxBuffer } : {}),
        ...(options.signal ? { signal: options.signal } : {}),
      },
      (error, out, err) => {
        resolve({ ok: error === null, out, err: err.trim() || (error?.message ?? "") });
      },
    );
  });
}

async function must(file: string, args: readonly string[], timeout?: number): Promise<string> {
  const ran = await execute(file, args, timeout === undefined ? {} : { timeout });
  if (!ran.ok) throw new Refusal(`${[path.basename(file), ...args].join(" ")} failed: ${ran.err}`, 1);
  return ran.out;
}

function lines(content: string): string[] {
  return content.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

function serialsIn(listing: string, states: readonly string[]): string[] {
  return lines(listing).map((line) => line.split(/\s+/)).filter(([, state = ""]) => states.includes(state)).map(([serial = ""]) => serial);
}

function reverseArgs(serial: string, port: number): string[] {
  return ["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`];
}

async function forwardAttached(sdk: AndroidSdk, ports: NonEmpty<number>, serials: readonly string[], already: ReadonlySet<string>, complain: (msg: string) => void): Promise<Set<string>> {
  const forwarded = new Set<string>();
  for (const serial of serials) {
    const failed = already.has(serial) ? undefined : (await Promise.all(ports.map((port) => execute(sdk.adb, reverseArgs(serial, port))))).find((ran) => !ran.ok);
    if (failed === undefined) forwarded.add(serial);
    else complain(`adb could not forward ${serial}: ${failed.err}\n`);
  }
  return forwarded;
}

function trackedListings(): (chunk: string) => string[] {
  let pending = "";
  return (chunk) => {
    pending += chunk;
    const whole: string[] = [];
    for (let end = 4 + Number.parseInt(pending.slice(0, 4), 16); pending.length >= end; end = 4 + Number.parseInt(pending.slice(0, 4), 16)) {
      whole.push(pending.slice(4, end));
      pending = pending.slice(end);
    }
    return whole;
  };
}

function proxyPorts(proxy: ViteDevServer["config"]["server"]["proxy"]): number[] {
  return Object.values(proxy ?? {}).flatMap((entry) => {
    const target = typeof entry === "string" ? entry : entry.target;
    const url = typeof target === "string" ? URL.parse(target) : null;
    return url !== null && LOCAL_NAMES.has(url.hostname) && url.port !== "" ? [Number(url.port)] : [];
  });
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
  const serials = serialsIn(listed.out, ["device", "offline"]);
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

async function open(choice: Choice, ports: NonEmpty<number>, url: string): Promise<Opened> {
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
  for (const port of ports) await must(sdk.adb, reverseArgs(serial, port));
  const started = await must(sdk.adb, ["-s", serial, "shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url]);
  if (started.includes("Error")) throw new Refusal(`${serial} could not open ${url}: ${started.trim()}`, 1);
  return { platform: "android", device: serial, name: device.name, booted: device.kind === "avd", url };
}

function accepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port, timeout: TCP_PROBE_MS });
    const settle = (isOpen: boolean) => {
      socket.destroy();
      resolve(isOpen);
    };
    socket.once("connect", () => { settle(true); });
    socket.once("error", () => { settle(false); });
    socket.once("timeout", () => { settle(false); });
  });
}

async function servesApp(baseUrl: string, root: string, ca: Buffer | undefined): Promise<boolean> {
  const url = new URL(APP_DIR_PATH, baseUrl);
  const answer = await new Promise<string | undefined>((resolve) => {
    const read = (response: http.IncomingMessage) => {
      if (response.statusCode === 200) resolve(text(response).catch(() => undefined));
      else resolve(undefined);
      response.resume();
    };
    const request = url.protocol === "https:" ? https.get(url, { agent: false, timeout: PROBE_MS, ca }, read) : http.get(url, { agent: false, timeout: PROBE_MS }, read);
    request.once("timeout", () => { request.destroy(); });
    request.once("error", () => { resolve(undefined); });
  });
  return answer === root;
}

function answerAppDir(root: string, onClose: () => Promise<unknown> | undefined): Plugin {
  return {
    name: "vibestack-device-app-dir",
    config(userConfig: UserConfig): UserConfig {
      if (userConfig.server?.allowedHosts === true) return {};
      const existing = Array.isArray(userConfig.server?.allowedHosts) ? userConfig.server.allowedHosts : [];
      return existing.includes(".local") ? {} : { server: { allowedHosts: [".local"] } };
    },
    configureServer(server) {
      const at = `${server.config.base}${APP_DIR_PATH}`;
      server.middlewares.use((req, res, next) => {
        if (req.url === at) res.end(root);
        else next();
      });
    },
    async closeServer() {
      await onClose();
    },
  };
}

function readViteHints(appDir: string): ViteHints {
  const configPath = path.join(appDir, "vite.config.ts");
  if (!fs.existsSync(configPath)) return { port: DEFAULT_VITE_PORT, base: "/", canFastReuse: true };
  const content = fs.readFileSync(configPath, "utf8");
  const portMatch = /\bport\s*:\s*(\d{2,5})\b/.exec(content);
  const parsedPort = portMatch ? Number(portMatch[1]) : DEFAULT_VITE_PORT;
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : DEFAULT_VITE_PORT;
  const baseMatch = /\bbase\s*:\s*["']([^"']+)["']/.exec(content);
  const rawBase = baseMatch?.[1] ?? "/";
  const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
  const canFastReuse = !/\b(?:proxy|https)\s*:/.test(content);
  return { port, base, canFastReuse };
}

async function portState(baseUrl: (port: number) => string, host: string, port: number, root: string, ca: Buffer | undefined): Promise<PortState> {
  if (await accepts(host, port)) return (await servesApp(baseUrl(port), root, ca)) ? "ours" : "taken";
  return (await accepts("localhost", port)) ? "taken" : "free";
}

async function choosePortFast(first: number, tries: number, state: (port: number) => Promise<PortState>): Promise<{ readonly port: number; readonly reused: boolean } | undefined> {
  if (first < 1 || first > 65535) return undefined;
  const firstState = await state(first).catch(() => "taken" as const);
  if (firstState === "ours") return { port: first, reused: true };
  if (tries <= 1) return firstState === "free" ? { port: first, reused: false } : undefined;
  const rest: number[] = [];
  for (let offset = 0; offset < tries - 1; offset += 1) {
    const candidate = first + offset + 1;
    if (candidate <= 65535) rest.push(candidate);
  }
  if (rest.length === 0) return firstState === "free" ? { port: first, reused: false } : undefined;
  return new Promise((resolve) => {
    const results = new Array<PortState | undefined>(rest.length);
    let remaining = rest.length;
    let settled = false;
    for (let i = 0; i < rest.length; i += 1) {
      const idx = i;
      const candidate = rest[idx];
      void state(candidate)
        .catch(() => "taken" as const)
        .then((portResult) => {
          if (settled) return;
          results[idx] = portResult;
          if (portResult === "ours") {
            settled = true;
            resolve({ port: candidate, reused: true });
            return;
          }
          remaining -= 1;
          if (remaining === 0) {
            settled = true;
            if (firstState === "free") {
              resolve({ port: first, reused: false });
              return;
            }
            const freeIdx = results.indexOf("free");
            resolve(freeIdx >= 0 ? { port: rest[freeIdx], reused: false } : undefined);
          }
        });
    }
  });
}

async function bonjourName(): Promise<string | undefined> {
  const named = process.platform === "darwin" ? (await execute("scutil", ["--get", "LocalHostName"], { timeout: PROBE_MS })).out.trim() : "";
  return named === "" ? undefined : `${named}.local`;
}

async function certificate(rootDir: string, names: readonly string[]): Promise<Certificate> {
  const dir = path.join(rootDir, ".cache", "device-tls");
  const keyFile = path.join(dir, "key.pem");
  const certFile = path.join(dir, "cert.pem");
  const read = (): Certificate => ({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) });
  const covers = (made: X509Certificate) => made.validToDate > new Date() && names.every((name) => (net.isIPv4(name) ? made.checkIP(name) : made.checkHost(name)) !== undefined);
  if (fs.existsSync(keyFile) && fs.existsSync(certFile) && covers(new X509Certificate(fs.readFileSync(certFile)))) return read();
  fs.mkdirSync(dir, { recursive: true });
  const alternatives = names.map((name) => `${net.isIPv4(name) ? "IP" : "DNS"}:${name}`).join(",");
  const made = await execute("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", String(CERTIFICATE_DAYS), "-subj", "/CN=vibestack device", "-addext", `subjectAltName=${alternatives}`, "-keyout", keyFile, "-out", certFile]);
  if (!made.ok) throw new Refusal(`--https needs openssl to make this computer's certificate: ${made.err}`, 1);
  return read();
}

async function buildDependenciesAsync(rootDir: string, name: string): Promise<string | undefined> {
  const turbo = createRequire(path.join(rootDir, "package.json")).resolve("turbo/bin/turbo");
  const tasks = readJsonRecord(path.join(rootDir, "turbo.json"))?.tasks;
  const generated = typeof tasks === "object" && tasks !== null && "//#gen" in tasks ? ["//#gen"] : [];
  const built = await execute(
    process.execPath,
    [turbo, "run", ...generated, "build", `--filter=${name}^...`, "--output-logs=errors-only"],
    { cwd: rootDir, timeout: BOOT_MS, maxBuffer: 16 * 1024 * 1024 },
  );
  return built.ok ? undefined : `${built.out}${built.err}`.trim();
}

function regenerateOnSave(server: ViteDevServer, rootDir: string, dir: string, complain: (msg: string) => void): { readonly dir: string; readonly stop: () => void } | undefined {
  const specs = path.join(rootDir, dir);
  const spec = findBin(rootDir, "spec");
  if (spec === undefined || !fs.existsSync(specs)) return undefined;
  let running: ReturnType<typeof spawn> | undefined;
  let queued = false;
  const generate = () => {
    if (running !== undefined) {
      queued = true;
      return;
    }
    const generating = spawn(spec, ["gen", "--if-valid"], { cwd: rootDir, stdio: ["ignore", "ignore", "pipe"] });
    running = generating;
    const said = text(generating.stderr);
    generating.once("error", (error) => { complain(`spec gen did not start: ${error.message}\n`); });
    generating.once("close", (code) => {
      running = undefined;
      if (code !== null && code > 0) void said.then((err) => { complain(`spec gen: ${err.trim()}\n`); });
      if (!queued) return;
      queued = false;
      generate();
    });
  };
  const saved = (_event: string, file: string) => {
    const rel = path.relative(specs, file);
    if (!rel.startsWith("..") && !path.isAbsolute(rel) && rel !== "lock.json" && !rel.endsWith(".tmp")) generate();
  };
  server.watcher.add(specs).on("all", saved);
  return {
    dir,
    stop: () => {
      server.watcher.off("all", saved);
      queued = false;
      running?.kill();
    },
  };
}

function keepForwarding({ sdk, ports, present }: Forwarding, complain: (msg: string) => void): () => Promise<unknown> {
  let forwards = Promise.resolve(present);
  let stopped = false;
  const listings = trackedListings();
  const tracker = spawn(sdk.adb, ["track-devices"], { stdio: ["ignore", "pipe", "ignore"] });
  tracker.once("error", (error) => { complain(`adb track-devices did not start, so a phone attached from now on is not forwarded: ${error.message}\n`); });
  const onData = (chunk: string) => {
    if (stopped) return;
    for (const listing of listings(chunk)) {
      forwards = forwards.then((already) => (stopped ? already : forwardAttached(sdk, ports, serialsIn(listing, ["device"]), already, complain)));
    }
  };
  tracker.stdout.setEncoding("utf8").on("data", onData);
  return async () => {
    stopped = true;
    tracker.stdout.off("data", onData);
    tracker.kill();
    const removals = [...(await forwards)].flatMap((serial) => ports.map((port) => ["-s", serial, "reverse", "--remove", `tcp:${String(port)}`]));
    return Promise.all(removals.map((removal) => execute(sdk.adb, removal, { timeout: CLEANUP_MS })));
  };
}

function serveUntilStopped(
  server: ViteDevServer,
  ctx: CliContext,
  specDir: string,
  forwarding: Forwarding | undefined,
  setOnClose: (fn: () => Promise<unknown>) => void,
): string | undefined {
  const watching = regenerateOnSave(server, ctx.rootDir, specDir, ctx.io.writeErr);
  const forget = forwarding === undefined ? () => Promise.resolve() : keepForwarding(forwarding, ctx.io.writeErr);
  let closing: Promise<unknown> | undefined;
  const cleanup = () => (closing ??= Promise.resolve().then(() => {
    watching?.stop();
    return forget();
  }));
  setOnClose(cleanup);
  const stop = () => {
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
    void cleanup().then(() => server.close()).finally(() => { process.exit(0); });
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  return watching?.dir;
}

function formatDevice(server: DeviceServer, shown: Shown): readonly string[] {
  const hinted = shown.loopback ? PLATFORMS.filter((platform) => (platform !== "ios" || process.platform === "darwin") && !server.opened?.some((opened) => opened.platform === platform)) : [];
  return [
    shown.qr,
    "",
    ...server.urls,
    ...(server.bonjour === undefined ? [] : [`By this computer's name: ${server.bonjour}`]),
    server.warning === undefined ? "Only this computer, its simulators and emulators, and a phone adb forwards to can open it." : "Open it on a phone on this Wi-Fi.",
    ...(server.warning === undefined ? [] : [server.warning]),
    ...(server.forwarded ?? []).map((forwarded) => `adb forwards ${forwarded.serial}: open ${forwarded.url} on it`),
    ...(server.usb ? [`Android over USB: ${server.usb.command}, then ${server.usb.url}`] : []),
    ...(server.opened ?? []).map((opened) => `Opened in ${opened.name}${opened.booted ? ", which this run booted" : ""}: ${opened.url}`),
    ...hinted.map((platform) => `${PLATFORM_NAMES[platform]}: pnpm cli device --${platform} ${shown.again}`),
    ...(shown.watched === undefined ? [] : [`Saving a spec under ${shown.watched}/ regenerates its code.`]),
    server.reused ? `Already serving on port ${String(server.port)}.` : "Serving until Ctrl+C.",
  ];
}

async function resolveOrStartServer(opts: {
  readonly app: string;
  readonly name: string;
  readonly root: string;
  readonly rootDir: string;
  readonly port: number | undefined;
  readonly host: string | undefined;
  readonly firstHost: string;
  readonly hosts: readonly string[];
  readonly secured: Certificate | undefined;
  readonly json: boolean;
  readonly writeErr: (msg: string) => void;
}): Promise<
  | { readonly ok: false; readonly message: string; readonly exitCode: 1 }
  | {
    readonly ok: true;
    readonly server: ViteDevServer | undefined;
    readonly setOnClose: (fn: () => Promise<unknown>) => void;
    readonly chosen: { readonly port: number; readonly reused: boolean };
    readonly base: string;
    readonly protocol: "http" | "https";
    readonly extraProxyPorts: readonly number[];
  }
> {
  const hints = readViteHints(opts.root);
  let onServerClose: (() => Promise<unknown>) | undefined;
  const setOnClose = (fn: () => Promise<unknown>) => {
    onServerClose = fn;
  };
  const serverOpts = {
    root: opts.root,
    clearScreen: false,
    plugins: [answerAppDir(opts.root, () => onServerClose?.())],
    logLevel: opts.json ? ("warn" as const) : ("info" as const),
    server: {
      host: opts.host ?? (opts.hosts.length === 0 ? "127.0.0.1" : true),
      strictPort: true,
      ...(opts.secured === undefined ? {} : { https: opts.secured }),
    },
  };

  if (hints.canFastReuse) {
    const protocol: "http" | "https" = opts.secured === undefined ? "http" : "https";
    const startPort = opts.port ?? hints.port;
    const chosen = await choosePortFast(
      startPort,
      opts.port === undefined ? PORTS_TRIED : 1,
      (at) => portState((p) => `${protocol}://${opts.firstHost}:${String(p)}${hints.base}`, opts.firstHost, at, opts.root, opts.secured?.cert),
    );
    if (chosen === undefined) {
      const tried = opts.port === undefined ? `ports ${String(startPort)} to ${String(startPort + PORTS_TRIED - 1)} are` : `port ${String(opts.port)} is`;
      return { ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode: 1 };
    }
    if (chosen.reused) {
      return { ok: true, server: undefined, setOnClose, chosen, base: hints.base, protocol, extraProxyPorts: [] };
    }
    if (!opts.json) opts.writeErr(`Building what ${opts.app} uses...\n`);
    const [failed, vite] = await Promise.all([buildDependenciesAsync(opts.rootDir, opts.name), import("vite")]);
    if (failed !== undefined) {
      return { ok: false, message: `Building what ${opts.app} uses failed:\n${failed}`, exitCode: 1 };
    }
    const server = await vite.createServer(serverOpts);
    await server.listen(chosen.port).catch(async (error: unknown) => {
      await server.close();
      throw error;
    });
    return {
      ok: true,
      server,
      setOnClose,
      chosen,
      base: server.config.base,
      protocol: server.config.server.https ? "https" : "http",
      extraProxyPorts: proxyPorts(server.config.server.proxy),
    };
  }

  const { createServer } = await import("vite");
  const server = await createServer(serverOpts);
  const { base } = server.config;
  const protocol: "http" | "https" = server.config.server.https ? "https" : "http";
  const startPort = opts.port ?? server.config.server.port;
  const chosen = await choosePortFast(
    startPort,
    opts.port === undefined ? PORTS_TRIED : 1,
    (at) => portState((p) => `${protocol}://${opts.firstHost}:${String(p)}${base}`, opts.firstHost, at, opts.root, opts.secured?.cert),
  );
  if (chosen === undefined) {
    await server.close();
    const tried = opts.port === undefined ? `ports ${String(startPort)} to ${String(startPort + PORTS_TRIED - 1)} are` : `port ${String(opts.port)} is`;
    return { ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode: 1 };
  }
  const extraProxyPorts = proxyPorts(server.config.server.proxy);
  if (chosen.reused) {
    await server.close();
    return { ok: true, server: undefined, setOnClose, chosen, base, protocol, extraProxyPorts };
  }
  if (!opts.json) opts.writeErr(`Building what ${opts.app} uses...\n`);
  const failed = await buildDependenciesAsync(opts.rootDir, opts.name);
  if (failed !== undefined) {
    await server.close();
    return { ok: false, message: `Building what ${opts.app} uses failed:\n${failed}`, exitCode: 1 };
  }
  await server.listen(chosen.port).catch(async (error: unknown) => {
    await server.close();
    throw error;
  });
  return { ok: true, server, setOnClose, chosen, base, protocol, extraProxyPorts };
}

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
  const hosts = flags.host === undefined ? lanAddresses() : [flags.host];
  const [firstHost = "127.0.0.1", ...otherHosts] = hosts;
  const exposed = !firstHost.startsWith("127.");
  const bonjour = flags.host === undefined && exposed ? await bonjourName() : undefined;
  const secured = flags.https ? await certificate(ctx.rootDir, [...new Set(["localhost", "127.0.0.1", ...hosts, ...(bonjour === undefined ? [] : [bonjour])])]) : undefined;

  const root = fs.realpathSync(appDir);
  const started = await resolveOrStartServer({
    app,
    name,
    root,
    rootDir: ctx.rootDir,
    port,
    host: flags.host,
    firstHost,
    hosts,
    secured,
    json: ctx.json,
    writeErr: ctx.io.writeErr,
  });
  if (!started.ok) return started;

  const { server, setOnClose, chosen, base, protocol, extraProxyPorts } = started;
  const url = (host: string, at: number) => `${protocol}://${host}:${String(at)}${base}`;
  const loopback = await accepts("127.0.0.1", chosen.port);
  const local = url("localhost", chosen.port);
  const ports: NonEmpty<number> = [chosen.port, ...extraProxyPorts.filter((proxied) => proxied !== chosen.port)];
  const opening = async (): Promise<Opened[]> => {
    if (choices.length > 0 && !loopback) throw new Refusal(loopbackOnly(firstHost), 2);
    const opened: Opened[] = [];
    for (const choice of choices) opened.push(await open(choice, ports, local));
    return opened;
  };
  const [opened, ...moreOpened] = await opening().catch(async (error: unknown) => {
    if (server !== undefined) await server.close();
    throw error;
  });
  const sdk = androidSdk();
  const usb = loopback && (path.isAbsolute(sdk.adb) || onPath(sdk.adb));
  const openedAndroid = new Set([opened, ...moreOpened].flatMap((device) => (device?.platform === "android" ? [device.device] : [])));
  const found = usb ? await forwardAttached(sdk, ports, serialsIn((await execute(sdk.adb, ["devices"])).out, ["device"]), openedAndroid, ctx.io.writeErr) : new Set<string>();
  const present = new Set([...openedAndroid, ...found]);
  const [forwarded, ...moreForwarded] = [...present].map((serial): Forwarded => ({ serial, ports, url: local }));
  const watched = server === undefined ? undefined : serveUntilStopped(server, ctx, (await import("vibestack/config")).loadConfig(ctx.rootDir).spec.dir, usb ? { sdk, ports, present } : undefined, setOnClose);
  const data: DeviceServer = {
    app,
    reused: chosen.reused,
    port: chosen.port,
    urls: [url(firstHost, chosen.port), ...otherHosts.map((host) => url(host, chosen.port))],
    ...(bonjour === undefined ? {} : { bonjour: url(bonjour, chosen.port) }),
    ...(exposed ? { warning: EXPOSURE } : {}),
    ...(opened === undefined ? {} : { opened: [opened, ...moreOpened] }),
    ...(forwarded === undefined ? {} : { forwarded: [forwarded, ...moreForwarded] }),
    ...(usb && forwarded === undefined ? { usb: { command: `${sdk.adb} reverse tcp:${String(chosen.port)} tcp:${String(chosen.port)}`, url: local } } : {}),
  };
  const { renderUnicodeCompact } = await import("uqr");
  const again = [...(flags.app === undefined ? [] : [`--app ${flags.app}`]), `--port ${String(chosen.port)}`, ...(flags.host === undefined ? [] : [`--host ${flags.host}`]), ...(flags.https ? ["--https"] : [])].join(" ");
  return { ok: true, data, lines: formatDevice(data, { qr: renderUnicodeCompact(data.urls[0]), again, loopback, watched }) };
}

export async function runDevice(
  { flags }: { readonly flags: DeviceFlags; readonly positionals: readonly string[] },
  ctx: CliContext,
): Promise<CommandResult> {
  return serve(flags, ctx).catch((error: unknown) => {
    if (error instanceof Refusal) return { ok: false, message: error.message, exitCode: error.exitCode };
    throw error;
  });
}
