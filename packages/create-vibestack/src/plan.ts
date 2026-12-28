import fs from "node:fs";
import { isBuiltin } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const EXAMPLES = ["order", "dashboard", "fullstack", "assistant", "everything-dev"] as const;
export const MODES = ["vibelang", "typescript", "specs-only"] as const;
export const BUILTIN_TARGETS = [
  "standard",
  "everything-dev",
  "ts-web",
  "ts-api",
  "evm",
  "specs-only",
] as const;
export const LANGS = ["vibelang", "ts", "solidity", "specs-only"] as const;
export const RUNTIMES = ["effect", "plain"] as const;
export const MODULES = ["capacitor", "alchemy", "design-system"] as const;

export const GITHUB_RELEASES_BASE = "https://github.com/SlopDotCash/vibestack/releases";
export const VIBESTACK_LATEST_URL = `${GITHUB_RELEASES_BASE}/latest/download/vibestack.tgz`;
export const NPM_SPECIFIER_RE = /^(?:@[a-z0-9~][a-z0-9-._~]*\/)?[a-z0-9~][a-z0-9-._~]*(?:@[0-9A-Za-z._+-]+)?$/;
export const TARGET_NAME_RE = /^[a-z0-9][a-z0-9-]*$/;
export const TARGET_MANIFEST_FILES = ["package.json", "vibestack.json"] as const;
export const TARGETS_DIR_ENV = "CREATE_VIBESTACK_TARGETS_DIR";

export function evmInstallArgs(root: string): readonly string[] {
  return ["install", "--root", root, "--no-git", "foundry-rs/forge-std@rev=429be6ed31a005436cf769b5919680a53d3cefac"];
}

const DEFAULT_PACKAGE_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MAX_PROJECT_NAME_LENGTH = 214 - "@/design-system".length;
export const TEMPLATE_PACKAGE_PREFIX = "@repo/";

export type ExampleName = (typeof EXAMPLES)[number];
export type ProjectMode = (typeof MODES)[number];
export type BuiltinTarget = (typeof BUILTIN_TARGETS)[number];
export type ScaffoldLang = (typeof LANGS)[number];
export type ScaffoldRuntime = (typeof RUNTIMES)[number];
export type ScaffoldModule = (typeof MODULES)[number];
export type DevStart = "ask" | "start" | "skip";

export type ProjectSource =
  | { readonly kind: "template" }
  | { readonly kind: "example"; readonly name: ExampleName };

export type ScaffoldTarget =
  | { readonly kind: "builtin"; readonly name: BuiltinTarget }
  | { readonly kind: "directory"; readonly name: string; readonly dir: string }
  | { readonly kind: "external"; readonly specifier: string };

export interface ParseArgsOptions {
  readonly packageRoot?: string;
  readonly targetsRoot?: string;
}

export interface ScaffoldPlan {
  readonly targetArg: string;
  readonly targetDir: string;
  readonly projectName: string;
  readonly source: ProjectSource;
  readonly target: ScaffoldTarget;
  readonly lang: ScaffoldLang;
  readonly runtime: ScaffoldRuntime;
  readonly mode: ProjectMode | undefined;
  readonly modules: readonly ScaffoldModule[];
  readonly withoutModules: readonly ScaffoldModule[];
  readonly allowExternal: boolean;
  readonly openSource: boolean;
  readonly install: boolean;
  readonly dev: DevStart;
  readonly explicitVibestackVersion: string | undefined;
  readonly vibestackVersion: string;
  readonly usesDefaultOmakase: boolean;
}

export type CliCommand =
  | { readonly kind: "help" }
  | { readonly kind: "version" }
  | { readonly kind: "error"; readonly message: string }
  | ({ readonly kind: "create" } & ScaffoldPlan);

export type CreateCommand = Extract<CliCommand, { kind: "create" }>;

export function workspacePackagePrefix(plan: ScaffoldPlan): string {
  return plan.source.kind === "template" && plan.target.kind === "builtin"
    ? `@${plan.projectName}/`
    : TEMPLATE_PACKAGE_PREFIX;
}

