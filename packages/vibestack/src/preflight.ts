import fs from "node:fs";
import path from "node:path";
import { codeDirs, isExcludedSpecPath, isRecord, loadConfig, OWNER_MANIFEST_FILES, ownerConfigsFor, specOwnerPathsFrom, workspaceMemberDirs } from "./config.ts";

export const LAST_COMPATIBLE = "0.5.0";
const pin = "https://github.com/lalalune/vibestack/releases/download/v" + LAST_COMPATIBLE + "/vibestack-" + LAST_COMPATIBLE + ".tgz";
const retired = {
  rust: ["Rust generation, Cargo tests, Clippy and Kani", "Port the machine and driver to TypeScript and retain its boundary cases."],
  python: ["Python generation, type checks, pytest and contract proofs", "Port the driver and contracts to TypeScript and reconcile proof records."],
  solana: ["Solana program build, IDL parity and Trident", "Keep the pinned program workspace until a separate migration is reviewed."],
  tauri: ["Tauri desktop host build and device checks", "Keep the pinned host or migrate to the web app."],
  uniffi: ["UniFFI bindings and native bridge checks", "Use a standalone Swift, Kotlin or Capacitor owner after porting the bridge."],
  evm: ["Additional EVM analyzers and revm parity", "Retain Solidity and Foundry and replace each removed analyzer before migration."],
  config: ["Owner and stage selection", "Resolve ambiguous or invalid ownership and rerun preflight."],
} as const;
type Area = keyof typeof retired;

const removed: readonly [Area, RegExp][] = [
  ["solana", /\b(?:solana|anchor|trident|litesvm|cargo-build-sbf)\b/i],
  ["tauri", /\b(?:tauri|tauri-apps|src-tauri)\b/i],
  ["uniffi", /\buniffi\b/i],
  ["evm", /\b(?:halmos|kontrol|slither|aderyn|revm)\b/i],
  ["rust", /\b(?:rust|cargo|rustc|rustup|rustfmt|clippy|kani|verus|proptest|nextest|rustlings|sccache)\b/i],
  ["python", /\b(?:python(?:[23](?:\.\d+)?)?|uv|uvx|pip[3]?|pipx|pyright|basedpyright|ty|mypy|pytest|ruff|crosshair|hypothesis)\b/i],
];
const skip = new Set([".git", "node_modules", ".venv", ".cache", ".spec-cache", "target", "dist", ".turbo", ".studio", "build", "__pycache__"]);
const posix = (dir: string, file: string) => path.posix.join(dir, file);
type Issue = {
  path: string;
  area: Area;
  reason: string;
  lostCheck: string;
  affectedOutputs: string[];
  alternative: string;
  lastCompatible: string;
};
export interface MigrationReport {
  schema: 1;
  compatible: boolean;
  lastCompatible: string;
  installer: string;
  owners: { dir: string; lang: string; targets: string[]; stages: Record<string, string> }[];
  commands: string[];
  issues: Issue[];
}

