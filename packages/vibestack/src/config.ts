import fs from "node:fs";
import path from "node:path";

export type VibestackMode = "vibelang" | "typescript" | "specs-only";
export type TypesStageMode = "vibelang" | "tsc" | "skip";
export type TestsStageMode = "vitest" | "custom" | "skip";
export type ExploreStageMode = "auto" | "skip";

export interface VibestackSpecConfig {
  dir?: string;
  exclude?: string[];
  owners?: Record<string, string>;
}

export interface VibestackStagesConfig {
  types?: TypesStageMode;
  tests?: TestsStageMode;
  explore?: ExploreStageMode;
}

export interface VibestackConfig {
  mode?: VibestackMode;
  spec?: VibestackSpecConfig;
  cacheDir?: string;
  stages?: VibestackStagesConfig;
  /** Whether a person signs off each review with `accept`; when false, a check that passes everything else records it. */
  signOff?: boolean;
}

export interface ResolvedVibestackConfig {
  mode: VibestackMode;
  spec: {
    dir: string;
    exclude: string[];
    owners: Record<string, string>;
  };
  cacheDir: string;
  stages: {
    types: TypesStageMode;
    tests: TestsStageMode;
    explore: ExploreStageMode;
  };
  signOff: boolean;
}

const MODES = new Set<string>(["vibelang", "typescript", "specs-only"]);
const TYPES_MODES = new Set<string>(["vibelang", "tsc", "skip"]);
const TESTS_MODES = new Set<string>(["vitest", "custom", "skip"]);
const EXPLORE_MODES = new Set<string>(["auto", "skip"]);

export function defineConfig(config: VibestackConfig): VibestackConfig {
  return config;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeRelativeDir(value: unknown, field: string, source: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${source}: ${field} must be a non-empty relative path`);
  }
  const posix = value.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "");
  if (!posix || posix === "." || posix.startsWith("/") || posix.split("/").includes("..")) {
    throw new Error(`${source}: ${field} must stay within the project root`);
  }
  return posix;
}

function readJsonFile(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${file}: ${(error as Error).message}`, { cause: error });
  }
}

const SPEC_AREA = /^[a-z][A-Za-z0-9]*$/;
const OWNER_DIR = /^(?:apps|packages)\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

function parseOwnersRecord(value: unknown, field: string, source: string): Record<string, string> {
  if (!isRecord(value)) {
    throw new Error(`${source}: ${field} must map spec areas to workspace directories`);
  }
  const owners: Record<string, string> = {};
  const claimed = new Set<string>();
  for (const [area, dir] of Object.entries(value)) {
    if (!SPEC_AREA.test(area) || typeof dir !== "string" || !OWNER_DIR.test(dir)) {
      throw new Error(`${source}: ${field}.${area} must map a spec area to a workspace directory under apps/ or packages/`);
    }
    if (claimed.has(dir)) {
      throw new Error(`${source}: ${field} assigns ${dir} to more than one spec area`);
    }
    claimed.add(dir);
    owners[area] = dir;
  }
  return owners;
}