const retiredTargets = new Set(["rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "solana", "tauri", "native-uniffi"]);
const retiredModules = new Set(["halmos", "revm", "trident", "slither", "aderyn", "kontrol"]);

function retired(value: string): { kind: "error"; message: string } {
  const archive = GITHUB_RELEASES_BASE + "/download/v0.5.0/create-vibestack-0.5.0.tgz";
  return { kind: "error", message: value + " is retired. Keep existing projects pinned to Vibestack 0.5.0. For a legacy scaffold use pnpm dlx " + archive + " or choose a supported stack." };
}

function hasTargetManifest(dir: string): boolean {
  return TARGET_MANIFEST_FILES.some((file) => {
    const stat = fs.statSync(path.join(dir, file), { throwIfNoEntry: false });
    return stat?.isFile() === true;
  });
}

export function discoverDirectoryTargets(options?: ParseArgsOptions): ReadonlyMap<string, string> {
  const roots = options?.targetsRoot !== undefined
    ? [options.targetsRoot]
    : [
        path.join(options?.packageRoot ?? DEFAULT_PACKAGE_ROOT, "targets"),
        path.resolve(options?.packageRoot ?? DEFAULT_PACKAGE_ROOT, "..", "..", "targets"),
      ];

  const discovered = new Map<string, string>();
  for (const root of roots) {
    const stat = fs.statSync(root, { throwIfNoEntry: false });
    if (!stat?.isDirectory()) continue;
    const entries = fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (!entry.isDirectory() || !TARGET_NAME_RE.test(entry.name) || retiredTargets.has(entry.name) || discovered.has(entry.name)) {
        continue;
      }
      const candidateDir = path.join(root, entry.name);
      if (hasTargetManifest(candidateDir)) {
        discovered.set(entry.name, candidateDir);
      }
    }
  }
  return discovered;
}

export function availableTargetNames(discovered: ReadonlyMap<string, string>): readonly string[] {
  const names = new Set<string>(BUILTIN_TARGETS);
  for (const name of [...discovered.keys()].sort()) {
    names.add(name);
  }
  return [...names];
}

export function formatUsage(discovered: ReadonlyMap<string, string> = new Map()): string {
  const targetNames = availableTargetNames(discovered);
  return [
    "Usage: create-vibestack <project-directory> [options]",
    "Built-in workspaces take their package scope from the project directory name.",
    "",
    "Options:",
    `  --target <${targetNames.join("|")}|npm:<pkg>>`,
    "                                                   Select project target skeleton, bundled directory, or external kit",
    `  --lang <${LANGS.join("|")}>`,
    "                                                   Select primary implementation language",
    `  --runtime <${RUNTIMES.join("|")}>                                Select TypeScript runtime (default: effect)`,
    `  --with <${MODULES.join(",")}>`,
    "                                                   Add composable feature modules (comma-separated or repeatable)",
    `  --without <${MODULES.join(",")}>`,
    "                                                   Omit default feature modules (comma-separated or repeatable)",
    "  --allow-external                                 Allow non-@vibestack/ external npm:<pkg> target kits",
    "  --open-source                                    Add an MIT LICENSE (from git config user.name), CONTRIBUTING.md and SECURITY.md, and a get-help section in the README; never overwrites a file the target already provides",
    `  --example <${EXAMPLES.join("|")}>`,
    "                                                   Scaffold an official example",
    `  --mode <${MODES.join("|")}>          Set project mode (legacy alias for --lang)`,
    "  --no-install                                     Skip pnpm install, init, and doctor --install",
    "  --dev                                            Run pnpm dev after setup (fails if the project has no dev script)",
    "  --no-dev                                         Do not offer to start pnpm dev",
    "  --vibestack-version <ver|path>                   Pin a GitHub release, URL or local path",
    "  -v, --version                                    Show CLI version",
    "  -h, --help                                       Show this help message",
    "",
  ].join("\n");
}

export function releaseTarball(pkg: "vibestack" | "vibestack-studio", version: string): string {
  return `${GITHUB_RELEASES_BASE}/download/v${version}/${pkg}-${version}.tgz`;
}

export function vibestackPackageSpec(version: string): string {
  return /^(?:vibestack@|[a-z][\w+.-]*:)/i.test(version) ? version : `vibestack@${version}`;
}

export function isValidNpmSpecifier(specifier: string): boolean {
  return NPM_SPECIFIER_RE.test(specifier);
}

export function sanitizeProjectName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[._-]+/, "")
    .slice(0, MAX_PROJECT_NAME_LENGTH)
    .replace(/[-.]+$/, "");
  if (!cleaned) return "my-vibestack-app";
  if (cleaned === "node_modules" || cleaned === "favicon.ico" || isBuiltin(cleaned)) return `${cleaned}-app`;
  return cleaned;
}

