import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire, SourceMap } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import type * as Compiler from "vibelang/project";
import type { readSpecs } from "vibestack/formal";

export const hash = (text: string) => createHash("sha256").update(text).digest("hex");
export const codeFile = /\.(?:[cm]?[jt]s|[jt]sx|vibex?)$/;
export const isVibe = /\.vibex?$/;
export const testFile = /(?:^|\/)(?:selftest|tests?|__tests__|e2e)\/|\.(?:test|spec)\.[^.]+$/;
export const fixtureFile = /(?:^|\/)fixtures?\//;

export function routeOf(id: string) {
  const name = id.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return "/docs/reference/" + (name.slice(0, 118) || "declaration") + "--" + hash(id).slice(0, 16);
}

export function ruleText(rule: ReturnType<typeof readSpecs>[number]["rules"][number]) {
  return (rule.sentences ?? rule.formal?.clauses.map(({ sentence }) => sentence))?.join("\n").trim() || rule.prose.trim();
}

function referenceInput(file: string) {
  return /^(?:apps|packages|examples|selftest|template)\//.test(file) && (codeFile.test(file)
    || /(?:\.proof\.dfy|\/(?:spec|src\/std)\/.+\.md|\.json|\.yaml)$/.test(file)) || /^(?:tsconfig.*\.json|package\.json|pnpm-(?:lock|workspace)\.yaml)$/.test(file);
}

export interface Diagnostic {
  file: string;
  line?: number;
  severity: "error" | "warning";
  code: string;
  text: string;
}

export function sourceInputs(directory: string) {
  const root = realpathSync(directory);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
  const revision = git("rev-parse", "--verify", "HEAD").trim();
  if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error("Missing reference source revision");
  const inputs = new Map<string, string>();
  for (const row of git("ls-tree", "-rz", revision).split("\0")) {
    const split = row.indexOf("\t");
    const file = row.slice(split + 1);
    if (!referenceInput(file)) continue;
    const entry = row.slice(0, split);
    const [mode, , blob] = entry.split(" ");
    if (!/^100[0-7]{3}$/.test(mode)) throw new Error("Unsupported reference input " + file);
    inputs.set(file, blob);
  }
  const read = (file: string) => {
    const absolute = path.join(root, file);
    if (!inputs.has(file) || !existsSync(absolute) || realpathSync(absolute) !== absolute) throw new Error("Missing or redirected reference source " + file);
    const bytes = readFileSync(absolute);
    const digest = createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
    if (digest !== inputs.get(file)) throw new Error("Stale reference source " + file);
    return bytes.toString("utf8");
  };
  const texts = new Map<string, string>();
  const source = (file: string) => texts.get(file) ?? read(file);
  const check = () => {
    if (git("rev-parse", "HEAD").trim() !== revision) throw new Error("Reference revision changed");
    for (const file of git("ls-files", "--cached", "--others", "--exclude-standard", "-z").split("\0")) {
      if (referenceInput(file) && !inputs.has(file)) throw new Error("Unpinned reference input " + file);
    }
    for (const file of inputs.keys()) texts.set(file, read(file));
  };
  const files = [...inputs.keys()].filter((file) => codeFile.test(file));
  check();
  return { root, revision, inputs, files, source, check, reads: new Set<string>(), extra: new Map<string, string>() };
}

export type Sources = ReturnType<typeof sourceInputs>;
export interface Emission {
  file: string;
  code: string;
  map: SourceMap;
  outputHash: string;
}

type CompilerSources = Pick<Sources, "files" | "inputs" | "source"> & { root?: string; reads?: Set<string>; extra?: Map<string, string> };

export function packageLinks(tree: CompilerSources) {
  const links: [string, string][] = [];
  if (tree.root) {
    for (const file of tree.inputs.keys()) {
      if (!file.endsWith("/package.json") || tree.extra?.has(file) || fixtureFile.test(file)) continue;
      const pkg = JSON.parse(tree.source(file)) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
      const dir = path.dirname(file);
      for (const [id, spec] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
        if (!/^(?:@[\w.-]+\/)?[\w.-]+$/.test(id) || id === "..") throw new Error("Invalid dependency " + id);
        const location = path.join(dir, "node_modules", id);
        const installed = path.join(tree.root, location);
        if (!existsSync(installed)) continue;
        const target = realpathSync(installed);
        const name = path.relative(tree.root, target);
        links.push([location, spec.startsWith("workspace:") && tree.inputs.has(name + "/package.json") && id !== "vibestack" ? name : target]);
      }
    }
  }
  return links;
}

