import fs from "node:fs";
import path from "node:path";
import { fileDigestIfExists, digest } from "../util.ts";

const excluded = new Set(["node_modules", "dist", "target", "build", "coverage", "storybook-static", "__pycache__"]);
const nonSource = /(?:^|\/)(?:gen|generated|cache)\/|\.(?:avif|bmp|gif|ico|jpe?g|mp[34]|pdf|png|ttf|wasm|web[mp]|woff2?|zip|gz|tgz|pem|key|p12|pfx)$/i;
const textInput = /\.(?:[cm]?[jt]sx?|vibex?|css|html?|mdx?|jsonc?|toml|ya?ml|lock|qnt|dfy|sol|rs|py|swift|kt|java|gradle|txt|svg|vue|svelte)$/i;

export function projectInputs(root: string) {
  const candidates: string[] = [];
  const ignores: string[] = [];
  const files: Record<string, string> = Object.create(null);
  const directories: Record<string, string[]> = Object.create(null);
  const links: Record<string, string> = Object.create(null);
  const visit = (dir: string) => {
    const entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true })
      .filter((entry) => (!entry.name.startsWith(".") || entry.name === ".gitignore" && !entry.isDirectory()) && !(entry.isDirectory() && excluded.has(entry.name)))
      .sort((a, b) => a.name < b.name ? -1 : Number(a.name > b.name));
    directories[dir || "."] = entries.map((entry) => entry.name);
    for (const entry of entries) {
      const name = path.posix.join(dir, entry.name);
      const abs = path.join(root, name);
      if (entry.name === ".gitignore") {
        if (entry.isFile()) ignores.push(name);
        else links[name] = "external-or-missing";
      } else if (entry.isDirectory()) visit(name);
      else if (entry.isSymbolicLink()) {
        const target = fs.statSync(abs, { throwIfNoEntry: false });
        const relative = target && path.relative(root, fs.realpathSync(abs)).replaceAll("\\", "/");
        links[name] = !relative || relative.startsWith("../") || path.isAbsolute(relative) ? "external-or-missing" : relative;
      } else if (entry.isFile()) {
        if (textInput.test(name)) files[name] = fileDigestIfExists(abs);
        else if (!nonSource.test(name)) candidates.push(name);
      }
    }
  };
  visit("");
  if (candidates.length || ignores.length) for (const file of Object.keys(files)) {
    if (!file.endsWith(".css")) continue;
    const source = stripComments(fs.readFileSync(path.join(root, file), "utf8"));
    const { member, controls } = styleSources(file, source);
    for (const name of candidates) if (member(name)) files[name] ??= fileDigestIfExists(path.join(root, name));
    if (ignores.length) {
      const members = Object.keys(files).filter(member);
      for (const name of ignores) if (controls(name, members)) files[name] ??= fileDigestIfExists(path.join(root, name));
    }
  }
  return { directories, files, links };
}

export type Inputs = ReturnType<typeof projectInputs>;

const stripComments = (text: string) => text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\//g, (part) => part.startsWith("/") ? "" : part);

function styleSources(file: string, source: string) {
  const directives: string[] = [];
  const unknown: string[] = [];
  const implicit = [...source.matchAll(/@(tailwind|import)\s+([^;]+)/g)].some(([, kind, raw]) => {
    const utilities = kind === "tailwind" ? /^utilities\b/.test(raw)
      : /^(?:url\(\s*)?["']?tailwindcss(?:\/(?:index|utilities)(?:\.css)?)?(?=["')\s]|$)/.test(raw);
    return utilities && !/\bsource\s*\(/.test(raw);
  });
  const includes: string[] = implicit ? ["."] : [];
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
  const member = (name: string) => !name.endsWith(".css") && path.posix.basename(name) !== ".gitignore" &&
    includes.some((pattern) => matches(name, pattern)) && !excludes.some((pattern) => matches(name, pattern));
  const roots = includes.map((name) => name.replace(/(?:^|\/)\*\*(?:\/\*)?$/, "") || ".");
  const controls = (name: string, members: string[]) => {
    if (path.posix.basename(name) !== ".gitignore") return false;
    const dir = path.posix.dirname(name);
    return roots.some((root) => matches(dir, root)) && members.some((file) => matches(file, dir));
  };
  return { directives, member, controls, unknown };
}

export function styleInputs(file: string, text: string, inputs: Inputs, resolve: (name: string) => readonly string[]) {
  const source = stripComments(text);
  const { directives, member, controls, unknown } = styleSources(file, source);
  const members = Object.keys(inputs.files).filter(member);
  for (const name of Object.keys(inputs.files)) if (controls(name, members)) members.push(name);
  for (const [name, target] of Object.entries(inputs.links)) {
    if (controls(name, members) || member(name) && !members.includes(target)) unknown.push(name);
  }
  const imports = new Set<string>();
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
  return { imports: [...imports].sort(), tokens, directives, members, unknown };
}

export type Style = ReturnType<typeof styleInputs>;