export function normalizeVersionSpec(raw: string, cwd: string): string {
  if (raw === "latest") {
    return VIBESTACK_LATEST_URL;
  }
  if (raw.startsWith("file:")) {
    const rest = raw.slice("file:".length);
    return path.isAbsolute(rest) ? raw : `file:${path.resolve(cwd, rest)}`;
  }
  const looksLocal = raw.startsWith(".") || raw.startsWith("/") || path.isAbsolute(raw);
  const resolved = path.resolve(cwd, raw);
  if (looksLocal || fs.existsSync(resolved)) {
    return `file:${resolved}`;
  }
  const version = /^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?)$/.exec(raw)?.[1];
  return version ? releaseTarball("vibestack", version) : raw;
}

const TARGET_DEFAULT_LANG: Record<BuiltinTarget, ScaffoldLang> = {
  standard: "vibelang",
  "everything-dev": "ts",
  "ts-web": "ts",
  "ts-api": "ts",
  evm: "solidity",
  "specs-only": "specs-only",
};

const TARGET_ALLOWED_LANGS: Record<BuiltinTarget, readonly ScaffoldLang[]> = {
  standard: ["vibelang", "ts"],
  "everything-dev": ["ts"],
  "ts-web": ["ts"],
  "ts-api": ["ts"],
  evm: ["solidity"],
  "specs-only": ["specs-only"],
};

const LANG_DEFAULT_TARGET: Record<ScaffoldLang, BuiltinTarget> = {
  vibelang: "standard",
  ts: "ts-web",
  solidity: "evm",
  "specs-only": "specs-only",
};

const CAPACITOR_TARGETS = new Set<BuiltinTarget>([
  "standard",
  "ts-web",
  "evm",
]);

const NODE_OVERLAY_TARGETS = new Set<BuiltinTarget>([
  "standard",
  "ts-web",
  "ts-api",
  "everything-dev",
  "evm",
]);

const PLAIN_RUNTIME_TARGETS = new Set<BuiltinTarget>([
  "ts-web",
  "ts-api",
  "evm",
]);

function isOneOf<const T extends readonly string[]>(list: T, value: string): value is T[number] {
  return list.some((item) => item === value);
}

function takeFlagValue(argv: readonly string[], index: number, flag: string): { value: string; nextIndex: number } | undefined {
  const token = argv[index];
  if (token === undefined) return undefined;
  const eq = token.indexOf("=");
  if (eq >= 0) {
    const value = token.slice(eq + 1);
    return value.length > 0 ? { value, nextIndex: index } : undefined;
  }
  const next = argv[index + 1];
  if (next === undefined || next.startsWith("-")) {
    return undefined;
  }
  if (token !== flag) return undefined;
  return { value: next, nextIndex: index + 1 };
}

function parseModuleList(raw: string, flag: string): { ok: true; values: ScaffoldModule[] } | { ok: false; message: string } {
  const parts = raw.split(",").map((part) => part.trim()).filter((part) => part.length > 0);
  if (parts.length === 0) {
    return { ok: false, message: `Missing value for ${flag}. Choose from: ${MODULES.join(", ")}.` };
  }
  const values: ScaffoldModule[] = [];
  for (const part of parts) {
    if (retiredModules.has(part)) return { ok: false, message: retired(part).message };
    if (!isOneOf(MODULES, part)) {
      return { ok: false, message: `Unknown module "${part}" for ${flag}. Choose from: ${MODULES.join(", ")}.` };
    }
    values.push(part);
  }
  return { ok: true, values };
}