type CachedEmission = Omit<Emission, "map"> & { map: ConstructorParameters<typeof SourceMap>[0] };
export interface Compilation {
  key: string;
  reads: string[];
  fingerprint: string;
  diagnostics: Diagnostic[];
  outputs: [string, CachedEmission][];
}

interface CompilerCache {
  salt: string;
  read: (project: string) => Compilation | undefined;
  save: (project: string, value: Compilation) => void;
  fingerprint: (reads: string[]) => string;
}

export function referenceCompiler(installed: NodeJS.Require) {
  const native = (installed("vibelang/binary") as { resolveNativeBinary(): string | undefined }).resolveNativeBinary();
  if (!native) throw new Error("No Vibe compiler for reference");
  const env = { ...process.env, VIBELANG_FORMAT_NODE: process.execPath, VIBELANG_FORMAT_MODULE: installed.resolve("vibelang/format") };
  const run = (cwd: string, args: string[], maxBuffer: number) => spawnSync(native, args, { cwd, env, encoding: "utf8", maxBuffer });
  return { native, run, project: installed("vibelang/project") as typeof Compiler };
}

export function vibeMapSource(sources: readonly (string | null)[]): string | undefined {
  const [source] = sources;
  return sources.length === 1 && typeof source === "string" && isVibe.test(source) ? source : undefined;
}

