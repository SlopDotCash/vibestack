import fs from "node:fs";
import path from "node:path";
import type { loadConfigFromFile } from "vite";

type ViteConfigLoader = { loadConfigFromFile: typeof loadConfigFromFile };

const configNames = ["vite.config.js", "vite.config.mjs", "vite.config.ts", "vite.config.cjs", "vite.config.mts", "vite.config.cts"];

function realPath(file: string): string | undefined {
  try { return fs.realpathSync(file); } catch { return undefined; }
}

function containsPath(root: string, file: string): boolean {
  const relative = path.relative(root, file);
  return relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
}

function projectDirectory(root: string, directory: string): string | undefined {
  const resolved = realPath(directory);
  if (resolved && containsPath(root, resolved) && fs.statSync(resolved, { throwIfNoEntry: false })?.isDirectory()) return resolved;
}

function configFile(root: string, directory: string): string | undefined {
  return configNames.map((name) => path.join(directory, name)).find((file) => {
    const resolved = realPath(file);
    return resolved !== undefined && containsPath(root, resolved) && fs.statSync(resolved, { throwIfNoEntry: false })?.isFile();
  });
}

function previewConfig(root: string): { file: string; directory: string } | undefined {
  const file = configFile(root, root);
  if (file) return { file, directory: root };
  const apps = projectDirectory(root, path.join(root, "apps"));
  if (!apps) return undefined;
  const configs = fs.readdirSync(apps, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    const directory = path.join(apps, entry.name);
    const file = configFile(root, directory);
    return file ? [{ file, directory }] : [];
  });
  return configs.length === 1 ? configs[0] : undefined;
}

function canLoadConfig(vite: unknown): vite is ViteConfigLoader {
  return typeof vite === "object" && vite !== null && "loadConfigFromFile" in vite && typeof vite.loadConfigFromFile === "function";
}

export async function previewPublicDir(root: string, vite: unknown): Promise<string | false> {
  const workspace = fs.realpathSync(root);
  const fallback = projectDirectory(workspace, path.join(workspace, "public")) ?? false;
  const owner = previewConfig(workspace);
  if (!owner || (fallback && owner.directory !== workspace) || !canLoadConfig(vite)) return fallback;
  const loaded = await vite.loadConfigFromFile(
    { command: "serve", mode: "development", isSsrBuild: false, isPreview: false },
    owner.file,
    owner.directory,
    "silent",
    undefined,
    "native",
  ).catch(() => null);
  if (!loaded) return fallback;
  const { root: appRoot = ".", publicDir = "public" } = loaded.config;
  if (typeof appRoot !== "string" || typeof publicDir !== "string" || !publicDir) return false;
  const directory = projectDirectory(workspace, path.resolve(owner.directory, appRoot));
  return directory ? projectDirectory(workspace, path.resolve(directory, publicDir)) ?? false : false;
}

export function previewAssetEscapes(publicDir: string | false, requestUrl: string): boolean {
  if (!publicDir) return false;
  let pathname: string;
  try { pathname = decodeURI(requestUrl.split(/[?#]/, 1)[0] ?? ""); } catch { return true; }
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("\\") || pathname.includes("\0")) return true;
  const file = path.resolve(publicDir, "." + pathname);
  if (!containsPath(publicDir, file)) return true;
  return [file, path.join(file, "index")].some((candidate) => {
    const resolved = realPath(candidate);
    return resolved !== undefined && !containsPath(publicDir, resolved);
  });
}