interface RawFlags {
  targetArg: string | undefined;
  source: ProjectSource;
  explicitTarget: ScaffoldTarget | undefined;
  explicitLang: ScaffoldLang | undefined;
  explicitRuntime: ScaffoldRuntime | undefined;
  explicitMode: ProjectMode | undefined;
  withModules: ScaffoldModule[];
  withoutModules: ScaffoldModule[];
  allowExternal: boolean;
  openSource: boolean;
  install: boolean;
  dev: DevStart;
  explicitVibestackVersion: string | undefined;
  vibestackVersion: string;
}

function resolveModules(
  target: ScaffoldTarget,
  usesDefaultOmakase: boolean,
  withModules: readonly ScaffoldModule[],
  withoutModules: readonly ScaffoldModule[],
): { ok: true; modules: readonly ScaffoldModule[]; without: readonly ScaffoldModule[] } | { ok: false; message: string } {
  const withSet = new Set(withModules);
  const withoutSet = new Set(withoutModules);
  for (const mod of withSet) {
    if (withoutSet.has(mod)) {
      return { ok: false, message: `Module "${mod}" cannot be passed to both --with and --without.` };
    }
  }
  if (target.kind === "builtin" && target.name === "everything-dev") {
    // The shell is everything.dev's own `bos init`, which brings its own infrastructure (its alchemy `infra:*` scripts)
    // and UI kit; vibestack's alchemy and design-system modules assume a vibestack-written workspace.
    const framework = [...withSet, ...withoutSet].find((mod) => mod === "alchemy" || mod === "design-system");
    if (framework !== undefined) {
      return { ok: false, message: `--${withSet.has(framework) ? "with" : "without"} ${framework} does not apply to --target everything-dev: everything.dev's bos init shell brings its own infrastructure and UI kit.` };
    }
  }
  if (target.kind === "builtin") {
    for (const mod of withSet) {
      if (mod === "capacitor" && !CAPACITOR_TARGETS.has(target.name)) {
        return { ok: false, message: `--with capacitor requires a web UI target; incompatible with --target ${target.name}.` };
      }
      if ((mod === "alchemy" || mod === "design-system") && !NODE_OVERLAY_TARGETS.has(target.name)) {
        return { ok: false, message: `--with ${mod} is incompatible with --target ${target.name}.` };
      }
    }
  }

  const baseModules: ScaffoldModule[] = usesDefaultOmakase ? ["alchemy", "design-system"] : [];
  const resolved = new Set<ScaffoldModule>(baseModules);
  for (const mod of withoutSet) resolved.delete(mod);
  for (const mod of withSet) resolved.add(mod);
  return { ok: true, modules: [...resolved], without: [...withoutSet] };
}