function parseRawConfig(raw: unknown, source: string): VibestackConfig {
  if (!isRecord(raw)) throw new Error(`${source}: configuration must be a JSON object`);
  const parsed: VibestackConfig = {};
  if (raw.mode !== undefined) {
    if (typeof raw.mode !== "string" || !MODES.has(raw.mode)) {
      throw new Error(`${source}: mode must be one of "vibelang", "typescript", or "specs-only"`);
    }
    parsed.mode = raw.mode as VibestackMode;
  }
  if (raw.cacheDir !== undefined) {
    parsed.cacheDir = normalizeRelativeDir(raw.cacheDir, "cacheDir", source);
  }
  if (raw.spec !== undefined) {
    if (!isRecord(raw.spec)) throw new Error(`${source}: spec must be an object`);
    const spec: VibestackSpecConfig = {};
    if (raw.spec.dir !== undefined) spec.dir = normalizeRelativeDir(raw.spec.dir, "spec.dir", source);
    if (raw.spec.exclude !== undefined) {
      if (!Array.isArray(raw.spec.exclude) || raw.spec.exclude.some((entry) => typeof entry !== "string")) {
        throw new Error(`${source}: spec.exclude must be an array of relative paths`);
      }
      spec.exclude = raw.spec.exclude.map((entry, index) => normalizeRelativeDir(entry, `spec.exclude[${index}]`, source));
    }
    if (raw.spec.owners !== undefined) {
      spec.owners = parseOwnersRecord(raw.spec.owners, "spec.owners", source);
    }
    parsed.spec = spec;
  }
  if (raw.signOff !== undefined) {
    if (typeof raw.signOff !== "boolean") throw new Error(`${source}: signOff must be true or false`);
    parsed.signOff = raw.signOff;
  }
  if (raw.stages !== undefined) {
    if (!isRecord(raw.stages)) throw new Error(`${source}: stages must be an object`);
    const stages: VibestackStagesConfig = {};
    if (raw.stages.types !== undefined) {
      if (typeof raw.stages.types !== "string" || !TYPES_MODES.has(raw.stages.types)) {
        throw new Error(`${source}: stages.types must be one of "vibelang", "tsc", or "skip"`);
      }
      stages.types = raw.stages.types as TypesStageMode;
    }
    if (raw.stages.tests !== undefined) {
      if (typeof raw.stages.tests !== "string" || !TESTS_MODES.has(raw.stages.tests)) {
        throw new Error(`${source}: stages.tests must be one of "vitest", "custom", or "skip"`);
      }
      stages.tests = raw.stages.tests as TestsStageMode;
    }
    if (raw.stages.explore !== undefined) {
      if (typeof raw.stages.explore !== "string" || !EXPLORE_MODES.has(raw.stages.explore)) {
        throw new Error(`${source}: stages.explore must be one of "auto" or "skip"`);
      }
      stages.explore = raw.stages.explore as ExploreStageMode;
    }
    parsed.stages = stages;
  }
  return parsed;
}

const CONFIG_CACHE_LIMIT = 64;
const configCache = new Map<string, { stamp: string; config: ResolvedVibestackConfig; explicitSignOff: boolean }>();

function statStamp(file: string): string {
  const s = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  return s ? `${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}` : "";
}

/** The project's configuration as written, in vibestack.json or else under "vibestack" in package.json, before defaults. */
function readProjectConfig(root: string): { pkgRecord: Record<string, unknown>; rawConfig: VibestackConfig; configSource: string } {
  const configFile = path.join(root, "vibestack.json");
  const packageFile = path.join(root, "package.json");
  const pkg = fs.existsSync(packageFile) ? readJsonFile(packageFile) : undefined;
  const pkgRecord = isRecord(pkg) ? pkg : {};
  if (fs.existsSync(configFile)) return { pkgRecord, rawConfig: parseRawConfig(readJsonFile(configFile), "vibestack.json"), configSource: "vibestack.json" };
  const configSource = "package.json#vibestack";
  return { pkgRecord, rawConfig: pkgRecord.vibestack === undefined ? {} : parseRawConfig(pkgRecord.vibestack, configSource), configSource };
}

function loadConfigEntry(root: string): { config: ResolvedVibestackConfig; explicitSignOff: boolean } {
  const resolvedRoot = path.resolve(root);
  const configFile = path.join(resolvedRoot, "vibestack.json");
  const packageFile = path.join(resolvedRoot, "package.json");
  const stamp = `${statStamp(configFile)}|${statStamp(packageFile)}`;
  const cached = configCache.get(resolvedRoot);
  if (cached && cached.stamp === stamp) return cached;

  const { pkgRecord, rawConfig, configSource } = readProjectConfig(resolvedRoot);

  const pkgOwners = pkgRecord.specOwners !== undefined
    ? parseOwnersRecord(pkgRecord.specOwners, "specOwners", "package.json")
    : {};

  const mode: VibestackMode = rawConfig.mode ?? "vibelang";
  const specDir = rawConfig.spec?.dir ?? "spec";
  const exclude = rawConfig.spec?.exclude ?? [];
  const owners = { ...pkgOwners, ...(rawConfig.spec?.owners ?? {}) };
  const claimed = new Set<string>();
  for (const [area, dir] of Object.entries(owners)) {
    if (claimed.has(dir)) {
      const fromConfig = rawConfig.spec?.owners && Object.hasOwn(rawConfig.spec.owners, area);
      throw new Error(`${fromConfig ? `${configSource}: spec.owners` : "package.json: specOwners"} assigns ${dir} to more than one spec area`);
    }
    claimed.add(dir);
  }
  const cacheDir = rawConfig.cacheDir ?? ".spec-cache";

  const defaultTypes: TypesStageMode = mode === "specs-only" ? "skip" : mode === "typescript" ? "tsc" : "vibelang";
  const defaultTests: TestsStageMode = mode === "specs-only" ? "skip" : mode === "typescript" ? "custom" : "vitest";
  const defaultExplore: ExploreStageMode = mode === "specs-only" ? "skip" : "auto";

  const resolved: ResolvedVibestackConfig = {
    mode,
    spec: { dir: specDir, exclude, owners },
    cacheDir,
    stages: {
      types: rawConfig.stages?.types ?? defaultTypes,
      tests: rawConfig.stages?.tests ?? defaultTests,
      explore: rawConfig.stages?.explore ?? defaultExplore,
    },
    signOff: rawConfig.signOff ?? false,
  };
  const entry = { stamp, config: resolved, explicitSignOff: rawConfig.signOff !== undefined };
  if (!configCache.has(resolvedRoot) && configCache.size >= CONFIG_CACHE_LIMIT) {
    configCache.delete(configCache.keys().next().value!);
  }
  configCache.set(resolvedRoot, entry);
  return entry;
}

