import fs from "node:fs";
import path from "node:path";
import { GENERATED_AGENT_DIRECTORIES, IN_REPO_WORKTREES, SKILL_ROOT } from "../skill-links.ts";
import { fileDigestIfExists, digest, parsedSourceFile, tsApi } from "../util.ts";

const excluded = new Set(["node_modules", "dist", "target", "build", "coverage", "storybook-static", "__pycache__"]);
const nonSource = /\.(?:avif|bmp|gif|ico|jpe?g|mp[34]|pdf|png|ttf|wasm|web[mp]|woff2?|zip|gz|tgz|pem|key|p12|pfx)$/i;
const privateName = /^(?:node_modules|\.git|\.studio|\.vibe|\.turbo|\.lemmascript|\.DS_Store|\.env(?:\..*)?)$/i;
const visibleDot = new Set([".github", ".storybook", ".nvmrc"]);
const agentInputs = new Set([path.posix.dirname(SKILL_ROOT), ".agents/.vibestack-manifest.json", ...GENERATED_AGENT_DIRECTORIES]);
const worktrees = new Set<string>(Object.values(IN_REPO_WORKTREES));
const textInput = /\.(?:[cm]?[jt]sx?|vibex?|css|html?|mdx?|jsonc?|toml|ya?ml|lock|qnt|dfy|sol|rs|py|swift|kt|java|gradle|txt|svg|vue|svelte)$/i;

const ignoreControl = (name: string) => name === ".gitignore" || name === ".ignore";

function transient(name: string) {
  return /^gen\/traces\/.+\.(?:json|qnt)$/.test(name)
    || /^gen\/proof\/[^/]+\.log$/.test(name)
    || /^gen\/proof\/[^/]+\/(?:audit|verify|isolated|alone)\/proof_lib\.doo$/.test(name)
    || /^gen\/proof\/([^/]+)\/(?:audit|verify)\/\1\.dfy$/.test(name)
    || /^gen\/proof\/([^/]+)\/(isolated|alone)\/\1\.\2\.dfy$/.test(name)
    || /^gen\/proof\/([^/]+)\/(?:gen|check|imported)\/(?:\1\.(?:ts|dfy(?:\.gen)?)|(?:lemmascript|tsconfig)\.json)$/.test(name);
}

function ignoresFolder(rules: string[], name: string) {
  let ignored = false;
  const parts = name.split("/");
  for (const line of rules) {
    const dir = /^(\/?)([\w.-]+)\/ *$/.exec(line);
    if (dir && (dir[1] ? parts[0] === dir[2] : parts.includes(dir[2]))) ignored = true;
    if (line === `/${name}/` && worktrees.has(name)) ignored = true;
    if (line.startsWith("!")) {
      const literal = /^!\/?([\w.-]+)\/? *$/.exec(line);
      if (!literal || parts.includes(literal[1])) ignored = false;
    }
  }
  return ignored;
}

const viteConfig = /(?:^|\/)vite(?:st)?\.config\.[cm]?[jt]s$/;
const traceFolder = /(?:^|\/)(?:test(?:\/[^/]+)*|generated\/stories)\/__traces__$/;
const browserTraces = (dir: string) => traceFolder.test(path.posix.dirname(dir)) && /\.browser\.test\.(?:tsx?|vibe)$/.test(dir);