function resolvePlan(raw: RawFlags, cwd: string): CliCommand {
  if (raw.targetArg === undefined) {
    return { kind: "error", message: "Missing project name." };
  }
  if (raw.dev === "start" && !raw.install) {
    return { kind: "error", message: "--dev starts the project, which needs its install: drop --no-install." };
  }
  if (
    raw.source.kind === "example"
    && (raw.explicitTarget !== undefined
      || raw.explicitLang !== undefined
      || raw.explicitRuntime !== undefined
      || raw.withModules.length > 0
      || raw.withoutModules.length > 0)
  ) {
    return { kind: "error", message: "--example cannot be combined with --target, --lang, --runtime, --with, or --without." };
  }

  const modeLang: ScaffoldLang | undefined = raw.explicitMode === "typescript"
    ? "ts"
    : raw.explicitMode === "vibelang"
      ? "vibelang"
      : raw.explicitMode === "specs-only"
        ? "specs-only"
        : undefined;

  if (modeLang !== undefined && raw.explicitLang !== undefined && modeLang !== raw.explicitLang) {
    return { kind: "error", message: `--mode ${raw.explicitMode} conflicts with --lang ${raw.explicitLang}.` };
  }
  const requestedLang = raw.explicitLang ?? modeLang;

  let target: ScaffoldTarget;
  if (raw.explicitTarget !== undefined) {
    target = raw.explicitTarget;
  } else if (requestedLang !== undefined) {
    target = { kind: "builtin", name: LANG_DEFAULT_TARGET[requestedLang] };
  } else {
    target = { kind: "builtin", name: "standard" };
  }

  if (target.kind === "builtin" && requestedLang !== undefined) {
    const allowed = TARGET_ALLOWED_LANGS[target.name];
    if (!allowed.includes(requestedLang)) {
      return { kind: "error", message: `--lang ${requestedLang} is incompatible with --target ${target.name}.` };
    }
    if (target.name === "standard" && requestedLang === "ts") {
      target = { kind: "builtin", name: "ts-web" };
    }
  }

  const lang: ScaffoldLang = target.kind === "builtin"
    ? (requestedLang ?? TARGET_DEFAULT_LANG[target.name])
    : (requestedLang ?? "ts");

  if (raw.explicitRuntime === "plain") {
    if (lang === "vibelang" || raw.explicitMode === "vibelang") {
      return { kind: "error", message: "--runtime plain is only valid for TypeScript targets, not vibelang." };
    }
    if (target.kind === "builtin" && !PLAIN_RUNTIME_TARGETS.has(target.name)) {
      return { kind: "error", message: `--runtime plain is not supported for --target ${target.name}.` };
    }
  }

  const runtime: ScaffoldRuntime = raw.explicitRuntime ?? "effect";
  const usesDefaultOmakase = raw.source.kind === "template"
    && target.kind === "builtin"
    && target.name === "standard"
    && lang === "vibelang"
    && runtime === "effect"
    && (raw.explicitMode === undefined || raw.explicitMode === "vibelang");

  const resolvedModules = resolveModules(target, usesDefaultOmakase, raw.withModules, raw.withoutModules);
  if (!resolvedModules.ok) {
    return { kind: "error", message: resolvedModules.message };
  }

  const targetDir = path.resolve(cwd, raw.targetArg);
  const projectName = sanitizeProjectName(path.basename(targetDir));
  return {
    kind: "create",
    targetArg: raw.targetArg,
    targetDir,
    projectName,
    source: raw.source,
    target,
    lang,
    runtime,
    mode: raw.explicitMode,
    modules: resolvedModules.modules,
    withoutModules: resolvedModules.without,
    allowExternal: raw.allowExternal,
    openSource: raw.openSource,
    install: raw.install,
    dev: raw.dev,
    explicitVibestackVersion: raw.explicitVibestackVersion,
    vibestackVersion: raw.vibestackVersion,
    usesDefaultOmakase,
  };
}