/** Whether the project chose `signOff` itself, rather than taking the default. */
export const choosesSignOff = (root: string): boolean => loadConfigEntry(root).explicitSignOff;

export function loadConfig(root: string): ResolvedVibestackConfig {
  return loadConfigEntry(root).config;
}

export function isExcludedSpecPath(relPosixPath: string, specConfig: Pick<ResolvedVibestackConfig["spec"], "dir" | "exclude">): boolean {
  if (!specConfig.exclude.length) return false;
  const normalized = relPosixPath.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "");
  const prefix = `${specConfig.dir}/`;
  const withinSpec = normalized.startsWith(prefix) ? normalized.slice(prefix.length) : normalized;
  for (const excluded of specConfig.exclude) {
    if (normalized === excluded || normalized.startsWith(`${excluded}/`)) return true;
    if (withinSpec === excluded || withinSpec.startsWith(`${excluded}/`)) return true;
    const qualified = `${specConfig.dir}/${excluded}`;
    if (normalized === qualified || normalized.startsWith(`${qualified}/`)) return true;
  }
  return false;
}

export function cacheDirectory(root: string): string {
  return path.join(root, loadConfig(root).cacheDir);
}

export interface WorkspaceGlobs {
  readonly include: readonly string[];
  readonly exclude: readonly string[];
}

function scanYamlUnquoted(text: string, onChar: (ch: string, index: number) => boolean | void): void {
  let quote: "'" | '"' | undefined;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quote === '"') {
      if (ch === "\\") i++;
      else if (ch === '"') quote = undefined;
    } else if (quote === "'") {
      if (ch === "'" && text[i + 1] === "'") i++;
      else if (ch === "'") quote = undefined;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (onChar(ch, i) === true) {
      return;
    }
  }
}

function stripYamlComment(line: string): string {
  let cut = line.length;
  scanYamlUnquoted(line, (ch, i) => {
    if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]!))) {
      cut = i;
      return true;
    }
  });
  return line.slice(0, cut);
}

function unquoteYamlScalar(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 2) {
    if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
      return trimmed.slice(1, -1).replace(/''/g, "'");
    }
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

function findFlowClose(flowBuffer: string): number {
  let found = -1;
  scanYamlUnquoted(flowBuffer, (ch, i) => {
    if (i > 0 && ch === "]") {
      found = i;
      return true;
    }
  });
  return found;
}

function splitYamlFlowItems(flowBody: string): string[] {
  const items: string[] = [];
  let start = 0;
  scanYamlUnquoted(flowBody, (ch, i) => {
    if (ch === ",") {
      const piece = unquoteYamlScalar(flowBody.slice(start, i));
      if (piece) items.push(piece);
      start = i + 1;
    }
  });
  const tail = unquoteYamlScalar(flowBody.slice(start));
  if (tail) items.push(tail);
  return items;
}

