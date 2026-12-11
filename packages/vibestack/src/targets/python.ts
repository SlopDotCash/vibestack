import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { entry, recall, store, withTestsTools } from "../cache.ts";
import { cacheDirectory } from "../config.ts";
import { emitPythonOwner } from "../gen/python.ts";
import { lintPolyglotOwner } from "../lint-polyglot.ts";
import { exec, formatStamp, onPath, writeWhole } from "../run.ts";
import type { TestProfile } from "../testing/profile.ts";
import { digest, fileDigestIfExists } from "../util.ts";
import { probeToolVersion, runGroupedReplayBatch } from "./shared.ts";
import { targetEnvironment } from "./stamps.ts";
import type {
  ReplayRequest,
  StageOutcome,
  TargetBackend,
  TargetFingerprint,
  TestRequest,
  TypecheckRequest,
  VerifyRequest,
} from "./types.ts";

const PY_EXTENSIONS = [".py", ".pyi"] as const;
const PY_MANIFESTS = ["pyproject.toml"] as const;
const PY_LOCKFILES = ["uv.lock", "poetry.lock", "requirements.txt"] as const;
const PY_IGNORE_DIRS = [
  ".venv", "venv", "__pycache__", ".pytest_cache", ".ruff_cache",
  ".mypy_cache", ".hypothesis", ".ty_cache", ".spec-cache", ".turbo",
  "dist", "build", ".git", "node_modules",
] as const;
const PY_IGNORE_SET = new Set<string>(PY_IGNORE_DIRS);
const PY_CONFIG_FILES = [
  "pyrightconfig.json", "ruff.toml", ".ruff.toml",
  "mypy.ini", ".mypy.ini", "pytest.ini", "setup.cfg", "conftest.py", "ty.toml",
] as const;
const RUFF_BASELINE_SELECT = "E,F,B,S,UP,SIM,BLE,ARG,RUF";

interface PythonStageCache {
  readonly ok: boolean;
  readonly summary: string;
  readonly detail: string;
}

interface ResolvedPyTool {
  readonly exe: string;
  readonly prefix: string[];
  readonly viaUv: boolean;
}

function wireJson(value: unknown): string {
  return JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v));
}

function walkPythonFiles(dir: string, relBase: string, out: string[]): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const item of entries) {
    if (item.isDirectory()) {
      if (PY_IGNORE_SET.has(item.name) || item.name.startsWith(".")) continue;
      walkPythonFiles(path.join(dir, item.name), relBase ? `${relBase}/${item.name}` : item.name, out);
    } else if (item.isFile()) {
      const rel = relBase ? `${relBase}/${item.name}` : item.name;
      if (item.name.endsWith(".py") || item.name.endsWith(".pyi") || item.name === "_vibestack.semgrep.yml") {
        out.push(rel);
      }
    }
  }
}

function collectOwnerFiles(ownerDir: string): string[] {
  const files: string[] = [];
  for (const name of [...PY_MANIFESTS, ...PY_LOCKFILES, ...PY_CONFIG_FILES]) {
    if (fs.existsSync(path.join(ownerDir, name))) files.push(name);
  }
  walkPythonFiles(ownerDir, "", files);
  return [...new Set(files)].sort();
}

function isPythonTestFile(relPosixPath: string): boolean {
  if (relPosixPath.startsWith("gen/")) return false;
  return /(?:^|\/)(?:test_[^/]+\.py|[^/]+_test\.py)$/.test(relPosixPath);
}

function isPythonDriverOrExploreFile(relPosixPath: string): boolean {
  return /^tests?\/drivers\//.test(relPosixPath) || /^tests?\/bombadil\./.test(relPosixPath);
}

function computePythonFingerprint(ownerDir: string, kind: "types" | "tests" | "driver", mode: string, knownFiles?: string[]): string | undefined {
  if (!fs.existsSync(ownerDir)) return undefined;
  let files = knownFiles ?? collectOwnerFiles(ownerDir);
  if (kind === "driver") {
    files = files.filter((rel) => !isPythonTestFile(rel));
  } else if (kind === "tests") {
    files = files.filter((rel) => !isPythonDriverOrExploreFile(rel) || isPythonTestFile(rel));
  }
  const parts = [`python-inputs-v4:${kind}:${mode}`, targetEnvironment("python", kind === "tests")];
  for (const rel of files) {
    const abs = path.join(ownerDir, rel);
    parts.push(`${rel}:${fileDigestIfExists(abs)}`);
  }
  return digest(parts.join("\n"));
}

function collectPythonStamps(root: string, ownerDir: string, clock?: { maxCtimeMs: number }): readonly [string, string][] {
  const out: [string, string][] = [];
  for (const rel of collectOwnerFiles(ownerDir)) {
    const abs = path.join(ownerDir, rel);
    try {
      const stat = fs.statSync(abs, { bigint: true });
      if (clock && !rel.startsWith("gen/")) {
        const ctimeMs = Number(stat.ctimeNs / 1_000_000n);
        if (ctimeMs > clock.maxCtimeMs) clock.maxCtimeMs = ctimeMs;
      }
      out.push([path.relative(root, abs).replaceAll(path.sep, "/"), formatStamp(stat)]);
    } catch {
      continue;
    }
  }
  return out;
}

function executableInVenv(baseDir: string, tool: string): string | undefined {
  const binDir = process.platform === "win32" ? "Scripts" : "bin";
  const ext = process.platform === "win32" ? ".exe" : "";
  const candidate = path.join(baseDir, ".venv", binDir, `${tool}${ext}`);
  try {
    fs.accessSync(candidate, fs.constants.X_OK);
    return candidate;
  } catch {
    return undefined;
  }
}

