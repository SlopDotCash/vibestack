import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isValidNpmSpecifier } from "./plan.ts";

const FORBIDDEN_MANIFEST_KEYS = new Set([
  "script",
  "scripts",
  "hook",
  "hooks",
  "run",
  "exec",
  "command",
  "commands",
  "postinstall",
  "preinstall",
  "install",
  "setup",
]);

export interface ExternalKitFileMapping {
  readonly from: string;
  readonly to: string;
}

export interface ExternalTargetManifest {
  readonly name: string;
  readonly version?: string;
  readonly files?: Readonly<Record<string, string>> | readonly ExternalKitFileMapping[];
  readonly inlineFiles?: Readonly<Record<string, string>>;
}

export interface ExternalKitResult {
  readonly specifier: string;
  readonly files: readonly string[];
  readonly sha256: string;
}

export interface LoadExternalTargetOptions {
  readonly allowExternal: boolean;
  readonly projectName: string;
  readonly unpacker?: (specifier: string, stageDir: string) => void;
  readonly validateStaged?: (staged: ReadonlyMap<string, Buffer>) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isOfficialVibestackKit(specifier: string): boolean {
  return specifier.startsWith("@vibestack/");
}

export function assertExternalAllowed(specifier: string, allowExternal: boolean): void {
  if (!isValidNpmSpecifier(specifier)) {
    throw new Error(`Invalid external target specifier "${specifier}".`);
  }
  if (!isOfficialVibestackKit(specifier) && !allowExternal) {
    throw new Error(
      `Refusing non-@vibestack/ external target "${specifier}" without --allow-external. Inspect the package and re-run with --allow-external to proceed.`,
    );
  }
}

function assertCleanRelativePath(relPath: string, label: string): string {
  if (!relPath || relPath.includes("\0") || relPath.includes("\\") || path.isAbsolute(relPath)) {
    throw new Error(`External kit ${label} path must be a relative POSIX path: ${JSON.stringify(relPath)}`);
  }
  const normalized = relPath.replace(/^(?:\.\/)+/, "");
  const segments = normalized.split("/");
  if (!normalized || segments.some((seg) => seg === "" || seg === "." || seg === "..")) {
    throw new Error(`External kit ${label} path escapes its root: ${JSON.stringify(relPath)}`);
  }
  return normalized;
}

function assertNoSymlinksAlongPath(rootReal: string, relPath: string, mustExist: boolean): string {
  const segments = relPath.split("/");
  let current = rootReal;
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (!seg) continue;
    current = path.join(current, seg);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!stat) {
      if (mustExist) {
        throw new Error(`External kit source file does not exist: ${relPath}`);
      }
      continue;
    }
    if (stat.isSymbolicLink()) {
      throw new Error(`External kit refuses symlink: ${relPath}`);
    }
    const real = fs.realpathSync(current);
    const prefix = rootReal.endsWith(path.sep) ? rootReal : `${rootReal}${path.sep}`;
    if (real !== rootReal && !real.startsWith(prefix)) {
      throw new Error(`External kit path escapes root boundary: ${relPath}`);
    }
  }
  const resolved = path.resolve(rootReal, relPath);
  const prefix = rootReal.endsWith(path.sep) ? rootReal : `${rootReal}${path.sep}`;
  if (resolved !== rootReal && !resolved.startsWith(prefix)) {
    throw new Error(`External kit path escapes root boundary: ${relPath}`);
  }
  return resolved;
}