export function compileVibe(tree: CompilerSources, diagnostics: Diagnostic[], cache?: CompilerCache) {
  const { files, inputs } = tree;
  const root = path.resolve(import.meta.dirname, "../../../..");
  const installed = createRequire(path.join(root, "packages/vibestack/package.json"));
  const compiler = referenceCompiler(installed);
  const emissions = new Map<string, Emission>();
  const projects = new Set<string>();
  const sources = new Set(files.filter((file) => isVibe.test(file)));
  for (const file of sources) {
    let dir = path.posix.dirname(file);
    while (dir !== "." && !inputs.has(path.posix.join(dir, "tsconfig.json"))) dir = path.posix.dirname(dir);
    if (inputs.has(path.posix.join(dir, "tsconfig.json"))) projects.add(path.posix.join(dir, "tsconfig.json"));
    else diagnostics.push({ file, severity: "error", code: "project", text: "No owning Vibe project" });
  }
  using workspace = mkdtempDisposableSync(path.join(realpathSync(tmpdir()), "vibe-sources-"));
  const mirror = workspace.path;
  const links = packageLinks(tree);
  const stage = () => {
    for (const file of inputs.keys()) {
      const dest = path.join(mirror, file);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, tree.source(file));
    }
    for (const [location, target] of links) {
      const dest = path.join(mirror, location);
      mkdirSync(path.dirname(dest), { recursive: true });
      symlinkSync(path.resolve(mirror, target), dest, "dir");
    }
  };
  let compiled = 0;
  const merge = (key: string, output: Emission) => {
    if (emissions.has(key) && emissions.get(key)?.outputHash !== output.outputHash) throw new Error("Ambiguous Vibe emission " + key);
    emissions.set(key, output);
  };
  for (const project of projects) {
    const dir = path.dirname(project);
    const local = (file: string) => dir === "." || file.startsWith(dir + path.sep);
    const key = cache ? hash(JSON.stringify([cache.salt, project,
      [...inputs].filter(([file]) => local(file) && (codeFile.test(file) || file.endsWith(".json")) ||
        /(?:^|\/)tsconfig[^/]*\.json$/.test(file) && (path.dirname(file) === "." || project.startsWith(path.dirname(file) + "/"))),
      links.filter(([file]) => local(file)),
    ])) : "";
    const prior = cache?.read(project);
    if (prior && prior.key === key && cache?.fingerprint(prior.reads) === prior.fingerprint) {
      for (const file of prior.reads) tree.reads?.add(file);
      diagnostics.push(...prior.diagnostics);
      for (const [name, output] of prior.outputs) merge(name, { ...output, map: new SourceMap(output.map) });
      continue;
    }
    if (!compiled) stage();
    compiled++;
    const reads = new Set<string>();
    const outputs: Compilation["outputs"] = [];
    const start = diagnostics.length;
    using temporary = mkdtempDisposableSync(path.join(tmpdir(), "vibe-reference-"));
    const out = temporary.path;
    const run = compiler.run(root, ["--project", path.join(mirror, project), "--project-emit", "--pretty", "false",
      ...(cache ? ["--traceResolution"] : []), "--listFiles", "--declaration", "--declarationMap", "--sourceMap", "--inlineSources", "--noEmit", "false", "--noEmitOnError", "false",
      "--incremental", "false", "--composite", "false", "--outDir", out, "--declarationDir", out, "--rootDir", mirror,
      "--rewriteRelativeImportExtensions", "true"], 1 << 27);
    if (run.error || run.signal) throw run.error ?? new Error("Vibe compilation interrupted");
    const remember = (file: string) => {
      if (file.startsWith(out + path.sep)) return;
      if (file.startsWith(mirror + path.sep)) {
        const relative = path.relative(mirror, file);
        if (!tree.root || local(relative) && !relative.includes("node_modules/")) return;
        file = path.join(tree.root, relative);
      }
      reads.add(file);
      tree.reads?.add(file);
    };
    if (cache) for (const [, paths] of run.stdout.matchAll(/'(\/[^'\n]+)'/g)) {
      for (const file of paths.split(/,\s*(?=\/)/)) remember(file);
    }
    const messages = run.stdout.split("\n").filter((line) => {
      if (line.startsWith("bundled:///")) return false;
      if (!path.isAbsolute(line) || !existsSync(line)) return true;
      remember(line);
      return false;
    });
    const parsed = compiler.project.parseOutput(messages.join("\n") + "\n" + run.stderr, root);
    if (run.status && !parsed.diagnostics.length) throw new Error("Cannot compile " + project + ": " + run.stderr.slice(0, 300));
    for (const d of parsed.diagnostics) diagnostics.push({
      file: d.file ? path.relative(mirror, d.file).replaceAll("\\", "/") : project,
      line: d.line, severity: d.category, code: d.code, text: d.text.replaceAll(mirror + path.sep, "").replaceAll(root + path.sep, "").replaceAll(out, "<output>"),
    });
    for (const name of readdirSync(out, { recursive: true, encoding: "utf8" }).sort()) {
      if (!/\.(?:d\.ts|jsx?)\.map$/.test(name)) continue;
      const dest = path.join(out, name);
      const payload = JSON.parse(readFileSync(dest, "utf8")) as ConstructorParameters<typeof SourceMap>[0];
      const source = vibeMapSource(payload.sources);
      if (!source) continue;
      const absolute = path.resolve(path.dirname(dest), payload.sourceRoot ?? "", source);
      const file = path.relative(mirror, absolute).replaceAll("\\", "/");
      if ((!sources.has(file) && !tree.extra?.has(file)) || !name.replaceAll("\\", "/").startsWith(file.replace(isVibe, "."))) continue;
      const declaration = name.endsWith(".d.ts.map");
      const base = name.replaceAll("\\", "/").replace(/\.(?:d\.ts|jsx?)\.map$/, "");
      if (base !== file.replace(isVibe, "") && !base.startsWith(file + ".")) continue;
      const key = (base.startsWith(file + ".") ? base : file) + (declaration ? ".d.ts" : ".js");
      const code = readFileSync(dest.slice(0, -4), "utf8");
      const outputHash = hash(JSON.stringify([code, payload.mappings, tree.source(file)]));
      merge(key, { file, code, outputHash, map: new SourceMap(payload) });
      if (cache) outputs.push([key, { file, code, outputHash, map: { ...payload, sources: [file], sourceRoot: "" } }]);
    }
    if (cache) {
      const files = [...reads].sort();
      cache.save(project, { key, outputs, diagnostics: diagnostics.slice(start), reads: files, fingerprint: cache.fingerprint(files) });
    }
  }
  for (const file of sources) if (!emissions.has(file + ".d.ts")) {
    diagnostics.push({ file, severity: "error", code: "declaration", text: "No mapped compiler declaration" });
  }
  return { emissions, projects: compiled, version: (JSON.parse(readFileSync(installed.resolve("vibelang/package.json"), "utf8")) as { version: string }).version };
}
