import { execFile } from "node:child_process";
import { requireSupportedProject } from "./preflight.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** What serving the app on this computer's networks lets others do. */
export const EXPOSURE = "Anyone on this network can open this server and read the project's files through it while it runs.";

export type NativeMode = "capacitor" | "web";
export type NativePlatform = "ios" | "android" | "desktop";
export type NativeDeviceErrorCode =
  | "NO_CONFIG"
  | "UNSUPPORTED_OS"
  | "EXPOSURE_REFUSED"
  | "UNSUPPORTED_MODE"
  | "COMMAND_FAILED"
  | "INVALID_OPTION";

export class NativeDeviceError extends Error {
  readonly code: NativeDeviceErrorCode;

  constructor(code: NativeDeviceErrorCode, message: string) {
    super(message);
    this.name = "NativeDeviceError";
    this.code = code;
  }
}

export interface NativeCommandStep {
  readonly label: string;
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly env?: Readonly<Record<string, string>>;
  readonly shell: false;
}

export interface NativeDevicePlan {
  readonly mode: Exclude<NativeMode, "web">;
  readonly platform: NativePlatform;
  readonly appDir: string;
  readonly serverUrl?: string;
  readonly steps: readonly NativeCommandStep[];
  readonly ephemeralConfigPath?: string;
  readonly ephemeralConfig?: Readonly<Record<string, unknown>>;
  readonly depsHash?: string;
  readonly depsHashPath?: string;
  readonly warning?: string;
}

export interface CapacitorDevOptions {
  readonly appDir: string;
  readonly platform: "ios" | "android";
  readonly serverUrl: string;
  readonly host?: string;
  readonly target?: string;
  readonly allowExposure?: boolean;
  readonly cacheDir?: string;
  readonly capBin?: string;
  readonly runtimePlatform?: NodeJS.Platform;
}

