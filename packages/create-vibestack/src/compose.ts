import { isUtf8 } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundledExample } from "./examples.ts";
import { excludedEntry } from "./excluded.ts";
import { loadExternalTarget, type ExternalKitResult, type LoadExternalTargetOptions } from "./external.ts";
import { applyAlchemyModule } from "./modules/alchemy.ts";
import { applyCapacitorModule } from "./modules/capacitor.ts";
import { applyDesignSystemModule } from "./modules/design-system.ts";
import {
  releaseTarball,
  TEMPLATE_PACKAGE_PREFIX,
  workspacePackagePrefix,
  type ProjectMode,
  type ProjectSource,
  type ScaffoldPlan,
} from "./plan.ts";
import { scaffoldEverythingDev } from "./skeletons/everything-dev.ts";
import type { BosInitRunner } from "./everything-dev/bos-init.ts";
import { scaffoldEvm } from "./skeletons/evm.ts";
import { scaffoldSpecsOnly, scaffoldTypeScript } from "./skeletons/ts.ts";

const EVERY_PROJECT_FROM_TEMPLATE = [".github/workflows/check.yml", ".nvmrc"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseJsonText(label: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON in ${label}: ${detail}`, { cause: error });
  }
}

export function parseJsonFile(filePath: string): unknown {
  return parseJsonText(filePath, fs.readFileSync(filePath, "utf8"));
}

function parseJsonObjectFile(filePath: string): Record<string, unknown> {
  const parsed = parseJsonFile(filePath);
  if (!isRecord(parsed)) {
    throw new Error(`Invalid JSON in ${filePath}: expected a JSON object.`);
  }
  return parsed;
}

function parseJsonObjectText(label: string, text: string): Record<string, unknown> {
  const parsed = parseJsonText(label, text);
  if (!isRecord(parsed)) {
    throw new Error(`Invalid JSON in ${label}: expected a JSON object.`);
  }
  return parsed;
}

export function isAuthoringRepoPin(spec: string): boolean {
  const trimmed = spec.trim();
  return /^(?:file|link|workspace):/i.test(trimmed) || trimmed.startsWith(".") || trimmed.startsWith("/");
}

function formatYamlScalar(value: string): string {
  if (/[:\s#"'{}[\],&*?|>!%@`]/.test(value)) {
    return JSON.stringify(value);
  }
  return value;
}

function unquoteYamlScalar(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('"')) {
    const match = /^"((?:\\.|[^"\\])*)"(?:\s*#.*)?$/.exec(trimmed);
    if (!match) return undefined;
    try {
      const parsed: unknown = JSON.parse(`"${match[1] ?? ""}"`);
      return typeof parsed === "string" ? parsed : undefined;
    } catch {
      return undefined;
    }
  }
  if (trimmed.startsWith("'")) {
    const match = /^'((?:''|[^'])*)'(?:\s*#.*)?$/.exec(trimmed);
    if (!match) return undefined;
    return (match[1] ?? "").replaceAll("''", "'");
  }
  const unquoted = trimmed.replace(/\s+#.*$/, "").trim();
  return unquoted.length > 0 ? unquoted : undefined;
}

