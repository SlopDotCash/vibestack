import fs from "node:fs";
import path from "node:path";
import { codeDirs, isExcludedSpecPath, isRecord, loadConfig, normalizeDriverCwd, OWNER_MANIFEST_FILES, ownerConfigsFor, specOwnerPathsFrom, workspaceGlobs, workspaceMemberDirs } from "./config.ts";

export const LAST_COMPATIBLE = "0.5.0";
const pin = "https://github.com/SlopDotCash/vibestack/releases/download/v" + LAST_COMPATIBLE + "/vibestack-" + LAST_COMPATIBLE + ".tgz";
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
const skip = /^(?:node_modules|dist|build|out|coverage|storybook-static|__traces__|__screenshots__|target|__pycache__|cache|broadcast|\..*)$/;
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

interface PreflightOptions {
  operation?: "init";
  lang?: string;
  packageTarget?: string;
  remote?: unknown;
  argv?: readonly string[];
  emulators?: readonly { file: string; argv: readonly string[] }[];
}

function commandInspector(
  root: string,
  safe: (rel: string) => fs.Stats | undefined,
  read: (file: string) => string | undefined,
  scan: (file: string, text: string, reason: string, dir: string) => void,
  add: (file: string, area: Area, reason: string, dir: string) => void,
  select: (from: string, to: string) => string | undefined,
) {
  const commands = new Set<string>();
  const inspectedScripts = new Set<string>();
  const command = (file: string, text: string | readonly string[], dir: string, workingDirectory = "") => {
    commands.add(file);
    const initial = posix(dir, workingDirectory);
    const inspectScript = (source: string, body: string, base: string) => {
      for (const match of body.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:spawn|execFile|exec|execa|execaCommand)(?:Sync)?\s*\(\s*(['"`])([^'"`\n]+)\1/g)) {
        if (match[2]) shell(source, match[2], base);
      }
    };
    const inspectCommand = (source: string, args: readonly string[], cwd = initial): void => {
      let index = 0;
      let base = cwd;
      let runner = false;
      let manager = false;
      while (index < args.length) {
        const current = args[index];
        if (/^(?:npx|pnpx|bunx|dlx)$/.test(current) || manager && current === "exec") runner = true;
        if (/^(?:npm|pnpm|pnpx|npx)$/.test(current)) manager = true;
        const flag = /^(?:-C|--dir|--prefix|--cwd)(?:=(.+))?$/.exec(current);
        if (flag) {
          const next = flag[1] ?? args[++index];
          if (next && !next.includes("$")) base = select(base, next) ?? base;
        } else if (current === "--filter" || current === "-F") {
          index++;
        } else if (!/^(?:\w+=|(?:env|cross-env|exec|command|sudo|then|if|do|vsr|npx|pnpx|pnpm|npm|bunx|dlx)$|-)/.test(current)
          && !(manager && /^(?:run|run-script)$/.test(current))) break;
        index++;
      }
      if (index >= args.length) return;
      const bin = path.posix.basename(args[index]).replace(/\.exe$/i, "");
      if (runner) {
        const spec = /^(@(?:tauri-apps|solana)\/[\w.-]+|@coral-xyz\/anchor)(?:@[^\s/]+)?$|^([\w-]+)@[^\s/]+$/.exec(args[index]);
        if (spec) scan(source, spec[1] ?? spec[2], "command uses retired tooling", dir);
      }
      if (/^[\w-]+(?:\.\d+)*$/.test(bin)) scan(source, bin, "command uses retired tooling", dir);
      if (/^(?:vibestack|create-vibestack)(?:@.+)?$/.test(bin)) {
        for (const [, value] of args.slice(index + 1).join(" ").matchAll(/--(?:lang|target|with|example|verify)(?:=| )(\S+)/g))
          if (value) scan(source, value, "command selects retired target", dir);
        for (const arg of args.slice(index + 1)) if (arg === "--uniffi" || arg === "--tauri") scan(source, arg, "command selects retired device", dir);
      }
      const shellBin = /^(?:sh|bash|zsh)$/.test(bin);
      const nodeBin = /^(?:node|tsx|ts-node|bun|deno)$/.test(bin);
      if (shellBin || nodeBin) {
        index++;
        while (args[index]?.startsWith("-")) {
          const flag = args[index++];
          if (flag === "--") break;
          if (shellBin && /^-[a-zA-Z]*c[a-zA-Z]*$/.test(flag)) return shell(source, args[index] ?? "", base);
          if (nodeBin && (flag === "-e" || flag === "--eval")) return inspectScript(source, args[index] ?? "", base);
          if (nodeBin && flag.startsWith("--eval=")) return inspectScript(source, flag.slice(7).replace(/^([\x27"])(.*)\1$/, "$2"), base);
          if (/^(?:--import|--require|-r|--loader|--input-type)$/.test(flag) || shellBin && /^-[a-zA-Z]*[oO]$/.test(flag)) index++;
        }
      }
      const script = args[index];
      if (!script || !/\.(?:[cm]?[jt]s|sh|bash|py|rs)$/.test(script)) return;
      if (script.endsWith(".py") || script.endsWith(".rs")) {
        add(source, script.endsWith(".py") ? "python" : "rust", "command invokes retired source", dir);
        return;
      }
      if (workingDirectory.includes("$") || path.isAbsolute(workingDirectory) || workingDirectory.split("/").includes("..")) return;
      const rel = posix(base, script);
      if (nodeBin && /^spec\.(?:js|ts)$/.test(path.basename(rel))) {
        const entry = path.resolve(root, rel);
        if (fs.existsSync(entry) && fs.realpathSync(entry) === path.join(import.meta.dirname, path.basename(rel)))
          return inspectCommand(source, ["vibestack", ...args.slice(index + 1)], base);
      }
      const key = JSON.stringify([base, rel]);
      if (path.isAbsolute(script) || rel.split("/").includes("node_modules") || script.split("/").includes("..") || inspectedScripts.has(key)) return;
      inspectedScripts.add(key);
      const body = read(rel);
      if (body !== undefined) {
        if (/\.(?:sh|bash)$/.test(script)) shell(rel, body, base);
        else inspectScript(rel, body, base);
      }
    };
    const shell = (source: string, script: string, base = initial): void => {
      let args: string[] = [];
      for (const [token] of script.matchAll(/#[^\n]*|\$\(|[;&|(){}\n`]|(?:[^\s;&|(){}"'`\\]|\\.|\$\{[^}]*\}|"(?:\\.|[^"\\])*"|'[^']*')+/g)) {
        if (/^(?:\$\(|[;&|(){}\n`])/.test(token)) {
          inspectCommand(source, args, base);
          args = [];
        } else if (!token.startsWith("#")) args.push(token.replace(/^(['"])(.*)\1$/, "$2"));
      }
      inspectCommand(source, args, base);
    };
    if (typeof text === "string") shell(file, text);
    else inspectCommand(file, text);
  };
  const workflow = (file: string, text: string, dir: string) => {
    type Scope = { key: string; indent: number; cwd?: string };
    const stack: Scope[] = [{ key: "", indent: -1 }];
    const runs: { script: string; scopes: Scope[] }[] = [];
    const scalar = (raw: string, shell = false) => {
      const value = /^("(?:\\.|[^"\\])*"|'(?:''|[^'])*')(?:\s+#.*)?$/.exec(raw.trim())?.[1];
      if (!value) return shell ? raw.trim() : raw.replace(/\s+#.*$/, "").trim();
      if (value[0] === "'") return value.slice(1, -1).replace(/''/g, "'");
      try { return JSON.parse(value) as string; } catch { return value.slice(1, -1); }
    };
    const field = (key: string, value: string) => {
      const scope = stack.at(-1)!;
      const parent = stack.at(-2)?.key;
      const step = (scope.key === "-" && parent === "steps") || (flow > 0 && scope.key === "steps");
      if (key === "working-directory") {
        if (step) scope.cwd = value;
        else if (scope.key === "run" && parent === "defaults") stack.at(-3)!.cwd = value;
      } else if (key === "uses" && (step || parent === "jobs")) scan(file, value, "CI uses a retired tool", dir);
      else if (key === "run" && step) runs.push({ script: value, scopes: [...stack] });
    };
    const lines = text.split("\n");
    let flow = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*(?:#|$)/.test(line)) continue;
      const indent = line.search(/\S/);
      const item = line[indent] === "-";
      if (!flow) {
        while (stack.at(-1)!.indent >= indent && !(item && stack.at(-1)!.key === "steps" && stack.at(-1)!.indent === indent)) stack.pop();
        if (item && !/^\s*-\s*\{/.test(line)) stack.push({ key: "-", indent });
      }
      let entry = line.trimStart().replace(/^-\s+/, "");
      const match = /^("[^"]+"|'[^']+'|[\w.-]+)\s*:\s*(.*)/.exec(entry);
      const value = match?.[2] ?? entry;
      if (flow || value.startsWith("{") || value.startsWith("[")) {
        while (i + 1 < lines.length && /:\s*$/.test(entry)) entry += " " + lines[++i].trim();
        for (const [, name, raw] of entry.matchAll(/#.*|(?:("[^"]+"|'[^']+'|[\w.-]+)\s*:\s*)?([{}[\]]|"(?:\\.|[^"\\])*"|'(?:''|[^'])*'|[^,{}[\]\s][^,{}[\]]*)/g)) {
          if (!raw) continue;
          if (raw === "{" || raw === "[") {
            stack.push({ key: name ? scalar(name) : "-", indent });
            flow++;
          } else if (raw === "}" || raw === "]") {
            if (flow) { stack.pop(); flow--; }
          } else if (name) field(scalar(name), scalar(raw));
        }
        continue;
      }
      if (!match) continue;
      const key = scalar(match[1]);
      const column = line.indexOf(match[1]);
      const raw = match[2].trim();
      if (!raw || raw.startsWith("#")) stack.push({ key, indent: column });
      else if (/^[|>]/.test(raw)) {
        const body: string[] = [];
        while (i + 1 < lines.length && (!lines[i + 1].trim() || lines[i + 1].search(/\S/) > column))
          body.push(lines[++i].trim());
        field(key, body.join(raw.startsWith(">") ? " " : "\n"));
      } else field(key, scalar(raw, key === "run"));
    }
    for (const { script, scopes } of runs) command(file, script, dir, scopes.findLast((s) => s.cwd !== undefined)?.cwd);
  };
  const commandDir = (file: string, value: unknown, dir: string) => {
    let relative: string;
    try { relative = normalizeDriverCwd(value, "dir", file); }
    catch { add(file, "config", "invalid command directory", dir); return; }
    safe(posix(dir, relative));
    return relative;
  };
  const inspect = (file: string, value: unknown, dir: string, field = "") => {
    if (field === "declared" && typeof value === "string") { commandDir(file, value, dir); return; }
    if (Array.isArray(value)) {
      value.forEach((v, i) => inspect(file + "[" + i + "]", v, dir, field));
    } else if (isRecord(value)) {
      const subdir = field === "declared" ? commandDir(file + ".dir", value.dir, dir) : "";
      if (subdir === undefined) return;
      const owner = subdir ? posix(dir, subdir) : dir;
      const declarations = field === "owners" || field === "specOwners";
      for (const [k, v] of Object.entries(value)) {
        if (!declarations && field !== "drivers" && (k === "env" || k === "secrets")) continue;
        const here = file + "." + k;
        if (field === "drivers" && isRecord(v)) {
          const cwd = v.cwd === undefined ? "" : commandDir(here + ".cwd", v.cwd, owner);
          if (cwd !== undefined && typeof v.command === "string") command(here + ".command", v.command, owner, cwd);
          continue;
        }
        if (v === true && ["proptest", "uniffi", "hypothesis"].includes(k)) scan(here, k, "retired generated face", owner);
        inspect(here, v, owner, declarations ? "declared" : ["drivers", "studio", "commands"].includes(field) ? "command" : k);
      }
    } else if (typeof value === "string") {
      if ((field === "verify" && value === "audit") || (field === "audit" && value === "auto")) {
        add(file, "evm", "audit requires retired analyzers", dir);
      }
      if (["lang", "targets", "types", "tests", "verify", "device", "mode", "preset", "presets", "modules", "template", "runtime"].includes(field))
        scan(file, value, "retired target or stage", dir);
      if (["command", "testCommand", "verifyCommand", "setup", "provision", "start"].includes(field)) command(file, value, dir);
    }
  };
  return { commands, command, workflow, inspect };
}

function hasPythonContract(text: string): boolean {
  if (!text.includes("#@") && !text.includes("# @")) return false;
  for (const [token] of text.matchAll(/"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*/g))
    if (/^#(?:@| @[ \t]*(?:requires|ensures)\b)/.test(token)) return true;
  return false;
}

function readObject(file: string, text: string | undefined, add: (file: string, area: Area, reason: string) => void): Record<string, unknown> {
  if (text === undefined) return {};
  try {
    const obj: unknown = JSON.parse(text);
    if (isRecord(obj)) return obj;
  } catch { add(file, "config", "malformed JSON"); return {}; }
  add(file, "config", "invalid JSON object");
  return {};
}

function inspectedPath(root: string, rel: string, add: (file: string, area: Area, reason: string) => void) {
  const absolute = path.resolve(root, rel);
  if (absolute !== root && !absolute.startsWith(root + path.sep)) {
    add(rel, "config", "path leaves the project");
    return;
  }
  let current = root;
  for (const part of path.relative(root, absolute).split(path.sep)) {
    current = path.join(current, part);
    const st = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!st) return;
    if (st.isSymbolicLink()) {
      add(path.relative(root, current), "config", "linked owner or input cannot be verified in place");
      return;
    }
    if (current === absolute) return st;
  }
  return undefined;
}

function projectFiles(root: string, safe: (rel: string) => fs.Stats | undefined, add: (file: string, area: Area, reason: string) => void) {
  const files = (rel: string, visit: (file: string) => void, scope?: "source" | "generated") => {
    if (!safe(rel)?.isDirectory()) return;
    for (const ent of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      if (scope !== "generated" && skip.test(ent.name)) continue;
      const file = posix(rel, ent.name);
      if (ent.isSymbolicLink()) {
        if (scope === "source" && /\.(?:[cm]?tsx?|vibe)$/.test(ent.name)) {
          const link = path.join(root, file);
          const target = fs.readlinkSync(link);
          if (target === path.basename(target) && safe(posix(rel, target))?.isFile()) continue;
        }
        add(file, "config", "linked input inside an owned directory");
        continue;
      }
      if (ent.isDirectory()) {
        if (scope !== "generated" && OWNER_MANIFEST_FILES.some((name) => fs.existsSync(path.join(root, file, name)))) continue;
        files(file, visit, scope);
      } else if (ent.isFile()) visit(file);
    }
  };
  return files;
}

export function preflight(directory: string, options: PreflightOptions = {}): MigrationReport {
  const root = fs.realpathSync(directory);
  if (!fs.statSync(root).isDirectory()) throw new Error("preflight needs a project directory");
  const findings = new Map<string, Issue>();
  const owners: MigrationReport["owners"] = [];
  const add = (file: string, area: Area, reason: string, dir = "") => {
    const [lostCheck, alternative] = retired[area];
    const affectedOutputs = [posix(dir, "gen"), posix(dir, "test"), ...(area === "python" ? [ledger] : [])];
    for (const output of ["src/gen", "test/gen"]) {
      const folder = posix(dir, output);
      if (file.startsWith(folder + "/")) affectedOutputs.push(folder);
    }
    findings.set([file, area, reason].join("\0"), { path: file, area, reason, lostCheck, alternative, affectedOutputs, lastCompatible: LAST_COMPATIBLE });
  };
  let ledger = "spec/lock.json";
  const safe = (rel: string) => inspectedPath(root, rel, add);
  const read = (file: string) => safe(file)?.isFile() ? fs.readFileSync(path.join(root, file), "utf8") : undefined;
  const json = (file: string) => readObject(file, read(file), add);
  const scan = (file: string, text: string, reason: string, dir: string) => {
    for (const [area, re] of removed) if (re.test(text)) add(file, area, reason, dir);
  };
  const { commands, command, workflow, inspect } = commandInspector(root, safe, read, scan, add, (from, to) => {
    const dir = path.relative(root, path.resolve(root, from, to)).split(path.sep).join("/");
    if (!safe(dir)?.isDirectory()) return;
    inspectDir(dir, true);
    return dir;
  });
  const files = projectFiles(root, safe, add);
  const inspectGenerated = (dir: string, output: string) => files(posix(dir, output), (file) => {
    if (file.startsWith(posix(dir, output + "/proof/")) && file.endsWith(".py.dfy")) add(file, "python", "generated proof at risk of cleanup", dir);
    if (/\.(?:py|pyi|rs)$/.test(file)) add(file, file.endsWith(".rs") ? "rust" : "python", "generated output at risk of cleanup", dir);
    if (path.basename(file) === "Cargo.toml") add(file, "rust", "generated crate at risk of cleanup", dir);
    if (path.basename(file) === "pyproject.toml") add(file, "python", "generated package at risk of cleanup", dir);
  }, "generated");
  const inspected = new Set<string>();
  const inspectDir = (dir: string, owned: boolean) => {
    if (inspected.has(dir) || !safe(dir)?.isDirectory()) return;
    inspected.add(dir);
    const pkgFile = posix(dir, "package.json"), cfgFile = posix(dir, "vibestack.json");
    const pkg = json(pkgFile);
    if (!safe(cfgFile)) inspect(pkgFile + "#vibestack", pkg.vibestack, dir);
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
    const devices = ["src-tauri", "tauri.conf.json", "uniffi.toml"];
    for (const name of devices) {
      const file = posix(dir, name);
      if (safe(file)) add(file, name === "uniffi.toml" ? "uniffi" : "tauri", "legacy device manifest", dir);
    }
    const crates = posix(dir, "crates");
    if (safe(crates)?.isDirectory()) for (const entry of fs.readdirSync(path.join(root, crates), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const crate = posix(crates, entry.name);
      const manifest = posix(crate, "uniffi.toml");
      if (safe(manifest)) add(manifest, "uniffi", "legacy device manifest", dir);
      files(posix(crate, "src"), (file) => {
        if (file.endsWith(".udl")) add(file, "uniffi", "native binding definition", dir);
      });
    }
    const hasProject = !!pkg.vibestack || !!pkg.specOwners || !!safe(cfgFile) || !!safe(posix(dir, "spec"));
    if (!owned && !hasProject && !safe(posix(dir, "gen"))) return;
    if (!options.emulators) {
      const file = posix(dir, "emulators/manifest.json");
      const entries = json(file).entries;
      if (Array.isArray(entries)) entries.forEach((entry, i) => {
        if (isRecord(entry) && typeof entry.startCommand === "string") command(file + ".entries[" + i + "].startCommand", entry.startCommand, dir);
      });
    }
    for (const sub of [".github/workflows", ".github/actions"]) files(posix(dir, sub), (file) => {
      if (/\.ya?ml$/.test(file)) workflow(file, read(file) ?? "", dir);
    });
    for (const [name, area] of [
      ["Cargo.toml", "rust"], ["pyproject.toml", "python"], ["Anchor.toml", "solana"], ["Trident.toml", "solana"],
    ] as const) {
      const file = posix(dir, name);
      if (safe(file)) add(file, area, "legacy owner or device manifest", dir);
    }
    files(posix(dir, "src"), (file) => {
      if (file.endsWith(".py") && hasPythonContract(read(file) ?? "")) add(file, "python", "source proof contract", dir);
      if (file.endsWith(".udl")) add(file, "uniffi", "native binding definition", dir);
    }, "source");
    inspectGenerated(dir, "gen");
    for (const sub of ["test/drivers", "tests/drivers"]) files(posix(dir, sub), (file) => {
      if (/\.(?:py|rs)$/.test(file)) add(file, file.endsWith(".rs") ? "rust" : "python", "legacy conformance driver", dir);
    });
  };
  const inspectLedger = (file: string) => {
    ledger = file;
    if (!safe(ledger)) return;
    const lock = json(ledger);
    if (lock.version !== 1 || !isRecord(lock.specs) || !isRecord(lock.contracts) || !isRecord(lock.unproved))
      add(ledger, "config", "unsupported version or invalid review records");
    for (const group of ["contracts", "unproved"]) {
      const entries = lock[group];
      if (isRecord(entries)) for (const key of Object.keys(entries)) if (/\.py(?:$|[:# ])/.test(key))
        add(ledger + "#" + group + "." + key, "python", "previously reviewed Python proof");
    }
  };
  const resolveTree = (base: string) => {
    try {
      const project = path.join(root, base);
      const cfg = loadConfig(project);
      const spec = posix(base, cfg.spec.dir);
      safe(posix(base, cfg.cacheDir + "/oracle"));
      inspectLedger(posix(spec, "lock.json"));
      if (safe(spec)?.isDirectory()) for (const name of fs.readdirSync(path.join(root, spec))) {
        if (isExcludedSpecPath(name, cfg.spec) || Object.hasOwn(cfg.spec.owners, name)) continue;
        const possible = specOwnerPathsFrom(cfg.spec.owners, name).map((d) => posix(base, d)).filter((d) =>
          safe(d)?.isDirectory() && !safe(posix(d, cfg.spec.dir)) && OWNER_MANIFEST_FILES.some((file) => safe(posix(d, file))));
        if (possible.length > 1) add(posix(spec, name), "config", "ambiguous owners " + possible.join(", "));
      }
      if ([...findings.values()].some((issue) => issue.area === "config")) return;
      const dirs = new Set([...codeDirs(project).map((d) => d.replace(/\/$/, "")), ...Object.values(cfg.spec.owners)]);
      for (const owner of ownerConfigsFor(project, [...dirs]).values()) {
        const { lang, targets, stages } = owner;
        const dir = owner.dir ? posix(base, owner.dir) : base;
        const key = (dir || ".") + "#resolved";
        owners.push({ dir, lang, targets, stages: { ...stages } });
        inspect(key, { lang, targets, stages }, dir);
        if (targets.includes("solidity")) {
          inspectGenerated(dir, "src/gen");
          inspectGenerated(dir, "test/gen");
        }
        inspectDir(dir, true);
      }
    } catch (error) {
      const match = error instanceof Error && /^(vibestack\.json|package\.json#vibestack): ([\w.]+ must be (?:true or false|an object|a non-empty string|a non-empty relative path))$/.exec(error.message);
      if (match) add(posix(base, match[1]), "config", match[2]);
      else add(posix(base, "vibestack.json / package.json"), "config", "invalid project configuration or owner mapping");
    }
  };
  try {
    for (const { file, argv } of options.emulators ?? []) command(file, argv, "");
    if (options.lang) scan("init --lang", options.lang, "requested retired target", "");
    if (options.packageTarget) scan("package --target", options.packageTarget, "requested retired target", "");
    if (options.remote) inspect("vibestack-remote.json.project", options.remote, "");
    if (options.argv) command("vibestack-remote invocation", options.argv, "");
    for (const file of ["pnpm-workspace.yaml", "pnpm-lock.yaml", ".studio"]) safe(file);
    const skills = ".agents/skills";
    if (options.operation !== "init" && safe(".agents")?.isDirectory()) {
      const visited = new Set<string>();
      const checkSkills = (dir: string) => {
        const st = fs.lstatSync(path.join(root, dir), { throwIfNoEntry: false });
        if (st?.isSymbolicLink()) {
          const link = path.join(root, dir);
          try {
            const resolved = fs.realpathSync(link);
            if (!resolved.startsWith(root + path.sep)) add(dir, "config", "managed skills link leaves the project");
            else checkSkills(path.relative(root, resolved));
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ELOOP" || fs.readlinkSync(link) !== "../../.claude/skills/" + path.basename(dir)
              || fs.readlinkSync(path.join(root, ".claude/skills")) !== "../.agents/skills") throw error;
          }
        } else if (st?.isDirectory()) {
          if (visited.has(dir)) return;
          visited.add(dir);
          for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true }))
            if (entry.isDirectory() || entry.isSymbolicLink()) checkSkills(posix(dir, entry.name));
        }
      };
      checkSkills(skills);
      const managed = json(".agents/.vibestack-manifest.json");
      if (isRecord(managed.files)) for (const rel of Object.keys(managed.files)) safe(rel);
    } else if (fs.lstatSync(path.join(root, ".agents"), { throwIfNoEntry: false })?.isDirectory()) {
      safe(".agents/.vibestack-manifest.json");
    }
    inspectDir("", true);
    if (![...findings.values()].some((issue) => issue.area === "config")) resolveTree("");
    const workspaces = new Set([""]);
    const members = new Set<string>();
    for (const base of workspaces) {
      const project = path.join(root, base);
      if (["pnpm-workspace.yaml", "package.json"].some((name) =>
        fs.lstatSync(path.join(project, name), { throwIfNoEntry: false })?.isSymbolicLink())) continue;
      const { include } = workspaceGlobs(project);
      if (include.some((pattern) => path.isAbsolute(pattern) || /(?:^|[/{,])\.\.(?:$|[/},])/.test(pattern))) {
        const source = safe(posix(base, "pnpm-workspace.yaml")) ? "pnpm-workspace.yaml" : "package.json#workspaces";
        add(posix(base, source), "config", "workspace patterns must stay within the project", base);
        continue;
      }
      if (!include.length && base) continue;
      const patterns = include.length ? include : ["apps", "packages"];
      for (const pattern of patterns) {
        const parts = pattern.split("/");
        const wildcard = parts.findIndex((part) => /[?*[{(]/.test(part));
        if (wildcard !== 0) safe(posix(base, parts.slice(0, wildcard < 0 ? parts.length : wildcard).join("/")));
      }
      if ([...findings.values()].some((issue) => issue.area === "config")) continue;
      for (const member of workspaceMemberDirs(project)) {
        const dir = posix(base, member);
        if (members.has(dir)) continue;
        members.add(dir);
        inspectDir(dir, false);
        if (!safe(dir)?.isDirectory() || !safe(posix(dir, "package.json"))?.isFile()) continue;
        const pkg = json(posix(dir, "package.json"));
        if (safe(posix(dir, "spec")) || safe(posix(dir, "vibestack.json")) || pkg.vibestack || pkg.specOwners) resolveTree(dir);
        if (safe(posix(dir, "pnpm-workspace.yaml")) || pkg.workspaces) workspaces.add(dir);
      }
    }
    for (const base of ["apps", "packages"]) {
      if (!safe(base)?.isDirectory()) continue;
      for (const entry of fs.readdirSync(path.join(root, base), { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const dir = posix(base, entry.name);
        if (["vibestack.json", "gen", "src-tauri", "tauri.conf.json", "uniffi.toml", "crates"].some((input) => safe(posix(dir, input)))) inspectDir(dir, false);
      }
    }
    for (const [name, area] of [["rust-game", "rust"], ["python-llm", "python"]] as const) {
      if (safe("examples/" + name + "/vibestack.json")) add("examples/" + name, area, "retired example copy");
    }
  } catch { add(".", "config", "incomplete inspection, check read access and linked paths"); }
  const issues = [...findings.values()].sort((a, b) => a.path.localeCompare(b.path) || a.area.localeCompare(b.area));
  return { schema: 1, compatible: !issues.length, lastCompatible: LAST_COMPATIBLE, installer: pin, owners, commands: [...commands].sort(), issues };
}

export function describeMigration(report: MigrationReport): string {
  if (report.compatible) return "Preflight passed for " + report.owners.length + " owners. No files changed.";
  const config = report.issues.filter((issue) => issue.area === "config");
  return [
    ...config.map((issue) => issue.path + ": " + issue.reason),
    "Migration required before upgrading. Preserve the current checkout and lockfiles. Pin " + report.installer,
    ...(config.length ? [retired.config[1]] : []),
    ...report.issues.filter((issue) => issue.area !== "config").map((issue) => issue.path + ": " + issue.reason +
      ". The upgrade would remove " + issue.lostCheck + ". " + issue.alternative),
  ].join("\n");
}

export class MigrationRequired extends Error {}

export function requireSupportedProject(root: string, options: PreflightOptions = {}): MigrationReport {
  const report = preflight(root, options);
  if (!report.compatible) throw new MigrationRequired(describeMigration(report));
  return report;
}

export function runPreflight(args: string[], cwd = process.cwd()): number {
  const dirs = args.filter((arg) => arg !== "--json");
  if (dirs.length > 1 || dirs.some((arg) => arg.startsWith("-"))) throw new Error("usage: vibestack preflight [<dir>] [--json]");
  const report = preflight(path.resolve(cwd, dirs[0] ?? "."));
  console.log(args.includes("--json") ? JSON.stringify(report) : describeMigration(report));
  return report.compatible ? 0 : 1;
}

if (import.meta.main) {
  if (process.send) {
    process.once("message", ({ remote, argv }: PreflightOptions) => {
      try {
        const [root, cwd] = process.argv.slice(2);
        const { owners } = requireSupportedProject(root, { remote, argv: cwd === root ? argv : undefined });
        if (cwd !== root) requireSupportedProject(cwd, { argv });
        process.send?.({ owners });
      } catch (error) { process.send?.({ error: (error as Error).message }); }
    });
  } else process.exitCode = runPreflight(process.argv.slice(2));
}