export interface NativeStepResult {
  readonly step: NativeCommandStep;
  readonly ok: boolean;
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export type NativeCommandExecutor = (
  step: NativeCommandStep,
) => Promise<Omit<NativeStepResult, "step">>;

export interface NativeRunOptions {
  readonly appDir: string;
  readonly mode?: NativeMode;
  readonly platform?: NativePlatform;
  readonly serverUrl?: string;
  readonly host?: string;
  readonly target?: string;
  readonly allowExposure?: boolean;
  readonly cacheDir?: string;
  readonly capBin?: string;
  readonly runtimePlatform?: NodeJS.Platform;
  readonly executor?: NativeCommandExecutor;
}

export interface NativeRunResult {
  readonly mode: Exclude<NativeMode, "web">;
  readonly platform: NativePlatform;
  readonly plan: NativeDevicePlan;
  readonly results: readonly NativeStepResult[];
  readonly cleanedEphemeralConfig: boolean;
}

const CAPACITOR_CONFIG_FILES = [
  "capacitor.config.ts",
  "capacitor.config.js",
  "capacitor.config.mjs",
  "capacitor.config.cjs",
  "capacitor.config.json",
] as const;

const EPHEMERAL_CAP_CONFIG = "capacitor.dev.config.json";
const CAP_DEPS_HASH_FILE = "capacitor.deps.sha256";
const CLEANUP_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;
const MAX_EXEC_BUFFER = 16 * 1024 * 1024;

function isFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function findCapacitorConfig(appDir: string): string | undefined {
  for (const name of CAPACITOR_CONFIG_FILES) {
    const candidate = path.join(appDir, name);
    if (isFile(candidate)) return candidate;
  }
  return undefined;
}

function readJsonObject(filePath: string): Record<string, unknown> | undefined {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

function normalizeHost(raw: string): string {
  return raw.trim().replace(/^\[(.*)\]$/, "$1").toLowerCase();
}

export function isLoopbackHost(host: string): boolean {
  const trimmed = host.trim();
  const bracketed = trimmed.startsWith("[") || !trimmed.includes(":") ? trimmed : `[${trimmed}]`;
  const parsed = URL.parse(`http://${bracketed}`)?.hostname.replace(/^\[(.*)\]$/, "$1").replace(/\.+$/, "").toLowerCase();
  const normalized = parsed ?? normalizeHost(host).replace(/\.+$/, "");
  if (normalized === "localhost" || normalized === "::1") return true;
  const mapped = /^::ffff:([0-9a-f]{1,4}):[0-9a-f]{1,4}$/.exec(normalized);
  if (mapped) return Number.parseInt(mapped[1]!, 16) >> 8 === 127;
  const octets = normalized.split(".");
  return octets.length === 4 && octets[0] === "127" && octets.every((octet) => /^\d{1,3}$/.test(octet) && Number(octet) <= 255);
}

export function detectNativeMode(appDir: string): NativeMode {
  const resolved = path.resolve(appDir);
  if (findCapacitorConfig(resolved) !== undefined) return "capacitor";
  return "web";
}

function isCapacitorPluginDep(name: string): boolean {
  return name.startsWith("@capacitor/")
    || name.startsWith("@capacitor-community/")
    || name.startsWith("@capgo/")
    || name.startsWith("capacitor-")
    || name.includes("capacitor-plugin");
}

export function capacitorDepsHash(appDir: string): string {
  const pkg = readJsonObject(path.join(path.resolve(appDir), "package.json"));
  const entries = new Map<string, string>();
  for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"] as const) {
    const section = pkg?.[field];
    if (typeof section !== "object" || section === null || Array.isArray(section)) continue;
    for (const [dep, version] of Object.entries(section as Record<string, unknown>)) {
      if (isCapacitorPluginDep(dep) && typeof version === "string") {
        entries.set(`${field}:${dep}`, version);
      }
    }
  }
  const canonical = [...entries.entries()].sort(([a], [b]) => a.localeCompare(b));
  return crypto.createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

function readCachedHash(hashPath: string): string | undefined {
  try {
    return fs.readFileSync(hashPath, "utf8").trim() || undefined;
  } catch {
    return undefined;
  }
}

export function planCapacitorDev(opts: CapacitorDevOptions): NativeDevicePlan {
  const appDir = path.resolve(opts.appDir);
  const configFile = findCapacitorConfig(appDir);
  if (configFile === undefined) {
    throw new NativeDeviceError(
      "NO_CONFIG",
      `No Capacitor config (capacitor.config.{ts,js,json}) found in ${appDir}.`,
    );
  }

  const runtimePlatform = opts.runtimePlatform ?? process.platform;
  if (opts.platform === "ios" && runtimePlatform !== "darwin") {
    throw new NativeDeviceError("UNSUPPORTED_OS", "Capacitor --ios requires macOS with Xcode.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(opts.serverUrl);
  } catch {
    throw new NativeDeviceError("INVALID_OPTION", `Invalid Capacitor dev serverUrl: "${opts.serverUrl}".`);
  }
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new NativeDeviceError("INVALID_OPTION", `Capacitor dev serverUrl must use http or https, got "${opts.serverUrl}".`);
  }

  const checkedHosts = [parsedUrl.hostname, ...(opts.host !== undefined ? [opts.host] : [])];
  const exposedHost = checkedHosts.find((candidate) => !isLoopbackHost(candidate));
  if (exposedHost !== undefined && opts.allowExposure !== true) {
    throw new NativeDeviceError(
      "EXPOSURE_REFUSED",
      `Refusing non-loopback Capacitor dev host "${exposedHost}" without allowExposure: true. ${EXPOSURE}`,
    );
  }

  const cacheDir = path.resolve(opts.cacheDir ?? path.join(appDir, ".cache"));
  const ephemeralConfigPath = path.join(cacheDir, EPHEMERAL_CAP_CONFIG);
  const baseConfig = configFile.endsWith(".json") ? (readJsonObject(configFile) ?? {}) : {};
  const existingServer = typeof baseConfig.server === "object" && baseConfig.server !== null && !Array.isArray(baseConfig.server)
    ? (baseConfig.server as Record<string, unknown>)
    : {};
  const ephemeralConfig: Record<string, unknown> = {
    ...baseConfig,
    server: {
      ...existingServer,
      url: opts.serverUrl,
      cleartext: true,
    },
  };

  const depsHash = capacitorDepsHash(appDir);
  const depsHashPath = path.join(cacheDir, CAP_DEPS_HASH_FILE);
  const previousHash = readCachedHash(depsHashPath);
  const needsSync = previousHash === undefined || previousHash !== depsHash;

  const capBin = opts.capBin ?? "cap";
  const stepEnv: Record<string, string> = {
    VIBESTACK_CAP_DEV_URL: opts.serverUrl,
    VIBESTACK_CAP_DEV_CONFIG: ephemeralConfigPath,
  };

  const syncOrCopyStep: NativeCommandStep = {
    label: needsSync ? `capacitor sync (${opts.platform})` : `capacitor copy (${opts.platform})`,
    command: capBin,
    args: [needsSync ? "sync" : "copy", opts.platform],
    cwd: appDir,
    env: stepEnv,
    shell: false,
  };

  const runArgs = ["run", opts.platform, "--no-sync", ...(opts.target ? ["--target", opts.target] : [])];
  const runStep: NativeCommandStep = {
    label: `capacitor run (${opts.platform})`,
    command: capBin,
    args: runArgs,
    cwd: appDir,
    env: stepEnv,
    shell: false,
  };

  return {
    mode: "capacitor",
    platform: opts.platform,
    appDir,
    serverUrl: opts.serverUrl,
    steps: [syncOrCopyStep, runStep],
    ephemeralConfigPath,
    ephemeralConfig,
    depsHash,
    depsHashPath,
    ...(exposedHost !== undefined ? { warning: EXPOSURE } : {}),
  };
}

export interface CapacitorReleaseOptions {
  readonly appDir: string;
  readonly platform?: "ios" | "android";
  readonly capBin?: string;
  readonly runtimePlatform?: NodeJS.Platform;
}

export function planCapacitorRelease(opts: CapacitorReleaseOptions): NativeDevicePlan {
  const appDir = path.resolve(opts.appDir);
  if (findCapacitorConfig(appDir) === undefined) {
    throw new NativeDeviceError(
      "NO_CONFIG",
      `No Capacitor config (capacitor.config.{ts,js,json}) found in ${appDir}.`,
    );
  }
  const runtimePlatform = opts.runtimePlatform ?? process.platform;
  if (opts.platform === "ios" && runtimePlatform !== "darwin") {
    throw new NativeDeviceError("UNSUPPORTED_OS", "Capacitor --ios release requires macOS with Xcode.");
  }
  const capBin = opts.capBin ?? "cap";
  const syncArgs = opts.platform ? ["sync", opts.platform] : ["sync"];
  return {
    mode: "capacitor",
    platform: opts.platform ?? "desktop",
    appDir,
    steps: [
      {
        label: opts.platform ? `capacitor sync (${opts.platform}, production)` : "capacitor sync (production)",
        command: capBin,
        args: syncArgs,
        cwd: appDir,
        env: { NODE_ENV: "production" },
        shell: false,
      },
    ],
  };
}

export function execNativeStep(step: NativeCommandStep): Promise<Omit<NativeStepResult, "step">> {
  return new Promise((resolve) => {
    execFile(
      step.command,
      step.args,
      {
        cwd: step.cwd,
        env: step.env ? { ...process.env, ...step.env } : process.env,
        encoding: "utf8",
        maxBuffer: MAX_EXEC_BUFFER,
        shell: false,
      },
      (error, stdout, stderr) => {
        const exitCode = error === null
          ? 0
          : typeof error.code === "number"
            ? error.code
            : 1;
        resolve({
          ok: error === null,
          exitCode,
          stdout,
          stderr: stderr || (error?.message ?? ""),
        });
      },
    );
  });
}

function removeFileQuietly(filePath: string): boolean {
  try {
    if (!fs.existsSync(filePath)) return false;
    fs.rmSync(filePath, { force: true });
    return true;
  } catch {
    return false;
  }
}

export async function runNativeDevice(opts: NativeRunOptions): Promise<NativeRunResult> {
  requireSupportedProject(opts.appDir);
  const mode = opts.mode ?? detectNativeMode(opts.appDir);
  if (mode !== "capacitor") {
    throw new NativeDeviceError("UNSUPPORTED_MODE", "Expected a Capacitor project. Run vibestack preflight to check migration requirements.");
  }
  if (opts.platform !== "ios" && opts.platform !== "android") {
    throw new NativeDeviceError("INVALID_OPTION", "Capacitor dev requires --ios or --android.");
  }
  if (!opts.serverUrl) {
    throw new NativeDeviceError("INVALID_OPTION", "Capacitor dev requires serverUrl.");
  }
  const plan = planCapacitorDev({ ...opts, platform: opts.platform, serverUrl: opts.serverUrl });

  const execute = opts.executor ?? execNativeStep;
  const ephemeralPath = plan.ephemeralConfigPath;
  let cleanedEphemeralConfig = false;

  const cleanupEphemeral = () => {
    if (ephemeralPath !== undefined && removeFileQuietly(ephemeralPath)) {
      cleanedEphemeralConfig = true;
    }
  };
  const onSignal = () => {
    cleanupEphemeral();
  };

  if (ephemeralPath !== undefined && plan.ephemeralConfig !== undefined) {
    fs.mkdirSync(path.dirname(ephemeralPath), { recursive: true });
    fs.writeFileSync(ephemeralPath, `${JSON.stringify(plan.ephemeralConfig, null, 2)}\n`, "utf8");
    for (const signal of CLEANUP_SIGNALS) process.once(signal, onSignal);
  }

  const results: NativeStepResult[] = [];
  try {
    for (const step of plan.steps) {
      const outcome = await execute(step);
      const stepResult: NativeStepResult = { step, ...outcome };
      results.push(stepResult);
      if (!outcome.ok) {
        throw new NativeDeviceError(
          "COMMAND_FAILED",
          `${step.label} (${[step.command, ...step.args].join(" ")}) exited with code ${String(outcome.exitCode)}: ${outcome.stderr.trim()}`,
        );
      }
    }
    if (plan.depsHash !== undefined && plan.depsHashPath !== undefined) {
      fs.mkdirSync(path.dirname(plan.depsHashPath), { recursive: true });
      fs.writeFileSync(plan.depsHashPath, `${plan.depsHash}\n`, "utf8");
    }
  } finally {
    for (const signal of CLEANUP_SIGNALS) process.off(signal, onSignal);
    cleanupEphemeral();
  }

  return {
    mode: plan.mode,
    platform: plan.platform,
    plan,
    results,
    cleanedEphemeralConfig,
  };
}