export function parseArgs(
  argv: readonly string[],
  cwd: string,
  defaultVersion: string,
  options?: ParseArgsOptions,
): CliCommand {
  const discoveredTargets = discoverDirectoryTargets(options);
  const availableTargets = availableTargetNames(discoveredTargets);
  const raw: RawFlags = {
    targetArg: undefined,
    source: { kind: "template" },
    explicitTarget: undefined,
    explicitLang: undefined,
    explicitRuntime: undefined,
    explicitMode: undefined,
    withModules: [],
    withoutModules: [],
    allowExternal: false,
    openSource: false,
    install: true,
    dev: "ask",
    explicitVibestackVersion: undefined,
    vibestackVersion: releaseTarball("vibestack", defaultVersion),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined) continue;
    if (arg === "-h" || arg === "--help") return { kind: "help" };
    if (arg === "-v" || arg === "--version") return { kind: "version" };
    if (arg === "--no-install") {
      raw.install = false;
      continue;
    }
    if (arg === "--allow-external") {
      raw.allowExternal = true;
      continue;
    }
    if (arg === "--open-source") {
      raw.openSource = true;
      continue;
    }
    if (arg === "--dev" || arg === "--no-dev") {
      raw.dev = arg === "--dev" ? "start" : "skip";
      continue;
    }
    if (arg === "--target" || arg.startsWith("--target=")) {
      const taken = takeFlagValue(argv, i, "--target");
      if (!taken) return { kind: "error", message: `Missing value for --target. Choose one of: ${availableTargets.join(", ")}, or npm:<pkg>.` };
      if (retiredTargets.has(taken.value)) return retired(taken.value);
      if (taken.value.startsWith("npm:")) {
        const specifier = taken.value.slice("npm:".length);
        if (!isValidNpmSpecifier(specifier)) {
          return { kind: "error", message: `Invalid external npm package specifier "${specifier}".` };
        }
        raw.explicitTarget = { kind: "external", specifier };
      } else {
        const discoveredDir = discoveredTargets.get(taken.value);
        if (discoveredDir !== undefined) {
          raw.explicitTarget = { kind: "directory", name: taken.value, dir: discoveredDir };
        } else if (isOneOf(BUILTIN_TARGETS, taken.value)) {
          raw.explicitTarget = { kind: "builtin", name: taken.value };
        } else {
          return { kind: "error", message: `Unknown target "${taken.value}". Choose one of: ${availableTargets.join(", ")}, or npm:<pkg>.` };
        }
      }
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--lang" || arg.startsWith("--lang=")) {
      const taken = takeFlagValue(argv, i, "--lang");
      if (!taken) return { kind: "error", message: `Missing value for --lang. Choose one of: ${LANGS.join(", ")}.` };
      if (retiredTargets.has(taken.value)) return retired(taken.value);
      if (!isOneOf(LANGS, taken.value)) {
        return { kind: "error", message: `Unknown lang "${taken.value}". Choose one of: ${LANGS.join(", ")}.` };
      }
      raw.explicitLang = taken.value;
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--runtime" || arg.startsWith("--runtime=")) {
      const taken = takeFlagValue(argv, i, "--runtime");
      if (!taken) return { kind: "error", message: `Missing value for --runtime. Choose one of: ${RUNTIMES.join(", ")}.` };
      if (!isOneOf(RUNTIMES, taken.value)) {
        return { kind: "error", message: `Unknown runtime "${taken.value}". Choose one of: ${RUNTIMES.join(", ")}.` };
      }
      raw.explicitRuntime = taken.value;
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--with" || arg.startsWith("--with=")) {
      const taken = takeFlagValue(argv, i, "--with");
      if (!taken) return { kind: "error", message: `Missing value for --with. Choose from: ${MODULES.join(", ")}.` };
      const parsed = parseModuleList(taken.value, "--with");
      if (!parsed.ok) return { kind: "error", message: parsed.message };
      raw.withModules.push(...parsed.values);
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--without" || arg.startsWith("--without=")) {
      const taken = takeFlagValue(argv, i, "--without");
      if (!taken) return { kind: "error", message: `Missing value for --without. Choose from: ${MODULES.join(", ")}.` };
      const parsed = parseModuleList(taken.value, "--without");
      if (!parsed.ok) return { kind: "error", message: parsed.message };
      raw.withoutModules.push(...parsed.values);
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--example" || arg.startsWith("--example=")) {
      const taken = takeFlagValue(argv, i, "--example");
      if (!taken) return { kind: "error", message: `Missing value for --example. Choose one of: ${EXAMPLES.join(", ")}.` };
      if (taken.value === "python-llm" || taken.value === "rust-game") return retired(taken.value);
      if (!isOneOf(EXAMPLES, taken.value)) {
        return { kind: "error", message: `Unknown example "${taken.value}". Choose one of: ${EXAMPLES.join(", ")}.` };
      }
      raw.source = { kind: "example", name: taken.value };
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--mode" || arg.startsWith("--mode=")) {
      const taken = takeFlagValue(argv, i, "--mode");
      if (!taken) return { kind: "error", message: `Missing value for --mode. Choose one of: ${MODES.join(", ")}.` };
      if (!isOneOf(MODES, taken.value)) {
        return { kind: "error", message: `Unknown mode "${taken.value}". Choose one of: ${MODES.join(", ")}.` };
      }
      raw.explicitMode = taken.value;
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--vibestack-version" || arg.startsWith("--vibestack-version=")) {
      const taken = takeFlagValue(argv, i, "--vibestack-version");
      if (!taken) return { kind: "error", message: "Missing value for --vibestack-version." };
      const normalized = normalizeVersionSpec(taken.value, cwd);
      raw.explicitVibestackVersion = normalized;
      raw.vibestackVersion = normalized;
      i = taken.nextIndex;
      continue;
    }
    if (arg.startsWith("-")) {
      return { kind: "error", message: `Unknown option "${arg}".` };
    }
    if (raw.targetArg !== undefined) {
      return { kind: "error", message: `Unexpected extra argument "${arg}".` };
    }
    raw.targetArg = arg;
  }

  return resolvePlan(raw, cwd);
}