function defaultScanRoot(root: string, file: string, links: Record<string, string>) {
  if (!viteConfig.test(file)) return true;
  const ts = tsApi();
  const source = parsedSourceFile(file, fs.readFileSync(path.join(root, file), "utf8"));
  const value = source.statements.find(ts.isExportAssignment)?.expression;
  if (!value) return false;
  const config = ts.isCallExpression(value) && ts.isIdentifier(value.expression) && ["defineConfig", "project"].includes(value.expression.text)
    ? value.arguments[0] : value;
  if (!config) return false;
  if (!ts.isObjectLiteralExpression(config)) {
    return path.posix.basename(file).startsWith("vitest.") && ts.isArrowFunction(config)
      && /\bproject\(\{\s*root:\s*import\.meta\.dirname\s*[,}]/.test(source.text) && !/\broot\b/.test(config.getText(source));
  }
  return config.properties.every((prop) => {
    if (ts.isShorthandPropertyAssignment(prop)) return prop.name.text !== "root" || /\bconst root = import\.meta\.dirname;/.test(source.text);
    if (!ts.isPropertyAssignment(prop) || !(ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name))) return false;
    if (prop.name.text !== "root" || prop.initializer.getText(source) === "import.meta.dirname") return true;
    if (!ts.isStringLiteral(prop.initializer) || !/^(?:\.\/)?src(?:\/[\w-]+)*$/.test(prop.initializer.text)) return false;
    const base = path.posix.join(path.posix.dirname(file), prop.initializer.text);
    return !Object.keys(links).some((link) => base === link || base.startsWith(link + "/"));
  });
}

export type Inputs = {
  directories: Record<string, string[]>;
  files: Record<string, string>;
  links: Record<string, string>;
  omitted: Record<string, boolean>;
  ignoreScratch: boolean;
};

export function projectInputs(root: string): Inputs {
  const candidates: string[] = [];
  const ignores: string[] = [];
  const files: Record<string, string> = Object.create(null);
  const directories: Record<string, string[]> = Object.create(null);
  const links: Record<string, string> = Object.create(null);
  const omitted: Record<string, boolean> = Object.create(null);
  const visit = (dir: string) => {
    const entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true })
      .sort((a, b) => a.name < b.name ? -1 : Number(a.name > b.name))
      .filter((entry) => {
        if (entry.name === ".spec-cache") return false;
        if (!dir && entry.name === ".cache" && entry.isDirectory() && fs.readdirSync(path.join(root, entry.name)).every((name) => name === "qa")) return false;
        const name = path.posix.join(dir, entry.name);
        const hidden = entry.name.startsWith(".") && !visibleDot.has(entry.name) && !ignoreControl(entry.name) && !agentInputs.has(name);
        if (!hidden && !worktrees.has(name) && !(entry.isDirectory() && (excluded.has(entry.name) || ignoreControl(entry.name)))) return true;
        omitted[name] = privateName.test(entry.name);
        return false;
      });
    const names: string[] = [];
    directories[dir || "."] = names;
    const traces = browserTraces(dir);
    for (const entry of entries) {
      if (traces && entry.isFile() && entry.name.endsWith(".trace.zip")) continue;
      const name = path.posix.join(dir, entry.name);
      const abs = path.join(root, name);
      if (ignoreControl(entry.name)) {
        if (entry.isFile()) ignores.push(name);
        else links[name] = "external-or-missing";
      } else if (entry.isDirectory()) {
        visit(name);
        if (!directories[name].length && (traceFolder.test(name) || browserTraces(name))) {
          delete directories[name];
          continue;
        }
      } else if (entry.isSymbolicLink()) {
        let relative: string;
        try { relative = path.relative(root, fs.realpathSync.native(abs)).replaceAll("\\", "/"); }
        catch { relative = ""; }
        links[name] = !relative || relative === ".." || relative.startsWith("../") || path.isAbsolute(relative) ? "external-or-missing" : relative;
      } else if (entry.isFile()) {
        if (textInput.test(name)) files[name] = fileDigestIfExists(abs);
        else if (!nonSource.test(name)) candidates.push(name);
      }
      names.push(entry.name);
    }
  };
  visit("");
  const styles = Object.keys(files).filter((name) => name.endsWith(".css"));
  if (styles.length) for (let dir = path.dirname(root); ; dir = path.dirname(dir)) {
    const file = path.join(dir, ".ignore");
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (stat) {
      const name = path.relative(root, file).replaceAll("\\", "/");
      if (stat.isFile()) ignores.push(name);
      else links[name] = "external-or-missing";
    }
    if (dir === path.dirname(dir)) break;
  }
  const rules = ignores.includes(".gitignore") && ![...ignores, ...Object.keys(links)].some((name) => path.posix.basename(name) === ".ignore")
    ? fs.readFileSync(path.join(root, ".gitignore"), "utf8").split(/\r?\n/) : [];
  for (const name of Object.keys(omitted)) omitted[name] ||= ignoresFolder(rules, name);
  let scansGenerated = false;
  if (candidates.length || ignores.length) for (const file of styles) {
    const source = stripComments(fs.readFileSync(path.join(root, file), "utf8"));
    const { member, controls, includesGenerated } = styleSources(file, source, { directories, files, links, omitted, ignoreScratch: false });
    scansGenerated ||= includesGenerated;
    for (const name of candidates) if (member(name)) files[name] ??= fileDigestIfExists(path.join(root, name));
    if (ignores.length) {
      const members = Object.keys(files).filter(member);
      for (const name of ignores) {
        if (controls(name, members, () => fs.readFileSync(path.join(root, name), "utf8"))) files[name] ??= fileDigestIfExists(path.join(root, name));
      }
    }
  }
  const ignoreScratch = !scansGenerated && files["gen/package.json"] === digest('{"type":"module"}\n') && Object.hasOwn(files, ".gitignore")
    && !Object.entries(directories).some(([dir, names]) => (dir === "gen" || dir.startsWith("gen/")) &&
      names.some((name) => ignoreControl(name) || viteConfig.test(name) || name === "index.html" || dir !== "gen" && name === "package.json"))
    && !Object.keys(links).some((name) => viteConfig.test(name) || name.startsWith("gen/"))
    && Object.keys(files).every((name) => defaultScanRoot(root, name, links))
    && ignoresFolder(rules, "gen");
  return { directories, files, links, omitted, ignoreScratch };
}