export function parsePnpmWorkspacePackages(yamlText: string): string[] | undefined {
  const lines = yamlText.split(/\r?\n/);
  const patterns: string[] = [];
  let inPackages = false;
  let inFlow = false;
  let flowBuffer = "";

  for (const rawLine of lines) {
    const line = stripYamlComment(rawLine);
    if (!inPackages) {
      const header = /^packages\s*:(.*)$/.exec(line);
      if (!header) continue;
      inPackages = true;
      const rest = header[1]!.trim();
      if (rest.startsWith("[")) {
        inFlow = true;
        flowBuffer = rest;
        const endIdx = findFlowClose(flowBuffer);
        if (endIdx >= 0) return splitYamlFlowItems(flowBuffer.slice(1, endIdx));
      }
      continue;
    }

    if (inFlow) {
      flowBuffer += ` ${line.trim()}`;
      const endIdx = findFlowClose(flowBuffer);
      if (endIdx >= 0) return splitYamlFlowItems(flowBuffer.slice(1, endIdx));
      continue;
    }

    if (!line.trim()) continue;
    if (/^\S/.test(line)) break;
    const trimmed = line.trim();
    if (trimmed.startsWith("[")) {
      inFlow = true;
      flowBuffer = trimmed;
      const endIdx = findFlowClose(flowBuffer);
      if (endIdx >= 0) return splitYamlFlowItems(flowBuffer.slice(1, endIdx));
      continue;
    }
    const itemMatch = /^-\s*(.+)$/.exec(trimmed);
    if (itemMatch) {
      const scalar = unquoteYamlScalar(itemMatch[1]!);
      if (scalar) patterns.push(scalar);
    }
  }

  return inPackages ? patterns : undefined;
}

export function normalizeWorkspacePatterns(rawPatterns: readonly string[]): WorkspaceGlobs {
  const include: string[] = [];
  const exclude: string[] = [];
  const seenInclude = new Set<string>();
  const seenExclude = new Set<string>();

  for (const raw of rawPatterns) {
    let body = raw.trim().replace(/\\/g, "/");
    const negated = body.startsWith("!");
    if (negated) body = body.slice(1).trim();
    while (body.startsWith("./")) body = body.slice(2);
    body = body.replace(/\/+$/, "");
    if (!body || body === ".") continue;
    if (negated) {
      if (!seenExclude.has(body)) {
        seenExclude.add(body);
        exclude.push(body);
      }
    } else if (!seenInclude.has(body)) {
      seenInclude.add(body);
      include.push(body);
    }
  }
  return { include, exclude };
}

export function workspaceGlobs(root: string): WorkspaceGlobs {
  const yamlPath = path.join(root, "pnpm-workspace.yaml");
  if (fs.existsSync(yamlPath)) {
    const parsed = parsePnpmWorkspacePackages(fs.readFileSync(yamlPath, "utf8"));
    if (parsed !== undefined) return normalizeWorkspacePatterns(parsed);
  }
  const rootPkgPath = path.join(root, "package.json");
  if (fs.existsSync(rootPkgPath)) {
    try {
      const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, "utf8")) as { workspaces?: unknown };
      const raw = Array.isArray(rootPkg.workspaces)
        ? rootPkg.workspaces
        : rootPkg.workspaces && typeof rootPkg.workspaces === "object" && Array.isArray((rootPkg.workspaces as { packages?: unknown }).packages)
          ? (rootPkg.workspaces as { packages: unknown[] }).packages
          : [];
      return normalizeWorkspacePatterns(raw.filter((item): item is string => typeof item === "string"));
    } catch {
      return { include: [], exclude: [] };
    }
  }
  return { include: [], exclude: [] };
}

const WORKSPACE_SCAN_EXCLUDES = [
  "**/node_modules/**",
  "**/.git/**",
  "**/dist/**",
  "**/gen/**",
  "**/.spec-cache/**",
  "**/.cache/**",
  "**/.turbo/**",
  "**/.worktrees/**",
  "**/test/fixtures/**",
];

export function workspaceMemberDirs(root: string): string[] {
  const globs = workspaceGlobs(root);
  if (globs.include.length === 0) {
    return ["apps", "packages"].flatMap((container) => {
      const containerDir = path.join(root, container);
      if (!fs.existsSync(containerDir)) return [];
      return fs.readdirSync(containerDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(containerDir, entry.name, "package.json")))
        .map((entry) => `${container}/${entry.name}`)
        .sort((a, b) => a.localeCompare(b));
    });
  }
  const manifestPatterns = globs.include.map((pat) => `${pat}/package.json`);
  const excludePatterns = [
    ...WORKSPACE_SCAN_EXCLUDES,
    "package.json",
    ...globs.exclude.flatMap((pat) => [`${pat}/package.json`, `${pat}/**/package.json`]),
  ];
  const found = fs.globSync(manifestPatterns, { cwd: root, exclude: excludePatterns })
    .map((rel) => rel.split(path.sep).join("/"))
    .filter((rel) => rel.endsWith("/package.json"))
    .map((rel) => rel.slice(0, -"/package.json".length))
    .filter((dirRel) => !globs.exclude.some((pat) => path.matchesGlob(dirRel, pat)));
  return [...new Set(found)].sort((a, b) => a.localeCompare(b));
}
