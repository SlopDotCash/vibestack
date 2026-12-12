import fs from "node:fs";
import path from "node:path";
import { parse as parseToml } from "smol-toml";
import { isRecord } from "../config.ts";
import { rustCodeLines, rustIncludes, rustPathLiteral } from "../testing/rust-lex.ts";
import { cachedFileData } from "../util.ts";

export const RUST_SKIPPED_DIRS = new Set(["target", ".git", "node_modules", ".spec-cache", ".turbo"]);

export function rustSourceInputs(file: string): { includes: ReturnType<typeof rustIncludes>; dynamic: boolean } {
  return cachedFileData(file, "rustInputs", (bytes) => {
    const text = bytes.toString("utf8");
    const build = path.basename(file) === "build.rs";
    const code = build || text.includes("env") || text.includes("include") ? rustCodeLines(text).join("\n") : "";
    let dynamic = build && (/\benv\b(?!\s*!)/.test(code) || text.includes("rerun-if-env-changed"));
    for (const match of code.matchAll(/\b(?:option_)?env\s*!\s*[([{]/g)) {
      const key = rustPathLiteral(text.slice(match.index + match[0].length));
      if (!key || !/^CARGO_(?:MANIFEST_DIR|CRATE_NAME|PKG_(?:NAME|VERSION(?:_MAJOR|_MINOR|_PATCH|_PRE)?))$/.test(key)) {
        dynamic = true;
        break;
      }
    }
    return { includes: rustIncludes(text, code), dynamic };
  });
}

const table = (value: unknown): Record<string, unknown> => isRecord(value) ? value : {};

function cargoInputs(file: string) {
  return cachedFileData(file, "cargoInputs", (bytes) => {
    const manifest = parseToml(bytes.toString("utf8"));
    const paths: string[] = [];
    let inherited = false;
    const dependencies = (deps: unknown) => {
      for (const dep of Object.values(table(deps))) {
        if (!isRecord(dep)) continue;
        if (typeof dep.path === "string") paths.push(dep.path);
        if (dep.workspace === true) inherited = true;
      }
    };
    for (const scope of [manifest, table(manifest.workspace), ...Object.values(table(manifest.target)).map(table)]) {
      for (const key of ["dependencies", "dev-dependencies", "build-dependencies", "dev_dependencies", "build_dependencies"]) dependencies(scope[key]);
    }
    for (const patch of Object.values(table(manifest.patch))) dependencies(patch);
    dependencies(manifest.replace);
    const pkg = table(manifest.package);
    if (Object.values(pkg).some((value) => table(value).workspace === true)) inherited = true;
    const workspace = pkg.workspace;
    if (typeof workspace === "string") paths.push(workspace);
    if (Array.isArray(manifest.paths)) for (const item of manifest.paths) if (typeof item === "string") paths.push(item);
    return { paths, inherited, workspace: isRecord(manifest.workspace) };
  });
}

function trackedDependency(root: string, base: string, directory: string): boolean {
  const manifest = path.resolve(base, directory, "Cargo.toml");
  const rel = path.relative(root, manifest);
  if (path.isAbsolute(rel) || rel.split(path.sep).some((part) => part === ".." || RUST_SKIPPED_DIRS.has(part))) return false;
  return fs.realpathSync.native(manifest) === path.join(fs.realpathSync.native(root), rel);
}

export function untrackedRustInput(ownerDir: string, file: string): string | undefined {
  ownerDir = path.resolve(ownerDir);
  file = path.resolve(file);
  const rel = path.relative(ownerDir, file);
  const manifest = path.basename(file) === "Cargo.toml";
  const config = path.basename(path.dirname(file)) === ".cargo" && /^config(?:\.toml)?$/.test(path.basename(file));
  try {
    if (!manifest && !config) {
      return file.endsWith(".rs") && rustSourceInputs(file).dynamic ? `untracked Rust environment input in ${rel}` : undefined;
    }
    const inputs = cargoInputs(file);
    const base = config ? path.dirname(path.dirname(file)) : path.dirname(file);
    if (inputs.paths.some((dir) => !trackedDependency(ownerDir, base, dir))) return `external Cargo dependency in ${rel}`;
    if (inputs.inherited && !inputs.workspace) {
      for (let dir = base; dir !== ownerDir && dir !== path.dirname(dir);) {
        dir = path.dirname(dir);
        const parent = path.join(dir, "Cargo.toml");
        if (fs.existsSync(parent) && cargoInputs(parent).workspace) return untrackedRustInput(ownerDir, parent);
      }
      return `untracked Cargo workspace in ${rel}`;
    }
  } catch {
    return `cannot resolve Rust inputs in ${rel}`;
  }
  return undefined;
}