function parseManifest(kitDir: string): ExternalTargetManifest {
  const kitReal = fs.realpathSync(kitDir);
  const manifestPath = assertNoSymlinksAlongPath(kitReal, "vibestack-target.json", true);
  const manifestStat = fs.lstatSync(manifestPath);
  if (!manifestStat.isFile()) {
    throw new Error("External kit vibestack-target.json must be a regular file.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON in ${manifestPath}: ${detail}`, { cause: error });
  }
  if (!isRecord(parsed)) {
    throw new Error("External kit vibestack-target.json must be a JSON object.");
  }
  for (const key of Object.keys(parsed)) {
    if (FORBIDDEN_MANIFEST_KEYS.has(key.toLowerCase())) {
      throw new Error(`External kit vibestack-target.json must be purely declarative; forbidden key "${key}".`);
    }
  }
  if (typeof parsed.name !== "string" || parsed.name.trim().length === 0) {
    throw new Error("External kit vibestack-target.json requires a non-empty string \"name\".");
  }
  const manifest: ExternalTargetManifest = {
    name: parsed.name,
    ...(typeof parsed.version === "string" ? { version: parsed.version } : {}),
    ...(parsed.files !== undefined ? { files: parsed.files as ExternalTargetManifest["files"] } : {}),
    ...(parsed.inlineFiles !== undefined ? { inlineFiles: parsed.inlineFiles as Record<string, string> } : {}),
  };
  return manifest;
}

function collectMappings(manifest: ExternalTargetManifest): ExternalKitFileMapping[] {
  const out: ExternalKitFileMapping[] = [];
  if (Array.isArray(manifest.files)) {
    for (const entry of manifest.files) {
      if (!isRecord(entry) || typeof entry.from !== "string" || typeof entry.to !== "string") {
        throw new Error("External kit manifest files entries must have string \"from\" and \"to\" fields.");
      }
      out.push({ from: entry.from, to: entry.to });
    }
  } else if (isRecord(manifest.files)) {
    for (const [to, from] of Object.entries(manifest.files)) {
      if (typeof from !== "string") {
        throw new Error(`External kit manifest file mapping for "${to}" must be a string path.`);
      }
      out.push({ from, to });
    }
  }
  return out;
}

function writeValidatedTargetFile(
  targetReal: string,
  cleanTo: string,
  bytes: Buffer,
): void {
  const destAbs = assertNoSymlinksAlongPath(targetReal, cleanTo, false);
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  assertNoSymlinksAlongPath(targetReal, path.dirname(cleanTo) === "." ? cleanTo : path.dirname(cleanTo), false);
  fs.writeFileSync(destAbs, bytes);
}

interface PreparedExternalKit {
  readonly staged: ReadonlyMap<string, Buffer>;
  readonly result: ExternalKitResult;
}

function prepareExternalKitDirectory(
  kitDir: string,
  specifier: string,
  projectName: string,
): PreparedExternalKit {
  const kitReal = fs.realpathSync(kitDir);
  const manifest = parseManifest(kitReal);
  const mappings = collectMappings(manifest);

  const staged = new Map<string, Buffer>();

  for (const mapping of mappings) {
    const cleanFrom = assertCleanRelativePath(mapping.from, "source");
    const cleanTo = assertCleanRelativePath(mapping.to, "destination");
    const srcAbs = assertNoSymlinksAlongPath(kitReal, cleanFrom, true);
    const srcStat = fs.lstatSync(srcAbs);
    if (!srcStat.isFile()) {
      throw new Error(`External kit source must be a regular file: ${cleanFrom}`);
    }
    staged.set(cleanTo, fs.readFileSync(srcAbs));
  }

  if (manifest.inlineFiles !== undefined) {
    if (!isRecord(manifest.inlineFiles)) {
      throw new Error("External kit manifest inlineFiles must be an object mapping paths to string contents.");
    }
    for (const [to, content] of Object.entries(manifest.inlineFiles)) {
      if (typeof content !== "string") {
        throw new Error(`External kit inlineFiles["${to}"] must be a string.`);
      }
      const cleanTo = assertCleanRelativePath(to, "destination");
      const rendered = content.replaceAll("{{projectName}}", projectName);
      staged.set(cleanTo, Buffer.from(rendered, "utf8"));
    }
  }

  for (const cleanTo of staged.keys()) {
    const segments = cleanTo.split("/");
    for (let i = 1; i < segments.length; i += 1) {
      const ancestor = segments.slice(0, i).join("/");
      if (staged.has(ancestor)) {
        throw new Error(
          `External kit manifest destination "${ancestor}" is also a directory for "${cleanTo}".`,
        );
      }
    }
  }

  const hash = createHash("sha256");
  const sortedFiles = [...staged.keys()].sort();
  for (const rel of sortedFiles) {
    const bytes = staged.get(rel);
    if (!bytes) continue;
    hash.update(rel);
    hash.update("\0");
    hash.update(bytes);
    hash.update("\0");
  }

  return {
    staged,
    result: {
      specifier,
      files: sortedFiles,
      sha256: hash.digest("hex"),
    },
  };
}

function commitStagedExternalKit(staged: ReadonlyMap<string, Buffer>, targetDir: string): void {
  fs.mkdirSync(targetDir, { recursive: true });
  const targetReal = fs.realpathSync(targetDir);
  for (const cleanTo of staged.keys()) {
    const segments = cleanTo.split("/");
    for (let i = 1; i <= segments.length; i += 1) {
      const rel = segments.slice(0, i).join("/");
      const abs = path.join(targetReal, rel);
      let stat: fs.Stats;
      try {
        stat = fs.lstatSync(abs);
      } catch {
        break;
      }
      if (i < segments.length && !stat.isDirectory()) {
        throw new Error(
          `External kit destination "${cleanTo}" needs "${rel}" to be a directory, but it already exists in the target and is not a directory.`,
        );
      }
      if (i === segments.length && stat.isDirectory()) {
        throw new Error(
          `External kit destination "${cleanTo}" already exists as a directory in the target.`,
        );
      }
    }
  }
  for (const [cleanTo, bytes] of staged) {
    writeValidatedTargetFile(targetReal, cleanTo, bytes);
  }
}

export function applyExternalKitDirectory(
  kitDir: string,
  targetDir: string,
  specifier: string,
  projectName: string,
  validateStaged?: (staged: ReadonlyMap<string, Buffer>) => void,
): ExternalKitResult {
  const prepared = prepareExternalKitDirectory(kitDir, specifier, projectName);
  validateStaged?.(prepared.staged);
  commitStagedExternalKit(prepared.staged, targetDir);
  return prepared.result;
}

function defaultUnpackNpmPackage(specifier: string, stageDir: string): void {
  const packResult = spawnSync("npm", ["pack", "--ignore-scripts", "--pack-destination", stageDir, "--", specifier], {
    cwd: stageDir,
    encoding: "utf8",
    shell: false,
  });
  if (packResult.status !== 0) {
    const detail = (packResult.stderr || packResult.stdout || "").trim();
    throw new Error(`Failed to fetch external target package "${specifier}" with --ignore-scripts: ${detail}`);
  }
  const tarball = fs.readdirSync(stageDir).find((entry) => entry.endsWith(".tgz"));
  if (!tarball) {
    throw new Error(`External target package "${specifier}" produced no tarball.`);
  }
  const extractDir = path.join(stageDir, "unpacked");
  fs.mkdirSync(extractDir, { recursive: true });
  const extracted = spawnSync(
    "tar",
    ["-xzf", path.join(stageDir, tarball), "--strip-components=1", "-C", extractDir],
    { encoding: "utf8", shell: false },
  );
  if (extracted.status !== 0) {
    throw new Error(`Failed to unpack external target package "${specifier}": ${(extracted.stderr || "").trim()}`);
  }
}

export function loadExternalTarget(
  specifier: string,
  targetDir: string,
  options: LoadExternalTargetOptions,
): ExternalKitResult {
  assertExternalAllowed(specifier, options.allowExternal);
  const stageDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-ext-kit-")));
  try {
    const unpack = options.unpacker ?? defaultUnpackNpmPackage;
    unpack(specifier, stageDir);
    const unpackedDir = path.join(stageDir, "unpacked");
    const kitRoot = fs.existsSync(path.join(unpackedDir, "vibestack-target.json")) ? unpackedDir : stageDir;
    return applyExternalKitDirectory(kitRoot, targetDir, specifier, options.projectName, options.validateStaged);
  } finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}