function venvSitePackagesDir(venvDir: string): string | undefined {
  if (process.platform === "win32") {
    const winDir = path.join(venvDir, "Lib", "site-packages");
    return fs.existsSync(winDir) ? winDir : undefined;
  }
  const libDir = path.join(venvDir, "lib");
  if (!fs.existsSync(libDir)) return undefined;
  try {
    for (const item of fs.readdirSync(libDir, { withFileTypes: true })) {
      if (item.isDirectory() && item.name.startsWith("python")) {
        const sp = path.join(libDir, item.name, "site-packages");
        if (fs.existsSync(sp)) return sp;
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function readVenvDistVersion(venvDir: string, pkgName: string): string | undefined {
  const sp = venvSitePackagesDir(venvDir);
  if (!sp) return undefined;
  const norm = pkgName.toLowerCase().replaceAll("-", "_");
  try {
    for (const item of fs.readdirSync(sp)) {
      if (!item.endsWith(".dist-info")) continue;
      const lower = item.toLowerCase();
      if (!lower.startsWith(`${norm}-`)) continue;
      const meta = path.join(sp, item, "METADATA");
      if (!fs.existsSync(meta)) continue;
      const match = /^Version:\s*(.+)$/m.exec(fs.readFileSync(meta, "utf8"));
      if (match) return `${pkgName} ${match[1]!.trim()}`;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function hasPytestXdist(ownerDir: string, root?: string): boolean {
  for (const base of [ownerDir, ...(root && path.resolve(root) !== path.resolve(ownerDir) ? [root] : [])]) {
    const sp = venvSitePackagesDir(path.join(base, ".venv"));
    if (sp && fs.existsSync(path.join(sp, "xdist"))) return true;
  }
  return false;
}

function discoverPythonPackages(ownerDir: string): string[] {
  const pkgs: string[] = [];
  if (fs.existsSync(path.join(ownerDir, "src"))) pkgs.push("src");
  try {
    for (const item of fs.readdirSync(ownerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (item.isFile() && item.name.endsWith(".py") && !isPythonTestFile(item.name) && item.name !== "conftest.py") {
        pkgs.push(`./${item.name}`);
      }
      if (!item.isDirectory() || PY_IGNORE_SET.has(item.name) || item.name.startsWith(".")) continue;
      if (item.name === "src" || item.name === "gen" || item.name === "tests" || item.name === "test" || item.name === "emulators" || item.name === "spec") continue;
      if (fs.existsSync(path.join(ownerDir, item.name, "__init__.py"))) pkgs.push(item.name);
    }
  } catch {
    return pkgs;
  }
  return pkgs;
}

function extractTomlSection(text: string, headerRe: RegExp): string | undefined {
  const lines = text.split(/\r?\n/);
  let inSection = false;
  const body: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("[")) {
      if (inSection) break;
      if (headerRe.test(trimmed)) inSection = true;
      continue;
    }
    if (inSection) body.push(line);
  }
  return inSection ? body.join("\n") : undefined;
}

function skipsGeneratedFiles(ownerDir: string, key: string, entries: readonly unknown[]): boolean {
  const patterns = entries.filter((e): e is string => typeof e === "string")
    .map((e) => path.posix.normalize(e.trim().replaceAll("\\", "/")).replace(/\/$/, ""));
  if (key !== "include" && patterns.some((p) => /^\/?gen(?:\/.*)?$/.test(p))) return true;
  const dir = path.join(ownerDir, "gen");
  if (!fs.existsSync(dir)) return false;
  return fs.readdirSync(dir).some((file) => {
    if (!/\.pyi?$/.test(file)) return false;
    const matches = patterns.some((p) => p === "." || path.posix.matchesGlob("gen", p) || path.posix.matchesGlob(`gen/${file}`, p));
    return key === "include" ? !matches : matches;
  });
}

function validatePyrightConfig(ownerDir: string, checker: "pyright" | "basedpyright"): string | undefined {
  const allowedModes = checker === "basedpyright" ? new Set(["strict", "all"]) : new Set(["strict"]);
  const jsonPath = path.join(ownerDir, "pyrightconfig.json");
  if (fs.existsSync(jsonPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as Record<string, unknown>;
      for (const key of ["include", "ignore", "exclude"]) {
        const values = cfg[key];
        if (Array.isArray(values) && skipsGeneratedFiles(ownerDir, key, values)) {
          return `[${checker}]\npyrightconfig.json ${key} skips modules in gen/ that must be typechecked in strict mode.`;
        }
      }
      const mode = typeof cfg.typeCheckingMode === "string" ? cfg.typeCheckingMode : undefined;
      if (!mode || !allowedModes.has(mode)) {
        return `[${checker}]\npyrightconfig.json must set "typeCheckingMode": "strict" (got ${mode ? JSON.stringify(mode) : "unset/basic"}).`;
      }
      return undefined;
    } catch (error) {
      return `[${checker}]\nfailed to parse pyrightconfig.json: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
  const pyprojPath = path.join(ownerDir, "pyproject.toml");
  if (!fs.existsSync(pyprojPath)) return undefined;
  try {
    const text = fs.readFileSync(pyprojPath, "utf8");
    const section = (checker === "basedpyright" ? extractTomlSection(text, /^\[tool\.basedpyright\]$/) : undefined)
      ?? extractTomlSection(text, /^\[tool\.pyright\]$/);
    if (!section) return undefined;
    const modeMatch = /^\s*typeCheckingMode\s*=\s*["']([^"']+)["']/m.exec(section);
    const mode = modeMatch?.[1];
    if (!mode || !allowedModes.has(mode)) {
      return `[${checker}]\n[tool.pyright] in pyproject.toml must set typeCheckingMode = "strict" (got ${mode ? JSON.stringify(mode) : "unset/basic"}).`;
    }
    for (const key of ["include", "ignore", "exclude"]) {
      const arrMatch = new RegExp(`^\\s*${key}\\s*=\\s*\\[([^\\]]*)\\]`, "ms").exec(section);
      if (arrMatch) {
        const items = [...arrMatch[1]!.matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] ?? m[2] ?? "");
        if (skipsGeneratedFiles(ownerDir, key, items)) {
          return `[${checker}]\npyproject.toml ${key} skips modules in gen/ that must be typechecked in strict mode.`;
        }
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function writeStrictPyrightConfig(root: string, ownerDir: string, dirs: readonly string[]): string {
  const absOwner = path.resolve(ownerDir);
  const absDirs = dirs.map((d) => path.resolve(absOwner, d));
  const extraPaths = [path.resolve(absOwner, "src"), absOwner].filter((p) => fs.existsSync(p));
  const hasVenv = fs.existsSync(path.join(absOwner, ".venv"));
  const cfg: Record<string, unknown> = {
    include: absDirs,
    exclude: [...PY_IGNORE_DIRS].map((d) => path.resolve(absOwner, d)),
    typeCheckingMode: "strict",
    extraPaths,
    reportMissingTypeStubs: "none",
    ...(hasVenv ? { venvPath: absOwner, venv: ".venv" } : {}),
  };
  const cfgPath = path.join(cacheDirectory(root), `pyright-strict-${digest(absOwner).slice(0, 10)}.json`);
  writeWhole(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`);
  return cfgPath;
}

function hasPyrightConfig(ownerDir: string, based: boolean): boolean {
  if (fs.existsSync(path.join(ownerDir, "pyrightconfig.json"))) return true;
  const pyproj = path.join(ownerDir, "pyproject.toml");
  if (!fs.existsSync(pyproj)) return false;
  try {
    const text = fs.readFileSync(pyproj, "utf8");
    return /^\s*\[tool\.pyright\]/m.test(text) || (based && /^\s*\[tool\.basedpyright\]/m.test(text));
  } catch {
    return false;
  }
}

function pyprojectMentions(ownerDir: string, tool: string): boolean {
  const pyproj = path.join(ownerDir, "pyproject.toml");
  if (!fs.existsSync(pyproj)) return false;
  try {
    return new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(fs.readFileSync(pyproj, "utf8"));
  } catch {
    return false;
  }
}

function resolvePythonTool(tool: string, ownerDir: string, root?: string): ResolvedPyTool | undefined {
  const ownerVenv = executableInVenv(ownerDir, tool);
  if (ownerVenv) return { exe: ownerVenv, prefix: [], viaUv: false };
  if (root && path.resolve(root) !== path.resolve(ownerDir)) {
    const rootVenv = executableInVenv(root, tool);
    if (rootVenv) return { exe: rootVenv, prefix: [], viaUv: false };
  }
  const onPathBin = onPath(tool);
  if (onPathBin) return { exe: onPathBin, prefix: [], viaUv: false };
  const uvBin = onPath("uv");
  if (uvBin) {
    if (fs.existsSync(path.join(ownerDir, ".venv"))) {
      return { exe: uvBin, prefix: ["run", "--no-sync", tool], viaUv: true };
    }
    if (fs.existsSync(path.join(ownerDir, "uv.lock")) || pyprojectMentions(ownerDir, tool)) {
      return { exe: uvBin, prefix: ["run", tool], viaUv: true };
    }
  }
  return undefined;
}

function resolvePythonInterpreter(ownerDir: string, root?: string): ResolvedPyTool | undefined {
  const direct = executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python");
  if (direct) return { exe: direct, prefix: [], viaUv: false };
  if (root && path.resolve(root) !== path.resolve(ownerDir)) {
    const rootPy = executableInVenv(root, "python3") ?? executableInVenv(root, "python");
    if (rootPy) return { exe: rootPy, prefix: [], viaUv: false };
  }
  const onPathPy = onPath("python3") ?? onPath("python");
  if (onPathPy) return { exe: onPathPy, prefix: [], viaUv: false };
  const uvBin = onPath("uv");
  if (uvBin && fs.existsSync(path.join(ownerDir, ".venv"))) {
    return { exe: uvBin, prefix: ["run", "--no-sync", "python"], viaUv: true };
  }
  return undefined;
}

function resolvePytestCommand(ownerDir: string, root?: string): ResolvedPyTool | undefined {
  const direct = resolvePythonTool("pytest", ownerDir, root);
  if (direct) return direct;
  const venvPy = executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python");
  if (venvPy) return { exe: venvPy, prefix: ["-m", "pytest"], viaUv: false };
  const py3 = onPath("python3");
  if (py3) return { exe: py3, prefix: ["-m", "pytest"], viaUv: false };
  return undefined;
}

function resolvePythonExecutable(ownerDir: string, root?: string): string | undefined {
  const own = executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python");
  if (own) return own;
  if (root && path.resolve(root) !== path.resolve(ownerDir)) {
    const parent = executableInVenv(root, "python3") ?? executableInVenv(root, "python");
    if (parent) return parent;
  }
  return onPath("python3") ?? onPath("python");
}

export function buildPythonEnv(ownerDir: string, extra?: Record<string, string>, root?: string): NodeJS.ProcessEnv {
  const pathParts: string[] = [ownerDir];
  const srcDir = path.join(ownerDir, "src");
  if (fs.existsSync(srcDir)) pathParts.push(srcDir);
  if (process.env.PYTHONPATH) pathParts.push(process.env.PYTHONPATH);
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PYTHONPATH: pathParts.join(path.delimiter),
    PYTHONPYCACHEPREFIX: path.join(cacheDirectory(root ?? ownerDir), "pycache"),
    ...extra,
  };
  delete env.PYTHONDONTWRITEBYTECODE;
  delete env.PYTHONOPTIMIZE;
  return env;
}

function runtimePycache() {
  return fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-python-"));
}

async function probeResolvedVersion(
  tool: ResolvedPyTool | undefined,
  cwd: string,
  distPkg?: { ownerDir: string; root?: string; name: string },
): Promise<string | undefined> {
  if (!tool) return undefined;
  if (distPkg) {
    const venvDir = tool.viaUv ? path.join(distPkg.ownerDir, ".venv") : path.dirname(path.dirname(tool.exe));
    const fast = (tool.viaUv || fs.existsSync(path.join(venvDir, "pyvenv.cfg")))
      ? readVenvDistVersion(venvDir, distPkg.name)
      : undefined;
    if (fast || distPkg.name === "crosshair-tool") return fast;
  }
  return probeToolVersion(tool.exe, [...tool.prefix, "--version"], cwd);
}

const fingerprintCache = new Map<string, Promise<TargetFingerprint>>();
const MAX_FINGERPRINT_CACHE = 64;

function binStamp(bin: string | undefined): string {
  if (!bin) return "";
  try {
    return `${bin}@${formatStamp(fs.statSync(bin, { bigint: true }))}`;
  } catch {
    return bin;
  }
}

function toolSignature(tool: ResolvedPyTool | undefined): string {
  return tool ? `${binStamp(tool.exe)}\0${tool.prefix.join(" ")}` : "";
}

function resolvePipAuditBin(ownerDir: string, root?: string): string | undefined {
  const ownerVenv = executableInVenv(ownerDir, "pip-audit");
  if (ownerVenv) return ownerVenv;
  if (root && path.resolve(root) !== path.resolve(ownerDir)) {
    const rootVenv = executableInVenv(root, "pip-audit");
    if (rootVenv) return rootVenv;
  }
  return onPath("pip-audit");
}

interface PythonFingerprintScope {
  readonly types?: string;
  readonly lint?: boolean;
  readonly format?: boolean;
  readonly semgrep?: boolean;
  readonly verify?: string;
}

const DEFAULT_FP_SCOPE: PythonFingerprintScope = {
  types: "auto",
  lint: true,
  format: true,
  semgrep: true,
};

async function fingerprintPython(
  ownerDir: string,
  root?: string,
  scope: PythonFingerprintScope = DEFAULT_FP_SCOPE,
): Promise<TargetFingerprint> {
  const cwd = fs.existsSync(ownerDir) ? ownerDir : process.cwd();
  const pyBin = resolvePythonExecutable(ownerDir, root);
  const uvBin = onPath("uv");
  const typesMode = scope.types;
  const wantPyright = typesMode === "pyright" || typesMode === "auto";
  const wantBasedPyright = typesMode === "basedpyright";
  const wantTy = typesMode === "ty";
  const wantMypy = typesMode === "mypy";
  const wantRuff = Boolean(scope.lint || scope.format);
  const wantSemgrep = Boolean(scope.semgrep) && fs.existsSync(path.join(ownerDir, "gen", "_vibestack.semgrep.yml"));
  const wantCrosshair = scope.verify === "crosshair";

  const pyrightTool = wantPyright ? resolvePythonTool("pyright", ownerDir, root) : undefined;
  const basedpyrightTool = wantBasedPyright ? resolvePythonTool("basedpyright", ownerDir, root) : undefined;
  const tyTool = wantTy ? resolvePythonTool("ty", ownerDir, root) : undefined;
  const mypyTool = wantMypy ? resolvePythonTool("mypy", ownerDir, root) : undefined;
  const ruffTool = wantRuff ? resolvePythonTool("ruff", ownerDir, root) : undefined;
  const semgrepBin = wantSemgrep ? onPath("semgrep") : undefined;
  const crosshairTool = wantCrosshair ? resolvePythonTool("crosshair", ownerDir, root) : undefined;

  const cacheKey = [
    ownerDir,
    root ?? "",
    typesMode ?? "",
    String(wantRuff),
    String(wantSemgrep),
    String(wantCrosshair),
    binStamp(pyBin),
    binStamp(uvBin),
    toolSignature(pyrightTool),
    toolSignature(basedpyrightTool),
    toolSignature(tyTool),
    toolSignature(mypyTool),
    toolSignature(ruffTool),
    binStamp(semgrepBin),
    toolSignature(crosshairTool),
  ].join("\x01");
  const cached = fingerprintCache.get(cacheKey);
  if (cached) return cached;
  const pending = (async (): Promise<TargetFingerprint> => {
    const [pyVer, uvVer, pyrightVer, basedpyrightVer, tyVer, mypyVer, ruffVer, semgrepVer, crosshairVer] = await Promise.all([
      probeToolVersion(pyBin, ["--version"], cwd),
      probeToolVersion(uvBin, ["--version"], cwd),
      probeResolvedVersion(pyrightTool, cwd, { ownerDir, root, name: "pyright" }),
      probeResolvedVersion(basedpyrightTool, cwd, { ownerDir, root, name: "basedpyright" }),
      probeResolvedVersion(tyTool, cwd, { ownerDir, root, name: "ty" }),
      probeResolvedVersion(mypyTool, cwd, { ownerDir, root, name: "mypy" }),
      probeResolvedVersion(ruffTool, cwd, { ownerDir, root, name: "ruff" }),
      probeToolVersion(semgrepBin, ["--version"], cwd),
      probeResolvedVersion(crosshairTool, cwd, { ownerDir, root, name: "crosshair-tool" }),
    ]);
    const extra: Record<string, string> = {};
    if (uvVer) extra.uv = uvVer;
    if (pyrightVer) extra.pyright = pyrightVer;
    if (basedpyrightVer) extra.basedpyright = basedpyrightVer;
    if (tyVer) extra.ty = tyVer;
    if (mypyVer) extra.mypy = mypyVer;
    if (ruffVer) extra.ruff = ruffVer;
    if (semgrepVer) extra.semgrep = semgrepVer;
    if (crosshairVer) extra.crosshair = crosshairVer;
    return {
      id: "python",
      version: pyVer ?? "unknown",
      ...(Object.keys(extra).length ? { extra } : {}),
    };
  })();
  if (fingerprintCache.size >= MAX_FINGERPRINT_CACHE) fingerprintCache.clear();
  fingerprintCache.set(cacheKey, pending);
  pending.catch(() => fingerprintCache.delete(cacheKey));
  return pending;
}

interface PythonReplayItem {
  readonly req: ReplayRequest;
  readonly traceContent: string;
  readonly kept: Awaited<ReturnType<typeof entry>> | undefined;
  readonly okSummary: string;
  readonly resolve: (outcome: StageOutcome) => void;
}

const pythonReplayQueues = new Map<string, { items: PythonReplayItem[]; scheduled: boolean }>();

const DIRECT_REPLAY_SNIPPET = [
  "import sys",
  "from gen.test_replay import test_initial_invariants, replay_traces",
  "test_initial_invariants()",
  "if replay_traces(sys.stdin, sys.argv[1] == '1') != int(sys.argv[2]):",
  "    raise ValueError('incomplete Python replay')",
].join("\n");

async function runPythonReplayItems(items: readonly PythonReplayItem[]): Promise<void> {
  if (items.length === 0) return;
  const first = items[0]!.req;
  const pyCmd = resolvePythonInterpreter(first.ownerDir, first.root);
  if (!pyCmd) {
    for (const item of items) {
      item.resolve({ ok: false, summary: "python3 is not installed; cannot replay Python core" });
    }
    return;
  }

  const count = items.reduce((total, item) => total + item.req.traces.length, 0);
  using bytecode = runtimePycache();
  const outcome = await exec(
    pyCmd.exe,
    [...pyCmd.prefix, "-X", "utf8", "-c", DIRECT_REPLAY_SNIPPET, first.wireRoundtrip ? "1" : "0", String(count)],
    first.ownerDir,
    buildPythonEnv(first.ownerDir, { PYTHONPYCACHEPREFIX: bytecode.path }, first.root),
    items.map((i) => i.traceContent).join(""),
    first.memory.actionSignal,
  );
  const detail = `${outcome.stdout}${outcome.stderr}${outcome.stopped ? `\n${outcome.stopped}` : ""}`.trim();
  const ok = outcome.status === 0 && !outcome.stopped;
  if (ok) {
    for (const item of items) {
      if (item.kept) store(item.req.memory, item.kept, true);
      item.resolve({ ok: true, summary: item.okSummary, detail, cacheable: true });
    }
    return;
  }

  if (items.length === 1) {
    items[0]!.resolve({
      ok: false,
      summary: `generated Python disagreed with Quint during replay for ${first.spec.name}`,
      detail,
      cacheable: false,
    });
    return;
  }

  for (const item of items) await runPythonReplayItems([item]);
}

async function preparePythonReplayItem(req: ReplayRequest, fingerprints?: Map<string, string>): Promise<
  | { readonly immediate: StageOutcome }
  | { readonly traceContent: string; readonly kept: Awaited<ReturnType<typeof entry>> | undefined; readonly okSummary: string }
> {
  if (!req.traces.length || req.traces.some((trace) => !trace.length)) {
    return { immediate: { ok: false, summary: `missing Quint observations for Python replay of ${req.spec.name}` } };
  }
  const testFile = path.join(req.ownerDir, "gen", "test_replay.py");
  if (!fs.existsSync(testFile)) {
    return { immediate: { ok: false, summary: `no generated Python replay harness found at ${testFile}` } };
  }
  const pyCmd = resolvePythonInterpreter(req.ownerDir, req.root);
  if (!pyCmd) {
    return { immediate: { ok: false, summary: "python3 is not installed; cannot replay Python core" } };
  }
  const lines = req.traces.map((trace) => wireJson({ spec: req.spec.name, trace }));
  const traceContent = `${lines.join("\n")}\n`;
  const traceHash = digest(traceContent);
  const fp = await fingerprintPython(req.ownerDir, req.root, {});
  const genInputs = fingerprints?.get(req.ownerDir) ?? computePythonFingerprint(path.join(req.ownerDir, "gen"), "types", "normal");
  if (genInputs) fingerprints?.set(req.ownerDir, genInputs);
  const relOwner = path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/");
  const kept = genInputs
    ? await entry(req.root, "action", `py-replay:${relOwner}:${req.spec.name}`, {
      format: "py-replay-v3",
      fp: JSON.stringify(fp),
      inputs: genInputs,
      traceHash,
      wireRoundtrip: String(Boolean(req.wireRoundtrip)),
    }, false)
    : undefined;
  const okSummary = `generated Python agrees with Quint on ${req.traces.length} traces`;
  if (kept && recall<boolean>(req.memory, kept)) {
    return { immediate: { ok: true, summary: `${okSummary} (cached)`, detail: "", cacheable: true } };
  }
  return { traceContent, kept, okSummary };
}

export async function replayPythonBatch(reqs: readonly ReplayRequest[]): Promise<StageOutcome[]> {
  const fingerprints = new Map<string, string>();
  return runGroupedReplayBatch(reqs, (req) => preparePythonReplayItem(req, fingerprints), runPythonReplayItems);
}

async function replayPythonOwner(req: ReplayRequest): Promise<StageOutcome> {
  const prep = await preparePythonReplayItem(req);
  if ("immediate" in prep) return prep.immediate;
  const key = `${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}`;
  return new Promise<StageOutcome>((resolve) => {
    let queue = pythonReplayQueues.get(key);
    if (!queue) {
      queue = { items: [], scheduled: false };
      pythonReplayQueues.set(key, queue);
    }
    queue.items.push({ req, ...prep, resolve });
    if (!queue.scheduled) {
      queue.scheduled = true;
      setTimeout(() => {
        const active = pythonReplayQueues.get(key);
        pythonReplayQueues.delete(key);
        if (active && active.items.length > 0) {
          void runPythonReplayItems(active.items);
        }
      }, 0);
    }
  });
}

async function runToolStep(
  exe: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
  signal?: AbortSignal,
): Promise<{ ok: boolean; out: string }> {
  const r = await exec(exe, args, cwd, env, undefined, signal);
  const out = `${r.stdout}${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim();
  return { ok: r.status === 0 && !r.stopped, out };
}

async function lookupPythonStageCache(
  root: string,
  stage: "types" | "tests" | "action",
  dirPrefix: string,
  format: string,
  ownerDir: string,
  mode: TestProfile,
  memory: TypecheckRequest["memory"],
  fresh = false,
  extraKey?: Record<string, string>,
  fpScope?: PythonFingerprintScope,
  files?: string[],
): Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; fp: TargetFingerprint }> {
  const fpKind = stage === "tests" ? "tests" : "types";
  const inputs = computePythonFingerprint(ownerDir, fpKind, mode, files);
  const fp = await fingerprintPython(ownerDir, root, fpScope);
  const kept = !fresh && inputs !== undefined
    ? await (stage === "tests"
      ? withTestsTools(false, () => entry(root, stage, dirPrefix, { format, inputs, fp: JSON.stringify(fp), ...extraKey }, false))
      : entry(root, stage, dirPrefix, { format, inputs, fp: JSON.stringify(fp), ...extraKey }, false))
    : undefined;
  const hit = kept && recall<PythonStageCache>(memory, kept);
  return {
    kept,
    fp,
    ...(hit?.ok ? { cached: { ok: true, summary: hit.summary, detail: hit.detail, cacheable: true } } : {}),
  };
}

const PIP_AUDIT_VULN_RE = /Found\s+\d+\s+known\s+vulnerabilit|GHSA-[a-z0-9-]+|CVE-\d{4}-\d+|PYSEC-\d{4}-\d+/i;
const PIP_AUDIT_OFFLINE_RE = /ConnectionError|MaxRetryError|Failed to establish a new connection|Temporary failure in name resolution|NameResolutionError|offline|unreachable|timed out|could not resolve|ServiceError/i;

async function auditPythonOwner(req: TypecheckRequest, required: boolean): Promise<StageOutcome | undefined> {
  const audit = resolvePipAuditBin(req.ownerDir, req.root);
  if (!audit) return required
    ? { ok: false, summary: "pip-audit is required for Python advisory verification", cacheable: false }
    : undefined;
  const python = resolvePythonExecutable(req.ownerDir, req.root);
  const site = venvSitePackagesDir(path.join(req.ownerDir, ".venv"))
    ?? venvSitePackagesDir(path.join(req.root, ".venv"))
    ?? (python && venvSitePackagesDir(path.dirname(path.dirname(python))));
  if (required && !site && (!python || path.dirname(python) !== path.dirname(audit))) {
    return { ok: false, summary: "pip-audit cannot locate the project environment. Run uv sync first.", cacheable: false };
  }
  const args = site ? ["--path", site] : ["--local"];
  const report = await runToolStep(audit, args, req.ownerDir, buildPythonEnv(req.ownerDir, undefined, req.root), req.memory.actionSignal);
  const offline = !required && !report.ok && !PIP_AUDIT_VULN_RE.test(report.out) && PIP_AUDIT_OFFLINE_RE.test(report.out);
  return {
    ok: report.ok || offline,
    summary: `pip-audit ${report.ok ? "passed" : offline ? "skipped while offline" : "failed"}`,
    detail: report.ok || offline ? "" : `[pip-audit]\n${report.out}`,
    cacheable: false,
  };
}

async function typecheckPythonOwner(req: TypecheckRequest): Promise<StageOutcome | undefined> {
  if (req.owner.stages.types === "skip") return undefined;
  const [checks, audit] = await Promise.all([
    checkPythonSources(req),
    req.owner.stages.audit === "skip" || req.owner.stages.verify === "audit" ? undefined : auditPythonOwner(req, false),
  ]);
  if (!audit) return checks;
  return {
    ok: checks.ok && audit.ok,
    summary: `${checks.summary}, ${audit.summary}`,
    detail: [checks.detail, audit.detail].filter(Boolean).join("\n\n"),
    cacheable: false,
  };
}

async function checkPythonSources(req: TypecheckRequest): Promise<StageOutcome> {
  const typesMode = req.owner.stages.types;

  const frozen = Boolean(req.frozen);
  const skipLint = (req.owner.stages as { readonly lint?: string }).lint === "skip";
  const skipFormat = req.owner.stages.format === "skip";

  const { kept, cached, fp } = await lookupPythonStageCache(
    req.root,
    "types",
    req.dirPrefix,
    "py-types-v6",
    req.ownerDir,
    "normal",
    req.memory,
    false,
    {
      typesMode,
      skipLint: String(skipLint),
      skipFormat: String(skipFormat),
      frozen: String(frozen),
    },
    {
      types: typesMode,
      lint: !skipLint,
      format: !skipFormat,
      semgrep: true,
    },
  );
  if (cached) return cached;

  const env = buildPythonEnv(req.ownerDir, undefined, req.root);
  const pkgDirs = discoverPythonPackages(req.ownerDir);
  const existingExtra = (names: readonly string[]) => names.filter((d) => fs.existsSync(path.join(req.ownerDir, d)));
  const userCodeDirs = [...new Set([...pkgDirs, ...existingExtra(["tests", "test"])])];
  const pyrightDirs = [...new Set([...userCodeDirs, ...existingExtra(["gen"])])];
  const tyDirs = [...new Set([...userCodeDirs, ...existingExtra(["emulators", "gen"])])];
  const semgrepDirs = [...new Set([...userCodeDirs, ...existingExtra(["emulators"])])];
  const ruffDirs = userCodeDirs.length ? userCodeDirs : pyrightDirs;
  const usesPyrightConfig = hasPyrightConfig(req.ownerDir, typesMode === "basedpyright");

  const runPolicyCheck = async (): Promise<{ ran: string; failure?: string }> => {
    const policy = await lintPolyglotOwner(req.ownerDir, "python");
    return {
      ran: "policy",
      ...(policy.ok ? {} : { failure: `[policy]\n${policy.issues.map((i) => `${i.file}:${i.line} [${i.rule}] ${i.message}`).join("\n")}` }),
    };
  };

  const runTypeChecker = async (): Promise<{ ran?: string; failure?: string }> => {
    if (typesMode === "ty") {
      const tyTool = resolvePythonTool("ty", req.ownerDir, req.root);
      if (!tyTool) {
        return {
          failure: '[ty]\nty is not installed (required when stages.types is "ty"). Install ty (`uv add --dev ty` or `uv tool install ty`), or set `stages.types` to `"pyright"` or `"skip"`.',
        };
      }
      const targets = tyDirs.length ? tyDirs : pyrightDirs;
      if (!targets.length) return {};
      const venvArgs = fs.existsSync(path.join(req.ownerDir, ".venv")) ? ["--python", ".venv"] : [];
      const r = await runToolStep(tyTool.exe, [...tyTool.prefix, "check", ...venvArgs, ...targets], req.ownerDir, env, req.memory.actionSignal);
      const missingTool = tyTool.viaUv && /No such file or directory|Failed to spawn|not found/i.test(r.out);
      if (missingTool) {
        return { failure: `[ty]\n${r.out || 'ty is not installed in uv environment (required when stages.types is "ty"). Install ty (`uv add --dev ty`).'}` };
      }
      return { ran: "ty", ...(r.ok ? {} : { failure: `[ty]\n${r.out}` }) };
    }

    if (typesMode === "basedpyright") {
      const bpTool = resolvePythonTool("basedpyright", req.ownerDir, req.root);
      if (!bpTool) {
        return {
          failure: '[basedpyright]\nbasedpyright is not installed (required when stages.types is "basedpyright"). Install basedpyright (`uv add --dev basedpyright`), or set `stages.types` to `"pyright"` or `"skip"`.',
        };
      }
      if (usesPyrightConfig) {
        const cfgErr = validatePyrightConfig(req.ownerDir, "basedpyright");
        if (cfgErr) return { ran: "basedpyright", failure: cfgErr };
      } else if (!pyrightDirs.length) {
        return {};
      }
      const args = usesPyrightConfig
        ? [...bpTool.prefix]
        : [...bpTool.prefix, "-p", writeStrictPyrightConfig(req.root, req.ownerDir, pyrightDirs)];
      const r = await runToolStep(bpTool.exe, args, req.ownerDir, env, req.memory.actionSignal);
      const missingTool = bpTool.viaUv && /No such file or directory|Failed to spawn|not found/i.test(r.out);
      if (missingTool) {
        return { failure: `[basedpyright]\n${r.out || 'basedpyright is not installed in uv environment.'}` };
      }
      return { ran: "basedpyright", ...(r.ok ? {} : { failure: `[basedpyright]\n${r.out}` }) };
    }

    if (typesMode === "mypy") {
      const mypyTool = resolvePythonTool("mypy", req.ownerDir, req.root);
      if (!mypyTool) {
        return {
          failure: '[mypy]\nmypy is not installed (required when stages.types is "mypy"). Install mypy (`uv add --dev mypy`), or set `stages.types` to `"pyright"` or `"skip"`.',
        };
      }
      const targets = pyrightDirs;
      if (!targets.length) return {};
      const r = await runToolStep(mypyTool.exe, [...mypyTool.prefix, "--strict", ...targets], req.ownerDir, env, req.memory.actionSignal);
      const missingTool = mypyTool.viaUv && /No such file or directory|Failed to spawn|not found/i.test(r.out);
      if (missingTool) {
        return { failure: `[mypy]\n${r.out || 'mypy is not installed in uv environment (required when stages.types is "mypy"). Install mypy (`uv add --dev mypy`).'}` };
      }
      return { ran: "mypy", ...(r.ok ? {} : { failure: `[mypy]\n${r.out}` }) };
    }

    const pyrightTool = resolvePythonTool("pyright", req.ownerDir, req.root);
    if (typesMode === "pyright" && !pyrightTool) {
      return {
        failure: '[pyright]\npyright is not installed (required when stages.types is "pyright"). Install pyright (`uv add --dev pyright` or `npm i -g pyright`), or set `stages.types` to `"skip"`.',
      };
    }
    if (!pyrightTool) return {};
    if (usesPyrightConfig) {
      const cfgErr = validatePyrightConfig(req.ownerDir, "pyright");
      if (cfgErr) return { ran: "pyright", failure: cfgErr };
    } else if (!pyrightDirs.length) {
      return {};
    }
    const pyrightArgs = usesPyrightConfig
      ? [...pyrightTool.prefix]
      : [...pyrightTool.prefix, "-p", writeStrictPyrightConfig(req.root, req.ownerDir, pyrightDirs)];
    const r = await runToolStep(pyrightTool.exe, pyrightArgs, req.ownerDir, env, req.memory.actionSignal);
    const missingTool = pyrightTool.viaUv && /No such file or directory|Failed to spawn|not found/i.test(r.out);
    if (missingTool) {
      if (typesMode === "pyright") {
        return {
          failure: `[pyright]\n${r.out || 'pyright is not installed in uv environment (required when stages.types is "pyright"). Install pyright (`uv add --dev pyright`) or set `stages.types` to `"skip"`.'}`,
        };
      }
      return {};
    }
    return { ran: "pyright", ...(r.ok ? {} : { failure: `[pyright]\n${r.out}` }) };
  };

  const ruffTool = (!skipLint || !skipFormat) && ruffDirs.length ? resolvePythonTool("ruff", req.ownerDir, req.root) : undefined;

  const runRuffLint = async (): Promise<{ ran?: string; failure?: string }> => {
    if (skipLint || !ruffDirs.length) return {};
    if (!ruffTool) {
      return {
        failure: '[ruff]\nruff is not installed (required when stages.lint is not "skip"). Install ruff (`uv add --dev ruff` or `pip install ruff`), or set `stages.lint` to `"skip"`.',
      };
    }
    const ruffArgs = userCodeDirs.length
      ? [
          ...ruffTool.prefix,
          "check",
          "--extend-select",
          RUFF_BASELINE_SELECT,
          "--extend-per-file-ignores",
          "tests/**:S101",
          "--extend-per-file-ignores",
          "tests/**:ARG",
          "--extend-per-file-ignores",
          "tests/**:S105",
          "--extend-per-file-ignores",
          "test/**:S101",
          "--extend-per-file-ignores",
          "test/**:ARG",
          "--extend-per-file-ignores",
          "test/**:S105",
          ...userCodeDirs,
        ]
      : [...ruffTool.prefix, "check", "--select", "E4,E7,E9,F", ...ruffDirs];
    const r = await runToolStep(ruffTool.exe, ruffArgs, req.ownerDir, env, req.memory.actionSignal);
    const missingTool = ruffTool.viaUv && /No such file or directory|Failed to spawn/i.test(r.out);
    if (missingTool) {
      return {
        failure: `[ruff]\n${r.out || 'ruff is not installed in uv environment. Install ruff (`uv add --dev ruff`) or set `stages.lint` to `"skip"`.'}`,
      };
    }
    return { ran: "ruff", ...(r.ok ? {} : { failure: `[ruff]\n${r.out}` }) };
  };

  const runRuffFormat = async (): Promise<{ ran?: string; failure?: string }> => {
    if (skipFormat || !userCodeDirs.length) return {};
    if (!ruffTool) {
      return {
        failure: '[ruff-format]\nruff is not installed (required when stages.format is not "skip"). Install ruff (`uv add --dev ruff` or `pip install ruff`), or set `stages.format` to `"skip"`.',
      };
    }
    const r = await runToolStep(ruffTool.exe, [...ruffTool.prefix, "format", "--check", ...userCodeDirs], req.ownerDir, env, req.memory.actionSignal);
    const missingTool = ruffTool.viaUv && /No such file or directory|Failed to spawn/i.test(r.out);
    if (missingTool) {
      return {
        failure: `[ruff-format]\n${r.out || 'ruff is not installed in uv environment. Install ruff (`uv add --dev ruff`) or set `stages.format` to `"skip"`.'}`,
      };
    }
    return { ran: "ruff-format", ...(r.ok ? {} : { failure: `[ruff-format]\n${r.out}` }) };
  };

  const runSemgrep = async (): Promise<{ ran?: string; failure?: string }> => {
    const semgrepBin = onPath("semgrep");
    const semgrepConfig = path.join(req.ownerDir, "gen", "_vibestack.semgrep.yml");
    if (!semgrepBin || !fp.extra?.semgrep || !fs.existsSync(semgrepConfig) || !semgrepDirs.length) return {};
    const r = await runToolStep(semgrepBin, ["--config", "gen/_vibestack.semgrep.yml", "--error", ...semgrepDirs], req.ownerDir, env, req.memory.actionSignal);
    return { ran: "semgrep", ...(r.ok ? {} : { failure: `[semgrep]\n${r.out}` }) };
  };

  const runUvLockCheck = async (): Promise<{ ran?: string; failure?: string }> => {
    if (!frozen || !fs.existsSync(path.join(req.ownerDir, "uv.lock"))) return {};
    const uvBin = onPath("uv");
    if (!uvBin) {
      return {
        ran: "uv-lock",
        failure: "[uv-lock]\nuv is not installed; cannot verify uv.lock in --frozen mode",
      };
    }
    const r = await runToolStep(uvBin, ["lock", "--check"], req.ownerDir, env, req.memory.actionSignal);
    return { ran: "uv-lock", ...(r.ok ? {} : { failure: `[uv-lock]\n${r.out}` }) };
  };

  const checks = await Promise.all([
    runPolicyCheck(),
    runTypeChecker(),
    runRuffLint(),
    runRuffFormat(),
    runSemgrep(),
    runUvLockCheck(),
  ]);

  const ran: string[] = [];
  const failures: string[] = [];
  for (const check of checks) {
    if (check.ran) ran.push(check.ran);
    if (check.failure) failures.push(check.failure);
  }

  const ok = failures.length === 0;
  const summary = ok
    ? `Python static checks passed (${ran.join(", ")})`
    : `Python static checks failed (${ran.join(", ")})`;
  const detail = failures.join("\n\n");
  if (ok && kept) {
    store(req.memory, kept, { ok, summary, detail } satisfies PythonStageCache);
  }
  return { ok, summary, detail, cacheable: ok };
}

async function runPythonTests(req: TestRequest): Promise<StageOutcome | undefined> {
  if (req.owner.stages.tests === "skip") return undefined;
  const allFiles = collectOwnerFiles(req.ownerDir);
  const testFiles = allFiles.filter((rel) => isPythonTestFile(rel));
  const genPropsPath = path.join(req.ownerDir, "gen", "test_properties.py");
  const hasGenProps = req.owner.faces.hypothesis !== false && fs.existsSync(genPropsPath);
  if (!testFiles.length && !hasGenProps) {
    return { ok: true, summary: "no Python test files found", cacheable: true };
  }
  const cmd = resolvePytestCommand(req.ownerDir, req.root);
  if (!cmd) {
    return { ok: false, summary: "pytest is not installed; cannot run Python test suite", cacheable: false };
  }
  const totalFiles = testFiles.length + (hasGenProps ? 1 : 0);
  const workers = Math.min(totalFiles, req.maxWorkers && req.maxWorkers > 0 ? req.maxWorkers : os.availableParallelism());
  const xdist = workers > 1 && hasPytestXdist(req.ownerDir, req.root);
  const { kept, cached } = await lookupPythonStageCache(
    req.root,
    "tests",
    req.dirPrefix,
    "py-tests-v4",
    req.ownerDir,
    req.mode,
    req.memory,
    req.fresh,
    {
      command: toolSignature(cmd),
      properties: String(hasGenProps),
      xdist: String(xdist),
    },
    {},
    allFiles,
  );
  if (cached) return cached;

  using bytecode = runtimePycache();
  const env = buildPythonEnv(
    req.ownerDir,
    { PYTHONPYCACHEPREFIX: bytecode.path, ...(req.mode === "nightly" ? { VIBESTACK_NIGHTLY: "1" } : {}) },
    req.root,
  );
  const testTargets: string[] = [];
  if (testFiles.length) {
    for (const dirName of ["tests", "test"]) {
      if (fs.existsSync(path.join(req.ownerDir, dirName))) testTargets.push(dirName);
    }
    for (const rel of testFiles) if (!/^tests?\//.test(rel)) testTargets.push(`./${rel}`);
  }
  if (hasGenProps) testTargets.push("gen/test_properties.py");
  const xdistArgs = xdist ? ["-n", String(workers), "--dist=loadfile"] : [];
  const args = [...cmd.prefix, "-q", "--no-header", ...xdistArgs, "--ignore=gen/test_replay.py", ...testTargets];
  const r = await runToolStep(cmd.exe, args, req.ownerDir, env, req.memory.actionSignal);
  const summary = r.ok ? `Python tests passed (${totalFiles} test target${totalFiles === 1 ? "" : "s"})` : "Python tests failed";
  if (r.ok && kept) {
    store(req.memory, kept, { ok: true, summary, detail: r.out } satisfies PythonStageCache);
  }
  return { ok: r.ok, summary, detail: r.out, cacheable: r.ok };
}

async function verifyPythonOwner(req: VerifyRequest): Promise<StageOutcome | undefined> {
  if (req.owner.stages.verify === "audit") return auditPythonOwner(req, true);
  if (req.owner.stages.verify !== "crosshair") return undefined;
  const verifyDirs = discoverPythonPackages(req.ownerDir);
  if (!verifyDirs.length) {
    return { ok: false, summary: "no Python sources for CrossHair verification", cacheable: false };
  }
  const crosshairTool = resolvePythonTool("crosshair", req.ownerDir, req.root);
  if (!crosshairTool) {
    return { ok: false, summary: "crosshair is not installed; install crosshair-tool to run verify", cacheable: false };
  }
  const { kept, cached } = await lookupPythonStageCache(
    req.root,
    "action",
    `py-verify:${req.dirPrefix}`,
    "py-verify-crosshair-v2",
    req.ownerDir,
    "normal",
    req.memory,
    false,
    { command: toolSignature(crosshairTool) },
    { verify: "crosshair" },
  );
  if (cached) return cached;

  using bytecode = runtimePycache();
  const r = await runToolStep(
    crosshairTool.exe,
    [...crosshairTool.prefix, "check", "--report_all", ...verifyDirs],
    req.ownerDir,
    buildPythonEnv(req.ownerDir, { PYTHONPYCACHEPREFIX: bytecode.path }, req.root),
    req.memory.actionSignal,
  );
  const reports = r.out.split(/\r?\n/).filter(Boolean);
  const confirmed = reports.filter((line) => /:\d+: info: Confirmed over all paths\.$/.test(line)).length;
  const ok = r.ok && confirmed > 0 && confirmed === reports.length;
  const summary = ok
    ? `CrossHair confirmed ${confirmed} contract condition${confirmed === 1 ? "" : "s"}`
    : !r.ok ? "CrossHair contract check failed"
      : "CrossHair requires checkable contracts and confirmation of every reported condition";
  if (ok && kept) {
    store(req.memory, kept, { ok: true, summary, detail: r.out } satisfies PythonStageCache);
  }
  return {
    ok,
    summary,
    detail: r.out,
    cacheable: ok,
  };
}

export const pythonTarget: TargetBackend = {
  id: "python",
  label: "Python",
  mode: "native-core",
  extensions: PY_EXTENSIONS,
  manifestFiles: PY_MANIFESTS,
  lockFiles: PY_LOCKFILES,
  ignoreDirs: PY_IGNORE_DIRS,
  emitOwner: emitPythonOwner,
  replay: replayPythonOwner,
  typecheck: typecheckPythonOwner,
  runTests: runPythonTests,
  verify: verifyPythonOwner,
  fingerprint: fingerprintPython,
  fastStamps: collectPythonStamps,
  inputFingerprint: computePythonFingerprint,
  isTestFile: isPythonTestFile,
};