const stripComments = (text: string) => text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\//g, (part) => part.startsWith("/") ? "" : part);

function ignorePattern(line: string, files: Set<string>, folders: Set<string>) {
  if (!line || line.startsWith("#")) return false;
  if (!/^!?\/?[\w.*-]+(?:\/[\w.*-]+)*\/?$/.test(line)) return true;
  const raw = line.replace(/^!/, "").replace(/\/$/, "");
  const pattern = raw.replace(/^\//, "");
  const matches = (name: string) => path.matchesGlob(raw.includes("/") ? name : path.posix.basename(name), pattern);
  return [...folders].some(matches) || !line.endsWith("/") && [...files].some(matches);
}

function styleSources(file: string, source: string, { directories, files, links, omitted, ignoreScratch }: Inputs) {
  const directives: string[] = [];
  const unknown: string[] = [];
  const implicit = [...source.matchAll(/@(tailwind|import)\s+([^;]+)/g)].some(([, kind, raw]) => {
    const utilities = kind === "tailwind" ? /^utilities\b/.test(raw)
      : /^(?:url\(\s*)?["']?tailwindcss(?:\/(?:index|utilities)(?:\.css)?)?(?=["')\s]|$)/.test(raw);
    return utilities && !/\bsource\s*\(/.test(raw);
  });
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
    if (!match[1] && (pattern.split("/").includes(".spec-cache") || /^\.cache\/qa(?:\/|$)/.test(pattern))) unknown.push(directive);
    (match[1] ? excludes : includes).push(pattern);
  }
  const matches = (name: string, pattern: string) => pattern === "." || name.startsWith(pattern + "/") || path.matchesGlob(name, pattern);
  const literalRoot = (pattern: string) => pattern.replace(/(?:^|\/)[^/]*[*?{[(].*$/, "") || ".";
  const fold = (name: string) => process.platform === "darwin" || process.platform === "win32" ? name.normalize().toLowerCase() : name;
  const prefixes = includes.map((pattern) => fold(literalRoot(pattern)));
  const overlaps = (name: string) => prefixes.some((prefix) => prefix === "." || prefix === name || prefix.startsWith(name + "/") || name.startsWith(prefix + "/"));
  const aliases: string[] = [];
  for (const [name, target] of Object.entries(links)) {
    const skill = target === SKILL_ROOT || target.startsWith(SKILL_ROOT + "/");
    if (!overlaps(fold(name)) && !(implicit && skill)) continue;
    if (Object.hasOwn(directories, target)) {
      if (Object.keys(links).some((other) => other.startsWith(target + "/"))) unknown.push(name);
      else aliases.push(name);
    } else if (!Object.hasOwn(files, target)) unknown.push(name);
  }
  const blocked = (name: string, ignored: boolean) => {
    if (excludes.some((pattern) => matches(name, pattern))) return false;
    if (privateName.test(path.posix.basename(name))) return includes.some((pattern) => path.matchesGlob(fold(name), fold(pattern)) || fold(pattern).startsWith(fold(name) + "/"));
    return implicit && !ignored || overlaps(fold(name));
  };
  for (const [name, ignored] of Object.entries(omitted)) {
    if (blocked(name, ignored) || aliases.some((link) => name.startsWith(links[link] + "/") && blocked(link + name.slice(links[link].length), true))) unknown.push(name);
  }
  const includesGenerated = unknown.length > 0 || aliases.some((name) => matches(links[name], "gen")) || includes.some((pattern) => {
    const first = pattern.split("/")[0];
    return first === "." || first.toLowerCase() === "gen" || !/^[\w.-]+$/.test(first);
  });
  const positive = (name: string, pattern: string) => matches(name, pattern)
    || pattern.includes("{") && path.matchesGlob(name, pattern + "/**/*");
  const included = (name: string) => includes.some((pattern) => positive(name, pattern)
    || (name !== fold(name) || pattern !== fold(pattern)) && positive(fold(name), fold(pattern)));
  const member = (name: string) => !name.endsWith(".css") && !ignoreControl(path.posix.basename(name)) && (
    (implicit && !(ignoreScratch && transient(name)) || included(name)) && !excludes.some((pattern) => matches(name, pattern))
    || aliases.some((link) => name.startsWith(links[link] + "/") && (implicit || included(link + name.slice(links[link].length)))));
  const roots = includes.map((name) => name.replace(/(?:^|\/)\*\*(?:\/\*)?$/, "") || ".");
  const controls = (name: string, members: string[], read?: () => string) => {
    if (path.posix.basename(name) === ".ignore") return implicit || includes.length > 0;
    if (path.posix.basename(name) !== ".gitignore") return false;
    const dir = path.posix.dirname(name);
    if (implicit && dir === "." || aliases.some((link) => matches(link, dir) || matches(links[link], dir) || matches(dir, links[link]))) return true;
    if (!members.some((file) => matches(file, dir))) return false;
    if (implicit || members.some((member) => !includes.some((pattern) => matches(member, pattern)))) return true;
    const files = new Set<string>();
    const folders = new Set<string>();
    for (const root of roots) {
      const prefix = literalRoot(root);
      for (const member of members) {
        if (member === root || !matches(member, dir) || !matches(member, root)) continue;
        if (prefix === root) files.add(path.posix.relative(dir, member));
        for (let parent = path.posix.dirname(member); parent !== dir && parent !== prefix && parent !== "."; parent = path.posix.dirname(parent)) {
          folders.add(path.posix.relative(dir, parent));
        }
      }
    }
    return (files.size > 0 || folders.size > 0) && (!read || read().split(/\r?\n/).some((line) => ignorePattern(line, files, folders)));
  };
  return { directives, member, controls, unknown, includesGenerated, aliases };
}

export function styleInputs(file: string, text: string, inputs: Inputs, resolve: (name: string) => readonly string[]) {
  const source = stripComments(text);
  const { directives, member, controls, unknown, aliases } = styleSources(file, source, inputs);
  const members = Object.keys(inputs.files).filter(member);
  for (const name of Object.keys(inputs.files)) if (controls(name, members)) members.push(name);
  for (const [name, target] of Object.entries(inputs.links)) {
    if (controls(name, members) || member(name) && !members.includes(target) && !aliases.includes(name)) unknown.push(name);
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
  return { imports: [...imports].sort(), tokens, directives, members, unknown, aliases };
}

export type Style = ReturnType<typeof styleInputs>;