function flowMappingEntries(text: string): Map<string, string> | undefined {
  const trimmed = text.trim().replace(/\s+#.*$/, "");
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return undefined;
  const inner = trimmed.slice(1, -1).trim();
  const entries = new Map<string, string>();
  if (!inner) return entries;
  let depth = 0;
  let quote: string | undefined;
  let start = 0;
  const parts: string[] = [];
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i] ?? "";
    if (quote) {
      if (ch === quote && inner[i - 1] !== "\\") quote = undefined;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "{" || ch === "[") depth += 1;
    else if (ch === "}" || ch === "]") depth -= 1;
    else if (ch === "," && depth === 0) {
      parts.push(inner.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(inner.slice(start));
  for (const part of parts) {
    const match = /^\s*(?:([^:\s'"]+)|"([^"]+)"|'([^']+)')\s*:\s*(.+?)\s*$/.exec(part);
    const key = match?.[1] ?? match?.[2] ?? match?.[3];
    if (key !== undefined && match?.[4] !== undefined) entries.set(key, match[4]);
  }
  return entries;
}

function vibestackFromFlowCatalog(text: string, catalogName?: string): string | undefined {
  const entries = flowMappingEntries(text);
  if (!entries) return undefined;
  if (catalogName === undefined) {
    const raw = entries.get("vibestack");
    return raw === undefined ? undefined : unquoteYamlScalar(raw);
  }
  const named = entries.get(catalogName);
  if (named === undefined) return undefined;
  const raw = flowMappingEntries(named)?.get("vibestack");
  return raw === undefined ? undefined : unquoteYamlScalar(raw);
}

export function readCatalogVibestackVersion(yamlText: string, catalogName?: string): string | undefined {
  let section: "catalog" | "catalogs" | undefined;
  let inNamedCatalog = false;
  let namedCatalogIndent = -1;
  const lines = yamlText.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (section === undefined) {
      const header = catalogName === undefined ? "catalog" : "catalogs";
      const flowHeader = new RegExp(`^${header}\\s*:\\s*(\\{.*)$`).exec(line);
      if (flowHeader?.[1] !== undefined) {
        let text = flowHeader[1];
        const depth = (value: string): number =>
          [...value.replace(/"([^"\\]|\\.)*"|'[^']*'/g, "")].reduce(
            (sum, ch) => sum + (ch === "{" ? 1 : ch === "}" ? -1 : 0),
            0,
          );
        while (depth(text) > 0 && index + 1 < lines.length) {
          index += 1;
          text += ` ${lines[index] ?? ""}`;
        }
        return vibestackFromFlowCatalog(text, catalogName);
      }
      if (new RegExp(`^${header}\\s*:\\s*(?:#.*)?$`).test(line)) {
        section = header;
      }
      continue;
    }
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (/^\S/.test(line)) break;
    const indent = line.length - line.trimStart().length;
    if (section === "catalogs" && !inNamedCatalog) {
      const flowName = /^\s+(?:([^\s:'"]+)|"([^"]+)"|'([^']+)')\s*:\s*(\{.*)$/.exec(line);
      const flowKey = flowName?.[1] ?? flowName?.[2] ?? flowName?.[3];
      if (flowKey === catalogName && flowName?.[4] !== undefined) {
        return vibestackFromFlowCatalog(flowName[4]);
      }
      const nameMatch = /^\s+(?:([^\s:'"]+)|"([^"]+)"|'([^']+)')\s*:\s*(?:#.*)?$/.exec(line);
      const name = nameMatch?.[1] ?? nameMatch?.[2] ?? nameMatch?.[3];
      if (name === catalogName) {
        inNamedCatalog = true;
        namedCatalogIndent = indent;
      }
      continue;
    }
    if (section === "catalogs" && indent <= namedCatalogIndent) break;
    const match = /^\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*(.+)$/.exec(line);
    if (match?.[1] !== undefined) {
      return unquoteYamlScalar(match[1]);
    }
  }
  return undefined;
}

function updateWorkspaceCatalogVibestack(
  yamlText: string,
  vibestackVersion: string,
  useCatalog: boolean,
): string {
  const lines = yamlText.split(/\r?\n/);
  const hasTrailingNewline = /\r?\n$/.test(yamlText);
  const eol = yamlText.includes("\r\n") ? "\r\n" : "\n";
  if (hasTrailingNewline && lines[lines.length - 1] === "") {
    lines.pop();
  }
  let inCatalog = false;
  const out: string[] = [];
  for (const line of lines) {
    if (!inCatalog) {
      if (/^catalog\s*:\s*(?:#.*)?$/.test(line)) {
        inCatalog = true;
      }
      out.push(line);
      continue;
    }
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      out.push(line);
      continue;
    }
    if (/^\S/.test(line)) {
      inCatalog = false;
      out.push(line);
      continue;
    }
    const match = /^(\s+(?:vibestack|"vibestack"|'vibestack')\s*:\s*)(.+)$/.exec(line);
    if (match?.[1] !== undefined && match[2] !== undefined) {
      if (!useCatalog) {
        continue;
      }
      if (unquoteYamlScalar(match[2]) === vibestackVersion) {
        out.push(line);
      } else {
        out.push(`${match[1]}${formatYamlScalar(vibestackVersion)}`);
      }
      continue;
    }
    out.push(line);
  }
  return out.join(eol) + (hasTrailingNewline ? eol : "");
}

function extractTargetVibestackPin(
  targetLabel: string,
  pkgJson: Record<string, unknown> | undefined,
  workspaceYaml: string | undefined,
): string | undefined {
  if (!pkgJson) return undefined;
  const rawSpecs: string[] = [];
  for (const field of ["dependencies", "devDependencies"] as const) {
    const group = pkgJson[field];
    if (isRecord(group) && typeof group.vibestack === "string") {
      rawSpecs.push(group.vibestack.trim());
    }
  }
  if (rawSpecs.length === 0) return undefined;

  let resolved: string | undefined;
  for (const spec of rawSpecs) {
    let effective = spec;
    const catalogRef = /^catalog:(.*)$/.exec(effective);
    if (catalogRef) {
      if (workspaceYaml === undefined) continue;
      const catalogSpec = readCatalogVibestackVersion(workspaceYaml, catalogRef[1] || undefined);
      if (catalogSpec === undefined) continue;
      effective = catalogSpec;
    }
    if (isAuthoringRepoPin(effective)) {
      throw new Error(
        `Target "${targetLabel}" pins vibestack to an authoring-repo-only specifier (${JSON.stringify(effective)}). Pin a released vibestack version in the target or override it with --vibestack-version.`,
      );
    }
    if (resolved === undefined && effective.length > 0) {
      resolved = effective;
    }
  }
  return resolved;
}

export function resolveTargetVibestackVersion(
  targetLabel: string,
  explicitVibestackVersion: string | undefined,
  defaultVersion: string,
  pkgJson: Record<string, unknown> | undefined,
  workspaceYaml: string | undefined,
): string {
  if (explicitVibestackVersion !== undefined) {
    return explicitVibestackVersion;
  }
  const targetPin = extractTargetVibestackPin(targetLabel, pkgJson, workspaceYaml);
  return targetPin ?? releaseTarball("vibestack", defaultVersion);
}

export async function copyDirectory(
  srcDir: string,
  destDir: string,
  options: { readonly skipLockfile: boolean },
): Promise<void> {
  const files: { readonly srcPath: string; readonly destPath: string }[] = [];
  const collect = (fromDir: string, toDir: string): void => {
    for (const entry of fs.readdirSync(fromDir, { withFileTypes: true })) {
      if (excludedEntry(entry.name)) continue;
      if (options.skipLockfile && entry.name === "pnpm-lock.yaml") continue;
      const srcPath = path.join(fromDir, entry.name);
      const destName = entry.name === "_gitignore" ? ".gitignore" : entry.name;
      const destPath = path.join(toDir, destName);
      if (entry.isDirectory()) {
        collect(srcPath, destPath);
      } else if (entry.isFile()) {
        files.push({ srcPath, destPath });
      }
    }
  };
  collect(srcDir, destDir);

  fs.mkdirSync(destDir, { recursive: true });
  const createdDirs = new Set<string>([destDir]);
  for (const item of files) {
    const dir = path.dirname(item.destPath);
    if (!createdDirs.has(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      createdDirs.add(dir);
    }
  }

  const concurrency = 16;
  let nextIndex = 0;
  const worker = async (): Promise<void> => {
    while (nextIndex < files.length) {
      const item = files[nextIndex++];
      if (!item) break;
      await fs.promises.copyFile(item.srcPath, item.destPath, fs.constants.COPYFILE_FICLONE);
      const { mode } = await fs.promises.stat(item.srcPath);
      if ((mode & 0o111) !== 0) {
        await fs.promises.chmod(item.destPath, mode);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, () => worker()));
}

function resolveTemplateDir(packageRoot: string): string {
  const candidates = [
    path.join(packageRoot, "template"),
    path.resolve(packageRoot, "..", "..", "template"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "package.json"))) {
      return candidate;
    }
  }
  throw new Error("Bundled template directory could not be found.");
}

async function populateFromTemplateOrExample(
  source: ProjectSource,
  packageRoot: string,
  targetDir: string,
): Promise<void> {
  const templateDir = resolveTemplateDir(packageRoot);
  if (source.kind === "template") {
    await copyDirectory(templateDir, targetDir, { skipLockfile: false });
    return;
  }
  const directory = fileURLToPath(import.meta.url) === path.resolve(packageRoot, "src/compose.ts")
    ? path.resolve(packageRoot, "../../examples", source.name)
    : bundledExample(packageRoot, source.name);
  await copyDirectory(directory, targetDir, { skipLockfile: true });
  if (fs.existsSync(path.join(targetDir, "package.json"))) {
    for (const file of EVERY_PROJECT_FROM_TEMPLATE) {
      fs.mkdirSync(path.dirname(path.join(targetDir, file)), { recursive: true });
      fs.copyFileSync(path.join(templateDir, file), path.join(targetDir, file));
    }
  }
}

function isCatalogAllowedVersion(spec: string): boolean {
  return !/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec);
}

function requireProjectPackagePath(relative: string, field: string): string {
  const normalized = relative.replaceAll("\\", "/");
  if (normalized.includes("\0") || normalized.startsWith("/") || /^[A-Za-z]:/.test(normalized) || normalized.split("/").includes("..")) {
    throw new Error(`${field} must stay within the project directory: ${JSON.stringify(relative)}`);
  }
  return relative;
}

function configuredOwnerPackageDirs(config: Record<string, unknown>): string[] {
  if (!isRecord(config.spec) || !isRecord(config.spec.owners)) return [];
  return Object.values(config.spec.owners).flatMap((owner) => {
    const dir = typeof owner === "string" ? owner : isRecord(owner) && typeof owner.dir === "string" ? owner.dir : undefined;
    return dir ? [requireProjectPackagePath(dir, "Spec owner path")] : [];
  });
}

function parseWorkspacePatterns(yamlText: string): string[] {
  const patterns: string[] = [];
  let inPackages = false;
  for (const rawLine of yamlText.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "");
    if (!inPackages) {
      const match = /^packages\s*:(.*)$/.exec(line);
      if (!match) continue;
      inPackages = true;
      const rest = match[1]?.trim() ?? "";
      if (rest.startsWith("[") && rest.endsWith("]")) {
        for (const item of rest.slice(1, -1).split(",")) {
          const clean = item.trim().replace(/^['"]|['"]$/g, "");
          if (clean && !clean.startsWith("!")) patterns.push(clean);
        }
        break;
      }
      continue;
    }
    if (!line.trim()) continue;
    if (/^\S/.test(line)) break;
    const item = /^\s*-\s*(.+)$/.exec(line);
    if (item?.[1]) {
      const clean = item[1].trim().replace(/^['"]|['"]$/g, "");
      if (clean && !clean.startsWith("!")) patterns.push(clean);
    }
  }
  return patterns.map((pattern) => requireProjectPackagePath(pattern, "Workspace package pattern"));
}

export function discoverWorkspacePackageDirs(targetDir: string): string[] {
  const root = fs.realpathSync(targetDir);
  const dirs = new Set<string>();
  const addManifest = (relative: string) => {
    const manifest = path.resolve(root, relative);
    if (!fs.existsSync(manifest)) return;
    const resolved = path.relative(root, fs.realpathSync(manifest));
    requireProjectPackagePath(resolved, "Workspace package");
    const dir = path.dirname(relative);
    if (dir !== ".") dirs.add(dir);
  };
  const workspacePath = path.join(root, "pnpm-workspace.yaml");
  if (fs.existsSync(workspacePath)) {
    const patterns = parseWorkspacePatterns(fs.readFileSync(workspacePath, "utf8"));
    for (const pattern of patterns) {
      const normalized = pattern.replace(/\/+$/, "");
      const matched = fs.globSync(`${normalized}/package.json`, {
        cwd: root,
        exclude: ["**/node_modules/**", "**/dist/**", "**/.git/**"],
      });
      for (const relManifest of matched) addManifest(relManifest);
    }
  }

  const configPath = path.join(root, "vibestack.json");
  if (fs.existsSync(configPath)) {
    for (const dir of configuredOwnerPackageDirs(parseJsonObjectFile(configPath))) {
      addManifest(path.join(dir, "package.json"));
    }
  }

  return [...dirs].sort();
}

function preflightDirectoryTarget(
  sourceDir: string,
  targetName: string,
  explicitVibestackVersion: string | undefined,
  pkgVersion: string,
): string {
  const pkgPath = path.join(sourceDir, "package.json");
  const rootPkg = fs.existsSync(pkgPath) ? parseJsonObjectFile(pkgPath) : undefined;
  for (const relDir of discoverWorkspacePackageDirs(sourceDir)) {
    const memberPkgPath = path.join(sourceDir, relDir, "package.json");
    if (fs.existsSync(memberPkgPath)) {
      parseJsonObjectFile(memberPkgPath);
    }
  }
  const workspacePath = path.join(sourceDir, "pnpm-workspace.yaml");
  const workspaceYaml = fs.existsSync(workspacePath) ? fs.readFileSync(workspacePath, "utf8") : undefined;
  return resolveTargetVibestackVersion(targetName, explicitVibestackVersion, pkgVersion, rootPkg, workspaceYaml);
}

function preflightExternalKit(
  staged: ReadonlyMap<string, Buffer>,
  specifier: string,
  explicitVibestackVersion: string | undefined,
  pkgVersion: string,
): string {
  const pkgBytes = staged.get("package.json");
  const rootPkg = pkgBytes !== undefined ? parseJsonObjectText(`${specifier}:package.json`, pkgBytes.toString("utf8")) : undefined;
  const configBytes = staged.get("vibestack.json");
  if (configBytes !== undefined) {
    configuredOwnerPackageDirs(parseJsonObjectText(`${specifier}:vibestack.json`, configBytes.toString("utf8")));
  }
  const workspaceBytes = staged.get("pnpm-workspace.yaml");
  const workspaceYaml = workspaceBytes?.toString("utf8");
  if (workspaceYaml !== undefined) parseWorkspacePatterns(workspaceYaml);
  return resolveTargetVibestackVersion(specifier, explicitVibestackVersion, pkgVersion, rootPkg, workspaceYaml);
}

function rewriteManifest(
  pkgPath: string,
  vibestackVersion: string,
  replaceCatalog: boolean,
  projectName?: string,
): void {
  if (!fs.existsSync(pkgPath)) return;
  const parsed = parseJsonObjectFile(pkgPath);
  let changed = false;
  if (projectName !== undefined && parsed.name !== projectName) {
    parsed.name = projectName;
    changed = true;
  }
  for (const field of ["dependencies", "devDependencies"] as const) {
    const group = parsed[field];
    if (
      isRecord(group)
      && typeof group.vibestack === "string"
      && (replaceCatalog || !/^catalog:/.test(group.vibestack))
      && group.vibestack !== vibestackVersion
    ) {
      group.vibestack = vibestackVersion;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
  }
}

export function applyProjectCustomizations(
  targetDir: string,
  projectName: string,
  vibestackVersion: string,
  mode: ProjectMode | undefined,
): void {
  const useCatalog = isCatalogAllowedVersion(vibestackVersion);
  const rootPkgPath = path.join(targetDir, "package.json");
  if (fs.existsSync(rootPkgPath)) {
    rewriteManifest(rootPkgPath, vibestackVersion, !useCatalog, projectName);
  }

  for (const relDir of discoverWorkspacePackageDirs(targetDir)) {
    rewriteManifest(path.join(targetDir, relDir, "package.json"), vibestackVersion, !useCatalog);
  }

  const workspacePath = path.join(targetDir, "pnpm-workspace.yaml");
  if (fs.existsSync(workspacePath)) {
    const current = fs.readFileSync(workspacePath, "utf8");
    const updated = updateWorkspaceCatalogVibestack(current, vibestackVersion, useCatalog);
    if (updated !== current) {
      fs.writeFileSync(workspacePath, updated);
    }
  }

  const readmePath = path.join(targetDir, "README.md");
  if (fs.existsSync(readmePath)) {
    const current = fs.readFileSync(readmePath, "utf8");
    const updated = current.replaceAll("my-vibestack-app", projectName);
    if (updated !== current) {
      fs.writeFileSync(readmePath, updated);
    }
  }

  if (mode !== undefined) {
    const configPath = path.join(targetDir, "vibestack.json");
    if (fs.existsSync(configPath)) {
      const existing = parseJsonObjectFile(configPath);
      fs.writeFileSync(configPath, `${JSON.stringify({ ...existing, mode }, null, 2)}\n`);
    } else {
      fs.writeFileSync(configPath, `${JSON.stringify({ mode }, null, 2)}\n`);
    }
  }
}

export interface ComposeProjectOptions {
  readonly unpacker?: LoadExternalTargetOptions["unpacker"];
  /** Runs everything.dev's `bos init` for --target everything-dev; tests pass one that copies a recorded shell. */
  readonly bosInit?: BosInitRunner;
}

export interface ComposeResult {
  readonly externalKit?: ExternalKitResult;
  readonly resolvedVibestackVersion: string;
}

function renderWorkspaceScope(dir: string, packagePrefix: string): void {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (excludedEntry(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      renderWorkspaceScope(file, packagePrefix);
    } else if (entry.isFile()) {
      const bytes = fs.readFileSync(file);
      if (bytes.includes(TEMPLATE_PACKAGE_PREFIX) && !bytes.includes(0) && isUtf8(bytes)) {
        fs.writeFileSync(file, bytes.toString("utf8").replaceAll(TEMPLATE_PACKAGE_PREFIX, packagePrefix));
      }
    }
  }
}

export async function composeProject(
  plan: ScaffoldPlan,
  packageRoot: string,
  pkgVersion: string,
  options?: ComposeProjectOptions,
): Promise<ComposeResult> {
  if (plan.source.kind === "example") {
    fs.mkdirSync(plan.targetDir, { recursive: true });
    await populateFromTemplateOrExample(plan.source, packageRoot, plan.targetDir);
    applyCapacitorModule(plan.targetDir, plan);
    applyAlchemyModule(plan.targetDir, plan);
    applyDesignSystemModule(plan.targetDir, plan);
    applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, plan.mode);
    return { resolvedVibestackVersion: plan.vibestackVersion };
  }

  if (plan.target.kind === "directory") {
    const resolvedVersion = preflightDirectoryTarget(
      plan.target.dir,
      plan.target.name,
      plan.explicitVibestackVersion,
      pkgVersion,
    );
    fs.mkdirSync(plan.targetDir, { recursive: true });
    await copyDirectory(plan.target.dir, plan.targetDir, { skipLockfile: true });
    const effectivePlan: ScaffoldPlan = resolvedVersion === plan.vibestackVersion
      ? plan
      : { ...plan, vibestackVersion: resolvedVersion };
    applyCapacitorModule(plan.targetDir, effectivePlan);
    applyAlchemyModule(plan.targetDir, effectivePlan);
    applyDesignSystemModule(plan.targetDir, effectivePlan);
    applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode);
    return { resolvedVibestackVersion: resolvedVersion };
  }

  if (plan.target.kind === "external") {
    let resolvedVersion = plan.vibestackVersion;
    const externalKit = loadExternalTarget(plan.target.specifier, plan.targetDir, {
      allowExternal: plan.allowExternal,
      projectName: plan.projectName,
      ...(options?.unpacker ? { unpacker: options.unpacker } : {}),
      validateStaged: (staged) => {
        resolvedVersion = preflightExternalKit(
          staged,
          plan.target.kind === "external" ? plan.target.specifier : "",
          plan.explicitVibestackVersion,
          pkgVersion,
        );
      },
    });
    applyProjectCustomizations(plan.targetDir, plan.projectName, resolvedVersion, plan.mode);
    return { externalKit, resolvedVibestackVersion: resolvedVersion };
  }

  fs.mkdirSync(plan.targetDir, { recursive: true });
  const targetName = plan.target.name;
  switch (targetName) {
    case "standard":
      await populateFromTemplateOrExample(plan.source, packageRoot, plan.targetDir);
      break;
    case "specs-only":
      scaffoldSpecsOnly(plan);
      break;
    case "ts-web":
    case "ts-api":
      scaffoldTypeScript(plan);
      break;
    case "everything-dev":
      await scaffoldEverythingDev(plan, options?.bosInit ? { bosInit: options.bosInit } : {});
      break;
    case "evm":
      scaffoldEvm(plan);
      break;
    default: {
      const _exhaustive: never = targetName;
      throw new Error(`Unhandled target: ${String(_exhaustive)}`);
    }
  }

  applyCapacitorModule(plan.targetDir, plan);
  applyAlchemyModule(plan.targetDir, plan);
  applyDesignSystemModule(plan.targetDir, plan);
  const packagePrefix = workspacePackagePrefix(plan);
  if (targetName === "standard" && packagePrefix !== TEMPLATE_PACKAGE_PREFIX) {
    renderWorkspaceScope(plan.targetDir, packagePrefix);
  }
  applyProjectCustomizations(plan.targetDir, plan.projectName, plan.vibestackVersion, plan.mode);
  return { resolvedVibestackVersion: plan.vibestackVersion };
}
