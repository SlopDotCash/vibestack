import fs from "node:fs";
import path from "node:path";
import { fileDigestIfExists, digest } from "../util.ts";

const excluded = new Set(["node_modules", "dist", "target", "build", "coverage", "storybook-static", "__pycache__"]);
const textInput = /\.(?:[cm]?[jt]sx?|vibex?|css|html?|mdx?|jsonc?|toml|ya?ml|lock|qnt|dfy|sol|rs|py|swift|kt|java|gradle|txt|svg|vue|svelte)$/i;

export function projectInputs(root: string) {
  const files: Record<string, string> = Object.create(null);
  const directories: Record<string, string[]> = Object.create(null);
  const links: Record<string, string> = Object.create(null);
  const visit = (dir: string) => {
    const entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true })
      .filter((entry) => !entry.name.startsWith(".") && !(entry.isDirectory() && excluded.has(entry.name)))
      .sort((a, b) => a.name < b.name ? -1 : Number(a.name > b.name));
    directories[dir || "."] = entries.map((entry) => entry.name);
    for (const entry of entries) {
      const name = path.posix.join(dir, entry.name);
      const abs = path.join(root, name);
      if (entry.isDirectory()) visit(name);
      else if (entry.isSymbolicLink()) {
        const target = fs.statSync(abs, { throwIfNoEntry: false });
        const relative = target && path.relative(root, fs.realpathSync(abs)).replaceAll("\\", "/");
        links[name] = !relative || relative.startsWith("../") || path.isAbsolute(relative) ? "external-or-missing" : relative;
      } else if (entry.isFile() && textInput.test(name)) files[name] = fileDigestIfExists(abs);
    }
  };
  visit("");
  return { directories, files, links };
}

export type Inputs = ReturnType<typeof projectInputs>;

export function styleInputs(file: string, text: string, inputs: Inputs, resolve: (name: string) => readonly string[]) {
  const source = text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\//g, (part) => part.startsWith("/") ? "" : part);
  const imports = new Set<string>();
  const unknown: string[] = [];
  const directives: string[] = [];
  const tokens = [...source.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+)/g)].map(([, name, value]) => [name, digest(value.trim())]);
  for (const [, raw] of source.matchAll(/@(?:import|reference|plugin|config)\s+([^;]+)/g)) {
    const name = /^(?:url\(\s*)?(?:["']([^"']+)["']|([^)\s]+))/.exec(raw);
    const specifier = name?.[1] ?? name?.[2];
    if (!specifier) { unknown.push(raw); continue; }
    const resolved = resolve(specifier);
    if (!resolved.length && !/^tailwindcss(?:\/|$)/.test(specifier)) unknown.push(specifier);
    for (const target of resolved) imports.add(target);
  }
  if (/(?:^|\/)generated\/(?:tokens|theme)\.css$/.test(file)) {
    const tokens = path.posix.join(path.posix.dirname(file), "../tokens.json");
    if (Object.hasOwn(inputs.files, tokens)) imports.add(tokens);
  }
  const includes: string[] = [];
  const excludes: string[] = [];
  for (const [, raw] of source.matchAll(/@source\s+([^;]+)/g)) directives.push(raw);
  for (const [, name] of source.matchAll(/\bsource\(\s*(["'][^"']+["'])\s*\)/g)) directives.push(name);
  for (const directive of directives) {
    if (/^(?:not\s+)?inline\(/.test(directive)) continue;
    const match = /^(not\s+)?["']([^"']+)["']\s*$/.exec(directive);
    if (!match) { unknown.push(directive); continue; }
    const pattern = path.posix.normalize(path.posix.join(path.posix.dirname(file), match[2])).replace(/\/$/, "") || ".";
    if (/^\.\.(?:\/|$)/.test(pattern) || path.isAbsolute(match[2])) { unknown.push(directive); continue; }
    (match[1] ? excludes : includes).push(pattern);
  }
  const matches = (name: string, pattern: string) => pattern === "." || name.startsWith(pattern + "/") || path.matchesGlob(name, pattern);
  const members = includes.length ? Object.keys(inputs.files).filter((name) => !name.endsWith(".css") &&
    includes.some((pattern) => matches(name, pattern)) && !excludes.some((pattern) => matches(name, pattern))) : [];
  return { imports: [...imports].sort(), tokens, directives, members, unknown };
}

export type Style = ReturnType<typeof styleInputs>;