export function preflight(directory: string): MigrationReport {
  const root = fs.realpathSync(directory);
  if (!fs.statSync(root).isDirectory()) throw new Error("preflight needs a project directory");
  const findings = new Map<string, Issue>();
  const commands = new Set<string>();
  const owners: MigrationReport["owners"] = [];
  const add = (file: string, area: Area, reason: string, dir = "") => {
    const [lostCheck, alternative] = retired[area];
    const affectedOutputs = [posix(dir, "gen"), posix(dir, "test"), ...(area === "python" ? [ledger] : [])];
    findings.set([file, area, reason].join("\0"), { path: file, area, reason, lostCheck, alternative, affectedOutputs, lastCompatible: LAST_COMPATIBLE });
  };
  let ledger = "spec/lock.json";
  const safe = (rel: string) => {
    const absolute = path.resolve(root, rel);
    if (absolute !== root && !absolute.startsWith(root + path.sep)) {
      add(rel, "config", "path leaves the project");
      return;
    }
    const st = fs.lstatSync(absolute, { throwIfNoEntry: false });
    if (!st) return;
    const real = fs.realpathSync(absolute);
    if (real !== absolute) {
      add(rel, "config", "linked owner or input cannot be verified in place");
      return;
    }
    return st;
  };
  const read = (file: string) => safe(file)?.isFile() ? fs.readFileSync(path.join(root, file), "utf8") : undefined;
  const json = (file: string): Record<string, unknown> => {
    const text = read(file);
    if (text === undefined) return {};
    try {
      const obj: unknown = JSON.parse(text);
      if (isRecord(obj)) return obj;
    } catch { add(file, "config", "malformed JSON"); return {}; }
    add(file, "config", "invalid JSON object");
    return {};
  };
  const scan = (file: string, text: string, reason: string, dir: string) => {
    for (const [area, re] of removed) if (re.test(text)) add(file, area, reason, dir);
  };
  const command = (file: string, text: string, dir: string) => {
    commands.add(file);
    scan(file, text, "command uses retired tooling", dir);
  };
  const inspect = (file: string, value: unknown, dir: string, field = "") => {
    if (field === "declared" && typeof value === "string") { safe(value); return; }
    if (Array.isArray(value)) {
      value.forEach((v, i) => inspect(file + "[" + i + "]", v, dir, field));
    } else if (isRecord(value)) {
      for (const [k, v] of Object.entries(value)) {
        if (k === "env" || k === "secrets") continue;
        const here = file + "." + k;
        if (field === "declared" && k === "dir" && typeof v === "string") safe(v);
        if (v === true && ["proptest", "uniffi", "hypothesis"].includes(k)) scan(here, k, "retired generated face", dir);
        inspect(here, v, dir, ["owners", "specOwners"].includes(field) ? "declared" : ["drivers", "studio", "commands"].includes(field) ? "command" : k);
      }
    } else if (typeof value === "string") {
      if (["lang", "targets", "types", "tests", "verify", "device", "mode", "preset", "presets", "modules", "template", "runtime"].includes(field))
        scan(file, value, "retired target or stage", dir);
      if (["command", "testCommand", "verifyCommand", "setup", "provision", "start"].includes(field)) command(file, value, dir);
    }
  };
  const files = (rel: string, visit: (file: string) => void) => {
    if (!safe(rel)?.isDirectory()) return;
    for (const ent of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      if (skip.has(ent.name)) continue;
      const file = posix(rel, ent.name);
      if (ent.isSymbolicLink()) { add(file, "config", "linked input inside an owned directory"); continue; }
      if (ent.isDirectory()) {
        if (OWNER_MANIFEST_FILES.some((name) => fs.existsSync(path.join(root, file, name)))) continue;
        files(file, visit);
      } else if (ent.isFile()) visit(file);
    }
  };
  const inspected = new Set<string>();
  const inspectDir = (dir: string, owned: boolean) => {
    if (inspected.has(dir) || !safe(dir)?.isDirectory()) return;
    inspected.add(dir);
    const pkgFile = posix(dir, "package.json"), cfgFile = posix(dir, "vibestack.json");
    const pkg = json(pkgFile);
    inspect(pkgFile + "#vibestack", pkg.vibestack, dir);
    inspect(pkgFile + "#specOwners", pkg.specOwners, dir, "specOwners");
    inspect(cfgFile, json(cfgFile), dir);
    if (isRecord(pkg.scripts)) {
      for (const [name, text] of Object.entries(pkg.scripts)) if (typeof text === "string") command(pkgFile + "#scripts." + name, text, dir);
    }
    for (const group of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
      const deps = pkg[group];
      if (isRecord(deps)) for (const dep of Object.keys(deps)) {
        if (/^@(?:solana|tauri-apps|coral-xyz)\//.test(dep) || /^(?:litesvm|uniffi)$/.test(dep))
          scan(pkgFile + "#" + group + "." + dep, dep === "@coral-xyz/anchor" ? "anchor" : dep, "retired package dependency", dir);
      }
    }
    if (!owned && !pkg.vibestack && !safe(cfgFile) && !safe(posix(dir, "gen")) && !safe(posix(dir, "src-tauri"))) return;
    for (const [name, area] of [
      ["Cargo.toml", "rust"], ["pyproject.toml", "python"], ["Anchor.toml", "solana"], ["src-tauri", "tauri"],
      ["tauri.conf.json", "tauri"], ["uniffi.toml", "uniffi"], ["Trident.toml", "solana"],
    ] as const) {
      const file = posix(dir, name);
      if (safe(file)) add(file, area, "legacy owner or device manifest", dir);
    }
    files(posix(dir, "src"), (file) => {
      if (file.endsWith(".py") && /#@/.test(read(file) ?? "")) add(file, "python", "source proof contract", dir);
      if (file.endsWith(".udl")) add(file, "uniffi", "native binding definition", dir);
    });
    files(posix(dir, "gen"), (file) => {
      if (/\.(?:py|pyi|rs)$/.test(file)) add(file, file.endsWith(".rs") ? "rust" : "python", "generated output at risk of cleanup", dir);
    });
    for (const sub of ["test/drivers", "tests/drivers"]) files(posix(dir, sub), (file) => {
      if (/\.(?:py|rs)$/.test(file)) add(file, file.endsWith(".rs") ? "rust" : "python", "legacy conformance driver", dir);
    });
  };
  try {
    let dirs = [""];
    inspectDir("", true);
    try {
      if ([...findings.values()].some((issue) => issue.area === "config")) throw new Error("unsafe inputs");
      const cfg = loadConfig(root);
      ledger = posix(cfg.spec.dir, "lock.json");
      dirs = codeDirs(root).map((d) => d.replace(/\/$/, ""));
      for (const owner of ownerConfigsFor(root, dirs).values()) {
        const { dir, lang, targets, stages } = owner;
        owners.push({ dir, lang, targets, stages: { ...stages } });
        inspect((dir || ".") + "#resolved", { lang, targets, stages }, dir);
      }
      if (safe(cfg.spec.dir)?.isDirectory()) for (const name of fs.readdirSync(path.join(root, cfg.spec.dir))) {
        if (isExcludedSpecPath(name, cfg.spec) || Object.hasOwn(cfg.spec.owners, name)) continue;
        const possible = specOwnerPathsFrom(cfg.spec.owners, name).filter((d) =>
          !fs.existsSync(path.join(root, d, cfg.spec.dir)) && OWNER_MANIFEST_FILES.some((file) => fs.existsSync(path.join(root, d, file))));
        if (possible.length > 1) add(posix(cfg.spec.dir, name), "config", "ambiguous owners " + possible.join(", "));
      }
    } catch { add("vibestack.json / package.json", "config", "invalid project configuration or owner mapping"); }
    for (const dir of dirs) inspectDir(dir, true);
    for (const dir of workspaceMemberDirs(root)) inspectDir(dir, false);
    for (const base of ["apps", "packages"]) {
      if (!safe(base)?.isDirectory()) continue;
      for (const entry of fs.readdirSync(path.join(root, base), { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const dir = posix(base, entry.name);
        if (safe(posix(dir, "vibestack.json")) || safe(posix(dir, "gen")) || safe(posix(dir, "src-tauri"))) inspectDir(dir, true);
      }
    }
    const lock = json(ledger);
    for (const group of ["contracts", "unproved"]) {
      const entries = lock[group];
      if (isRecord(entries)) for (const key of Object.keys(entries)) if (/\.py(?:$|[:# ])/.test(key))
        add(ledger + "#" + group + "." + key, "python", "previously reviewed Python proof");
    }
    for (const dir of [".github/workflows", ".github/actions"]) files(dir, (file) => {
      if (/\.ya?ml$/.test(file)) scan(file, (read(file) ?? "").replace(/^\s*#.*$/gm, ""), "CI uses a retired tool", "");
    });
    for (const [name, area] of [["rust-game", "rust"], ["python-llm", "python"]] as const) {
      if (safe("examples/" + name + "/vibestack.json")) add("examples/" + name, area, "retired example copy");
    }
  } catch { add(".", "config", "incomplete inspection, check read access and linked paths"); }
  const issues = [...findings.values()].sort((a, b) => a.path.localeCompare(b.path) || a.area.localeCompare(b.area));
  return { schema: 1, compatible: !issues.length, lastCompatible: LAST_COMPATIBLE, installer: pin, owners, commands: [...commands].sort(), issues };
}

export function describeMigration(report: MigrationReport): string {
  if (report.compatible) return "Preflight passed for " + report.owners.length + " owners. No files changed.";
  return [
    "Migration required before upgrading. Preserve the current checkout and lockfiles. Pin " + report.installer,
    ...report.issues.map((issue) => issue.path + " — " + issue.reason + ". The upgrade would remove " + issue.lostCheck + ". " + issue.alternative),
  ].join("\n");
}

export function requireSupportedProject(root: string): MigrationReport {
  const report = preflight(root);
  if (!report.compatible) throw new Error(describeMigration(report));
  return report;
}

export function runPreflight(args: string[], cwd = process.cwd()): number {
  const dirs = args.filter((arg) => arg !== "--json");
  if (dirs.length > 1 || dirs.some((arg) => arg.startsWith("-"))) throw new Error("usage: vibestack preflight [<dir>] [--json]");
  const report = preflight(path.resolve(cwd, dirs[0] ?? "."));
  console.log(args.includes("--json") ? JSON.stringify(report) : describeMigration(report));
  return report.compatible ? 0 : 1;
}

if (import.meta.main) process.exitCode = runPreflight(process.argv.slice(2));
