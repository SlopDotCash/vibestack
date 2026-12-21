import path from "node:path";
import { compilerCache, environment, projectInputs, dependencyKey, projectKey, readCache, saveCache, withGenerated, type GeneratedInput, type ReferenceContext } from "./reference-context.ts";
import ts from "typescript";
import { contractBindings, readSpecs } from "vibestack/formal";
import { indexedRequirements } from "vibestack/qa";
import { GITHUB_URL } from "../links.ts";
import { codeFile, compileVibe, fixtureFile, hash, isVibe, routeOf, ruleText, testFile, type Diagnostic, type Emission, type Sources } from "./reference-inputs.ts";

export interface Origin {
  file: string;
  line: number;
  end: number;
  url: string;
}

export interface Declaration {
  id: string;
  name: string;
  route: string;
  source: Origin;
  owner: string;
  kind: string;
  signature: string;
  summary?: string;
  hash: string;
  contracts: string[];
  proof?: Origin;
  dependencies: string[];
  consumers?: string[];
  unknown: string[];
  tests: Origin[];
  rule?: { id: string; hash: string; assumptions: string[]; heading: string; story: string };
  generated?: string[];
  evidence: "unknown";
}

export interface ReferenceHistory {
  routes: Record<string, string>;
  renamed?: Record<string, string>;
}

export interface ReferenceFile {
  owner: string;
  kind: "source" | "test" | "fixture" | "configuration" | "model";
  hash: string;
  emissions: Record<string, string>;
  exports: Record<string, string>;
  diagnostics: number[];
}

export interface ReferenceManifest {
  revision: string;
  tools: { typescript: string; vibelang: string };
  digest: string;
  files: Record<string, ReferenceFile>;
  declarations: Record<string, Declaration>;
  routes: Record<string, string>;
  redirects: Record<string, string>;
  diagnostics: Diagnostic[];
  generation?: { generator: string; inputs: string; outputs: Record<string, GeneratedInput> };
}

const dictionary = <T>(): Record<string, T> => Object.create(null) as Record<string, T>;
const normalized = (file: string) => file.replaceAll("\\", "/");
const relative = (tree: Sources, file: string) => normalized(path.relative(tree.root, file));
export { routeOf };

export function referenceRoutes(items: Declaration[], history?: ReferenceHistory) {
  const routes = dictionary<string>();
  const redirects = dictionary<string>();
  const targets = new Map(items.map((item) => [item.id, item.route]));
  const reserved = new Set(["/docs/reference/checkout"]);
  const reserve = (route: string) => {
    const key = route.toLowerCase();
    if (!/^\/docs\/reference\/[\w-]+$/.test(route) || reserved.has(key)) throw new Error("Invalid or duplicate reference route " + route);
    reserved.add(key);
  };
  for (const item of items) {
    reserve(item.route);
    routes[item.route] = item.id;
  }
  for (const [old, id] of Object.entries(history?.routes ?? {})) {
    const target = targets.get(history?.renamed?.[id] ?? id);
    if (target === old) continue;
    if (!target) throw new Error("No successor for reference " + id);
    reserve(old);
    redirects[old] = target;
  }
  return { routes, redirects };
}

function group(file: string) {
  return file.match(/^examples\/[^/]+\//)?.[0] ?? ".";
}

interface Graph {
  environment: string;
  files: Record<string, string>;
  global: string[];
  linked: string[];
  diagnostics: Diagnostic[];
}

function programOf(tree: Sources, outputs: Map<string, Emission>, graph: Graph, selected?: Set<string>) {
  const { root, files } = tree;
  const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowJs: true, jsx: ts.JsxEmit.ReactJSX, types: ["node"], typeRoots: [path.join(root, "node_modules/@types")],
    target: ts.ScriptTarget.ES2023, noEmit: true, strict: true };
  const host = ts.createCompilerHost(options, true);
  const sources = new Map<string, string>();
  const add = (name: string, text: string) => {
    const file = path.join(root, name);
    sources.set(file, text);
  };
  for (const file of files) if (!isVibe.test(file)) add(file, tree.source(file));
  for (const [file, text] of tree.extra) if (/\.tsx?$/.test(file)) add(file, text);
  for (const [file, output] of outputs) add(file, output.code);
  const exists = host.fileExists.bind(host);
  const read = host.readFile.bind(host);
  const library = host.getSourceFile.bind(host);
  const external = (file: string) => file.includes("/node_modules/") && /(?:\.d\.[cm]?ts|package\.json)$/.test(file);
  const directory = host.directoryExists?.bind(host);
  if (directory) host.directoryExists = (file) => {
    if (file.includes("/node_modules/")) tree.reads.add(file);
    return directory(file);
  };
  host.fileExists = (file) => {
    if (external(file)) tree.reads.add(file);
    return sources.has(file) || external(file) && exists(file);
  };
  host.readFile = (file) => {
    if (sources.has(file)) return sources.get(file);
    if (!external(file)) return;
    const text = read(file);
    if (text !== undefined) tree.reads.add(file);
    return text;
  };
  host.getSourceFile = (file, ...args) => {
    const source = sources.get(file);
    if (source !== undefined) return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    if (!external(file)) return;
    const dep = library(file, ...args);
    if (dep) tree.reads.add(file);
    return dep;
  };
  type Package = { name?: string; exports?: { "."?: unknown }; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
  const packages = new Map<string, Package>();
  const workspaces = new Map<string, string[]>();
  for (const file of tree.inputs.keys()) if (file.endsWith("/package.json") && !tree.extra.has(file) && !fixtureFile.test(file)) {
    const pkg = JSON.parse(tree.source(file)) as Package;
    packages.set(path.join(root, file), pkg);
    const target = pkg.exports?.["."];
    if (pkg.name && typeof target === "string" && target.startsWith("./")) {
      const resolved = path.join(root, path.dirname(file), target);
      if (sources.has(resolved)) workspaces.set(pkg.name, [...workspaces.get(pkg.name) ?? [], resolved]);
    }
  }
  const configs = new Map<string, ts.CompilerOptions>();
  const config = (file: string) => {
    const name = ts.findConfigFile(path.dirname(file), (f) => tree.inputs.has(relative(tree, f)));
    if (!name) return options;
    if (!configs.has(name)) {
      const settings = ts.getParsedCommandLineOfConfigFile(name, {}, {
        ...ts.sys, readDirectory: () => [], onUnRecoverableConfigFileDiagnostic: () => undefined,
        fileExists: (file) => tree.inputs.has(relative(tree, file)),
        readFile: (file) => tree.inputs.has(relative(tree, file)) ? tree.source(relative(tree, file)) : undefined,
      });
      const pkg = ts.findConfigFile(path.dirname(file), (f) => packages.has(f), "package.json");
      const paths = { ...settings?.options.paths };
      const record = pkg ? packages.get(pkg) : undefined;
      for (const [id, spec] of Object.entries({ ...record?.dependencies, ...record?.devDependencies })) {
        const matches = workspaces.get(id);
        if (spec.startsWith("workspace:") && matches?.length === 1 && !paths[id]) paths[id] = matches;
      }
      configs.set(name, { ...options, ...settings?.options, paths });
    }
    return configs.get(name) ?? options;
  };
  host.resolveModuleNameLiterals = (entries, from) => entries.map(({ text }) => {
    const settings = config(from);
    const externalPackage = !text.startsWith(".") && !settings.paths?.[text];
    if (externalPackage && !external(from)) {
      if (!/^react(?:-dom)?(?:\/|$)/.test(text)) return { resolvedModule: undefined };
      const owner = ts.findConfigFile(path.dirname(from), (file) => packages.has(file), "package.json");
      const pkg = owner ? packages.get(owner) : undefined;
      const id = text.split("/").slice(0, text.startsWith("@") ? 2 : 1).join("/");
      if (!owner || !pkg?.dependencies?.[id] && !pkg?.devDependencies?.[id]) return { resolvedModule: undefined };
      if (!exists(path.join(path.dirname(owner), "node_modules", id, "package.json"))) return { resolvedModule: undefined };
    }
    const resolved = ts.resolveModuleName(text, from, settings, host);
    if (resolved.resolvedModule || !text.startsWith(".")) {
      if (resolved.resolvedModule && sources.has(resolved.resolvedModule.resolvedFileName)) {
        const a = group(relative(tree, from));
        const b = group(relative(tree, resolved.resolvedModule.resolvedFileName));
        if (a !== b) graph.linked.push(a, b);
      }
      return resolved;
    }
    const abs = path.resolve(path.dirname(from), text);
    const candidates = /\.vibex?$/.test(text) ? [abs] : [".vibe", ".vibex"].map((ext) => abs.replace(/\.[jt]sx?$/, "") + ext);
    const matches = candidates.map((file) => file + ".d.ts").filter((file) => outputs.has(relative(tree, file)));
    if (matches.length === 1 && group(relative(tree, matches[0])) !== group(relative(tree, from))) {
      graph.linked.push(group(relative(tree, from)), group(relative(tree, matches[0])));
    }
    return matches.length === 1 ? { resolvedModule: { resolvedFileName: matches[0], extension: ts.Extension.Dts } } : resolved;
  });
  const roots = [...sources.keys()].filter((file) => !selected || selected.has(group(relative(tree, file))) || graph.global.includes(relative(tree, file)));
  const program = ts.createProgram(roots, options, host);
  for (const source of program.getSourceFiles()) {
    if (!sources.has(source.fileName)) continue;
    const name = relative(tree, source.fileName);
    const ambient = !ts.isExternalModule(source) || source.referencedFiles.length || source.typeReferenceDirectives.length ||
      source.statements.some((node) => ts.isModuleDeclaration(node) && (ts.isStringLiteral(node.name) || node.flags & ts.NodeFlags.GlobalAugmentation));
    if (ambient && !graph.global.includes(name)) graph.global.push(name);
  }
  return program;
}

function span(node: ts.Node, output?: Emission) {
  const source = node.getSourceFile();
  const line = (pos: number) => {
    const { line, character } = source.getLineAndCharacterOfPosition(pos);
    if (!output) return line + 1;
    const point = output.map.findEntry(line, character);
    return "generatedLine" in point && point.generatedLine === line ? point.originalLine + 1 : undefined;
  };
  const name = (node as ts.NamedDeclaration).name;
  const start = line(name?.getEnd() ?? node.getStart());
  if (!start) return;
  return { line: start, end: Math.max(start, line(node.getEnd()) ?? start) };
}

function annotations(node: ts.Node) {
  const source = node.getSourceFile();
  const comments = new Set<string>();
  const read = (child: ts.Node) => {
    for (const { pos, end } of ts.getLeadingCommentRanges(source.text, child.getFullStart()) ?? []) {
      const text = source.text.slice(pos, end);
      if (text.startsWith("//@")) comments.add(text.slice(3).trim());
    }
    child.forEachChild(read);
  };
  read(ts.isVariableDeclaration(node) ? node.parent.parent : node);
  return [...comments];
}

function signature(node: ts.Declaration, checker: ts.TypeChecker) {
  if (ts.isFunctionDeclaration(node)) {
    if (node.type) return node.getSourceFile().text.slice(node.getStart(), node.type.getEnd()).trim();
    const signature = checker.getSignatureFromDeclaration(node);
    if (signature) return "function " + (node.name?.text ?? "default") + checker.signatureToString(signature, node, ts.TypeFormatFlags.NoTruncation);
  }
  if (ts.isVariableDeclaration(node)) return node.name.getText() + ": " + (node.type?.getText()
    ?? checker.typeToString(checker.getTypeAtLocation(node), node, ts.TypeFormatFlags.NoTruncation));
  if (ts.isClassDeclaration(node)) {
    const shape = node.getSourceFile().statements.find((s) => ts.isTypeAliasDeclaration(s) && s.name.text === node.name?.text + "_shape");
    if (shape && ts.isTypeAliasDeclaration(shape) && node.heritageClauses?.some((h) => h.getText() === "extends " + node.name?.text + "_base")) {
      return "service " + node.name?.text + " " + shape.type.getText();
    }
    return "class " + (node.name?.text ?? "default") + " {\n" + node.members.map((member) => {
      const end = ts.isMethodDeclaration(member) || ts.isConstructorDeclaration(member) ? member.body?.getStart() : undefined;
      return member.getSourceFile().text.slice(member.getStart(), end ?? member.getEnd()).trim();
    }).join("\n") + "\n}";
  }
  return node.getText();
}

function hasOpenType({ kind, signature }: Declaration) {
  if (!/\b(?:any|unknown)\b/.test(signature)) return false;
  const code = kind === "VariableDeclaration" ? "declare const " + signature
    : kind === "Service" ? signature.replace(/^service (\w+) /, "type $1 = ") : signature;
  const open = (node: ts.Node): boolean => node.kind === ts.SyntaxKind.AnyKeyword || node.kind === ts.SyntaxKind.UnknownKeyword
    || ts.forEachChild(node, open) === true;
  const source = ts.createSourceFile("signature.ts", code, ts.ScriptTarget.Latest);
  return !("parseDiagnostics" in source) || !Array.isArray(source.parseDiagnostics) || source.parseDiagnostics.length > 0 || open(source);
}

interface Projection {
  schema: 2;
  key: string;
  reads: string[];
  fingerprint: string;
  graph: Graph;
  data: ReferenceManifest;
}

export function buildReference(base: Sources, history?: ReferenceHistory, context?: ReferenceContext): ReferenceManifest {
  if (!context) return extract(base, history);
  const tree = withGenerated(base, context);
  context.stats.compiled = 0;
  context.stats.hit = false;
  const snapshot = environment(tree);
  const key = projectKey(snapshot, context, history);
  const prior = readCache<Projection>(tree.root, "projection");
  const current = prior?.schema === 2 && prior.fingerprint === dependencyKey(prior.reads) ? prior : undefined;
  if (current) {
    const data = validateReference(current.data, current.data.revision);
    if (data.revision !== tree.revision) {
      for (const item of Object.values(data.declarations)) {
        for (const origin of [item.source, item.proof, ...item.tests]) if (origin) {
          origin.url = origin.url.replace("/blob/" + data.revision + "/", "/blob/" + tree.revision + "/");
        }
      }
      data.revision = tree.revision;
      data.digest = hash(JSON.stringify({ ...data, digest: undefined }));
    }
    tree.check();
    if (current.key === key) {
      context.stats.hit = true;
      return data;
    }
  }
  const graph: Graph = { environment: snapshot, files: {}, global: [], linked: [], diagnostics: [] };
  const data = extract(tree, history, context, graph, current);
  const reads = [...tree.reads].sort();
  if (key !== projectKey(environment(tree), context, history)) throw new Error("Reference dependencies changed");
  saveCache(tree.root, "projection", { schema: 2, key, data, graph, reads, fingerprint: dependencyKey(reads) } satisfies Projection);
  return data;
}

function models(tree: Sources, dir: string, prefix: string, context?: ReferenceContext) {
  const read = () => {
    const base = path.join(tree.root, dir);
    const texts = Object.fromEntries([...tree.inputs.keys()].filter((f) => f.startsWith(prefix) && f.endsWith(".md"))
      .map((f) => [f.slice(dir.length + 1), tree.source(f)]));
    const specs = readSpecs(base, texts);
    return { requirements: indexedRequirements(base, specs), specs: specs.map(({ file, tangled, held, rules }) => ({ file, tangled, held,
      summaries: Object.fromEntries(rules.map((rule) => [rule.key, ruleText(rule)])) })),
      bindings: contractBindings(specs).map(({ file, declaration, mode, rule, selector }) => ({ file, declaration, mode, rule: rule.id, selector })) };
  };
  if (!context) return read();
  const key = hash(JSON.stringify([context.generator, tree.inputs.get("apps/site/src/docs/reference.ts"),
    tree.inputs.get("apps/site/src/docs/reference-inputs.ts"), projectInputs(tree, dir)]));
  const name = "models-" + hash(dir);
  const previous = readCache<{ key: string; data: ReturnType<typeof read> }>(tree.root, name);
  if (previous?.key === key) return previous.data;
  const data = read();
  saveCache(tree.root, name, { key, data });
  return data;
}

type IndexedSymbols = Map<ts.Symbol, { entry: Declaration; nodes: ts.Node[] }>;

function indexedSources(program: ts.Program, tree: Sources, outputs: Map<string, Emission>, files: ReferenceManifest["files"]) {
  type Mapped = { file: ts.SourceFile; name: string; output?: Emission; scope?: string };
  const names = new Map<ts.SourceFile, string>();
  const sources: Mapped[] = [];
  const nested: Mapped[] = [];
  for (const file of program.getSourceFiles()) {
    const key = relative(tree, file.fileName);
    const output = outputs.get(key);
    const name = output?.file ?? key;
    names.set(file, name);
    if (!files[name] || output && !key.endsWith(".d.ts")) continue;
    if (output && key !== name + ".d.ts") nested.push({ file, name, output, scope: key.slice(name.length + 1, -5) });
    else sources.push({ file, name, output });
  }
  return { sources: sources.concat(nested), originFile: (file: ts.SourceFile) => names.get(file) ?? relative(tree, file.fileName) };
}

function bindImplementations(root: string, program: ts.Program, outputs: Map<string, Emission>, items: IndexedSymbols) {
  const checker = program.getTypeChecker();
  const implementations = new Map<ts.Symbol, Declaration>();
  for (const [key, output] of outputs) {
    if (!key.endsWith(".js")) continue;
    const js = program.getSourceFile(path.join(root, key));
    const types = program.getSourceFile(path.join(root, key.slice(0, -3) + ".d.ts"));
    const module = js && checker.getSymbolAtLocation(js);
    const api = types && checker.getSymbolAtLocation(types);
    if (!module || !api) continue;
    const exported = new Map(checker.getExportsOfModule(api).map((symbol) => [symbol.name, items.get(symbol)]));
    for (const symbol of checker.getExportsOfModule(module)) {
      const item = exported.get(symbol.name);
      if (!item) continue;
      for (const node of symbol.declarations ?? []) {
        if (node.getSourceFile() !== js) continue;
        const at = span(node, output);
        if (!at || at.line < item.entry.source.line || at.line > item.entry.source.end) continue;
        item.nodes.push(node);
        implementations.set(symbol, item.entry);
      }
    }
  }
  return implementations;
}

function withConsumers(declarations: Record<string, Declaration>) {
  const ordered = Object.fromEntries(Object.keys(declarations).sort().map((id) => [id, declarations[id]]));
  for (const item of Object.values(ordered)) delete item.consumers;
  for (const item of Object.values(ordered)) {
    for (const id of item.dependencies) (ordered[id].consumers ??= []).push(item.id);
  }
  return ordered;
}

function citations(tree: Sources) {
  const { inputs, revision } = tree;
  const lineCounts = new Map<string, number>();
  return (file: string, line: number, end = line): Origin => {
    if (!inputs.has(file) || line < 1 || end < line) throw new Error("Invalid reference span " + file);
    const count = lineCounts.get(file) ?? tree.source(file).split("\n").length;
    if (end > count) throw new Error("Invalid reference span " + file);
    lineCounts.set(file, count);
    return { file, line, end, url: GITHUB_URL + "/blob/" + revision + "/" + file.split("/").map(encodeURIComponent).join("/") + "#L" + line + (end > line ? "-L" + end : "") };
  };
}

function extract(tree: Sources, history?: ReferenceHistory, context?: ReferenceContext,
  graph: Graph = { environment: "", files: {}, global: [], linked: [], diagnostics: [] }, prior?: Projection): ReferenceManifest {
  const { root, revision, inputs } = tree;
  const diagnostics: Diagnostic[] = [];
  const { emissions: outputs, version, projects: compiled } = compileVibe(tree, diagnostics, context && compilerCache(root));
  if (context) context.stats.compiled = compiled;

  const files = dictionary<ReferenceFile>();
  const declarations = dictionary<Declaration>();
  const owner = (file: string) => {
    let dir = path.posix.dirname(file);
    while (dir !== "." && !inputs.has(dir + "/package.json")) dir = path.posix.dirname(dir);
    return dir;
  };
  const source = citations(tree);
  const register = (file: string, kind: ReferenceFile["kind"]) => {
    files[file] = { kind, hash: hash(tree.source(file)), owner: owner(file), emissions: {}, exports: dictionary<string>(), diagnostics: [] };
  };
  for (const file of tree.files) register(file, fixtureFile.test(file) ? "fixture" : testFile.test(file) ? "test"
    : /\.config\.|\/tsconfig\./.test(file) ? "configuration" : "source");
  for (const [key, emission] of outputs) if (files[emission.file]) files[emission.file].emissions[key] = emission.outputHash;
  const declare = (name: string, kind: string, origin: Origin, text: string, clauses: string[] = []) => {
    const { file } = origin;
    const id = file + "#" + name;
    if (declarations[id]) throw new Error("Ambiguous declaration " + id);
    const proof = file.replace(/\.(?:md|ts)$/, ".proof.dfy");
    const entry: Declaration = { id, name, route: routeOf(id), source: origin, owner: files[file].owner, kind, signature: text,
      contracts: clauses, hash: hash(JSON.stringify([id, files[file].hash, text, clauses])), dependencies: [], unknown: [], tests: [], evidence: "unknown" };
    if (proof !== file && inputs.has(proof)) entry.proof = source(proof, 1, tree.source(proof).trimEnd().split("\n").length);
    files[file].exports[name] = id;
    declarations[id] = entry;
    return entry;
  };
  const generated = new Map<string, string>();
  const bindings = new Map<string, string[]>();
  const library = "packages/vibestack/src";
  const standard = new Map<string, string>();
  const projects = new Set([library, ...[...inputs.keys()].filter((file) => file.endsWith("/spec/index.md")).map((file) => path.posix.dirname(path.posix.dirname(file)))]);
  for (const dir of projects) {
    const prefix = dir + (dir === library ? "/std/" : "/spec/");
    const { specs, requirements, bindings: contracts } = models(tree, dir, prefix, context);
    const model = (file: string) => (file.startsWith("std/") ? library : dir) + "/" + file;
    for (const spec of requirements) {
      const file = model(spec.file);
      const module = specs.find((entry) => entry.file === spec.file);
      if (!module || !inputs.has(file)) throw new Error("Missing model for " + file);
      if (dir === library) standard.set(file, module.tangled);
      else if (spec.file.startsWith("std/")) {
        if (standard.get(file) !== module.tangled) throw new Error("Stale standard model " + file);
        continue;
      }
      register(file, "model");
      if (dir !== library) files[file].owner = path.posix.join(dir, spec.owner);
      const held = module.held.split("\n");
      const lines = module.tangled.split("\n").map((line, i) => line || held[i] || "");
      for (const rule of spec.rules) for (const name of rule.definitions) {
        const match = lines.slice(rule.line - 1).findIndex((line) =>
          /^\s*(?:pure\s+)?(?:def|val|type|const)\s+(\w+)/.exec(line)?.[1] === name);
        const origin = source(file, rule.line + Math.max(0, match));
        const item = declare(name, "Quint", origin, rule.quint);
        item.rule = { id: rule.id, hash: rule.hash, assumptions: rule.assumptions, heading: rule.heading, story: rule.story };
        if (module.summaries[rule.key]) item.summary = module.summaries[rule.key];
        for (const dep of rule.dependencies) {
          const originRule = requirements.find((s) => s.file === dep.file)?.rules.find((r) => r.key === dep.key);
          for (const member of dep.names) {
            const key = member.split("::").at(-1) ?? member;
            const variants = [...originRule?.quint.matchAll(/^\s*type\s+(\w+)\s*=\s*(.+)$/gm) ?? []].filter(([, , rhs]) =>
              /[|(]/.test(rhs) && rhs.split("|").some((value) => /^\s*(\w+)\s*(?:\(|$)/.exec(value)?.[1] === key));
            const bound = originRule?.definitions.includes(key) ? key : variants.length === 1 ? variants[0][1]
              : originRule?.definitions.length === 1 ? originRule.definitions[0] : undefined;
            if (!bound) item.unknown.push(model(dep.file) + "#" + member);
            else item.dependencies.push(model(dep.file) + "#" + bound);
          }
        }
        const id = item.id;
        for (const owner of new Set([dir, path.posix.join(dir, spec.owner)])) generated.set(owner + "/gen/" + spec.name + "#" + name, id);
      }
    }
    for (const binding of contracts) {
      const id = dir + "/" + binding.file + "#" + binding.declaration;
      const list = bindings.get(id) ?? [];
      list.push(binding.mode + " " + binding.rule + "#" + binding.selector);
      bindings.set(id, list);
    }
  }
  for (const item of Object.values(declarations)) {
    item.dependencies = [...new Set(item.dependencies)].sort().filter((target) => {
      if (declarations[target]) return true;
      item.unknown.push(target);
      return false;
    });
  }
  const code = [...inputs].filter(([file]) => codeFile.test(file));
  graph.files = Object.fromEntries(code);
  graph.environment = hash(JSON.stringify([graph.environment, [...generated], [...bindings]]));
  const typedStart = diagnostics.length;
  let selected: Set<string> | undefined;
  if (prior && graph.environment === prior.graph.environment && JSON.stringify(Object.keys(graph.files)) === JSON.stringify(Object.keys(prior.graph.files))) {
    const changed = code.filter(([file, fingerprint]) => prior.graph.files[file] !== fingerprint).map(([file]) => group(file));
    if (!changed.some((name) => name === "." || prior.graph.linked.includes(name) || prior.graph.global.some((f) => group(f) === name))) {
      selected = new Set(changed);
      graph.global = [...prior.graph.global];
      graph.linked = [...prior.graph.linked];
    }
  }
  let program = selected?.size === 0 ? undefined : programOf(tree, outputs, graph, selected);
  if (selected && (graph.global.some((file) => selected?.has(group(file))) || graph.linked.some((scope) => selected?.has(scope)))) {
    selected = undefined;
    graph.global = [];
    graph.linked = [];
    program = programOf(tree, outputs, graph);
  }
  const include = (file: string) => !selected || selected.has(group(file));
  if (prior && selected) {
    for (const file of prior.reads) tree.reads.add(file);
    for (const [name, file] of Object.entries(prior.data.files)) {
      if (file.kind !== "model" && !include(name)) files[name].exports = file.exports;
    }
    for (const entry of Object.values(prior.data.declarations)) {
      if (entry.kind !== "Quint" && !include(entry.source.file)) declarations[entry.id] = entry;
    }
    diagnostics.push(...prior.graph.diagnostics.filter((d) => !include(d.file)));
  }
  if (!program) return finish();
  const checker = program.getTypeChecker();
  const items: IndexedSymbols = new Map();
  const aliases: { file: string; alias: ts.Symbol; target: ts.Symbol }[] = [];
  const { sources, originFile } = indexedSources(program, tree, outputs, files);
  for (const diagnostic of program.getSyntacticDiagnostics()) {
    const file = diagnostic.file;
    if (file && !include(originFile(file))) continue;
    diagnostics.push({ file: file ? originFile(file) : ".", severity: "error", code: "TS" + diagnostic.code,
      text: ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n") });
  }
  for (const { file, name, output, scope } of sources) {
    if (!include(name)) continue;
    for (const node of file.statements) {
      if (!ts.isExportDeclaration(node) || node.exportClause || !node.moduleSpecifier || checker.getSymbolAtLocation(node.moduleSpecifier)) continue;
      diagnostics.push({ file: name, line: span(node, output)?.line, severity: "warning", code: "alias",
        text: "Unresolved wildcard export from " + node.moduleSpecifier.getText() });
    }
    const module = checker.getSymbolAtLocation(file);
    const ambient = file.statements.filter(ts.isModuleDeclaration).flatMap((decl) => {
      const symbol = checker.getSymbolAtLocation(decl.name);
      return symbol && ts.isStringLiteral(decl.name) ? checker.getExportsOfModule(symbol) : [];
    });
    for (const item of module ? checker.getExportsOfModule(module) : ambient) {
      const symbol = item.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(item) : item;
      const own = symbol.declarations?.filter((d) => originFile(d.getSourceFile()) === name) ?? [];
      if (!own.length || items.has(symbol)) {
        if (!scope) aliases.push({ file: name, alias: item, target: symbol });
        continue;
      }
      const node = own[0];
      const at = span(node, outputs.get(relative(tree, node.getSourceFile().fileName)));
      if (!at) {
        diagnostics.push({ file: name, code: "source-map", text: "No mapping for " + item.name, severity: "warning" });
        continue;
      }
      const sig = signature(node, checker);
      const ambientOwner = ts.findAncestor(node, ts.isModuleDeclaration);
      const prefix = scope ?? (ambientOwner && ts.isStringLiteral(ambientOwner.name) ? ambientOwner.name.text : "");
      const qualified = prefix ? prefix + "." + item.name : item.name;
      const contracts = annotations(node).concat(bindings.get(name + "#" + qualified) ?? []);
      const entry = declare(qualified, sig.startsWith("service ") ? "Service" : ts.SyntaxKind[node.kind], source(name, at.line, at.end), sig, contracts);
      if (isVibe.test(name) || name.endsWith(".tsx")) {
        const summary = ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
        if (summary) entry.summary = summary;
      }
      items.set(symbol, { entry, nodes: entry.kind === "Service" ? file.statements.filter((s) => ts.isTypeAliasDeclaration(s) && s.name.text === item.name + "_shape") : own });
      if (hasOpenType(entry)) entry.unknown.push("Signature contains any or unknown");
    }
  }
  const implementations = bindImplementations(root, program, outputs, items);
  for (const { file, alias, target } of aliases) {
    const item = items.get(target);
    if (item) { files[file].exports[alias.name] = item.entry.id; continue; }
    const text = "Unresolved export " + alias.name;
    const node = alias.declarations?.find((decl) => originFile(decl.getSourceFile()) === file);
    const at = node && span(node, outputs.get(relative(tree, node.getSourceFile().fileName)));
    const emitted = target.declarations?.find((d) => tree.extra.has(originFile(d.getSourceFile())));
    if (emitted && at) {
      const linked = declare(alias.name, "Generated export", source(file, at.line, at.end), signature(emitted, checker));
      linked.generated = [originFile(emitted.getSourceFile())];
      continue;
    }
    diagnostics.push({ file, line: at?.line, severity: "warning", code: "alias", text });
    if (node && at) declare(alias.name, "Unresolved export", source(file, at.line, at.end), node.getText()).unknown.push(text);
  }
  const visit = (node: ts.Node, consumer?: Declaration) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || !consumer && ts.isTypeNode(node)) return;
    if (ts.isIdentifier(node)) {
      const from = node.getSourceFile();
      const file = originFile(from);
      const local = checker.getSymbolAtLocation(node);
      if (local) {
        const resolved = local.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(local) : local;
        const target = items.get(resolved)?.entry ?? implementations.get(resolved);
        if (target && consumer && target !== consumer) consumer.dependencies.push(target.id);
        const imp = local.declarations?.find(ts.isImportSpecifier);
        if (target && !consumer && files[file]?.kind === "test" && target.source.file !== file) {
          const workspace = files[file].owner === "." && file.startsWith("selftest/") && target.owner.startsWith("packages/")
            && imp && !imp.isTypeOnly && !imp.parent.parent.isTypeOnly;
          const at = (files[file].owner === target.owner || workspace) && span(node, outputs.get(relative(tree, from.fileName)));
          if (at && !target.tests.some((item) => item.file === file)) target.tests.push(source(file, at.line, at.end));
        }
        if (!target && consumer && imp) {
          const specifier = imp.parent.parent.parent.moduleSpecifier;
          if (ts.isStringLiteral(specifier) && specifier.text.startsWith(".")) {
            const module = path.posix.join(path.posix.dirname(file), specifier.text).replace(/(?:\.effect)?\.(?:vibex?|[jt]sx?)$/, "");
            const key = module + "#" + (imp.propertyName ?? imp.name).text;
            const model = generated.get(key);
            const emission = resolved.declarations?.map((decl) => originFile(decl.getSourceFile())).find((key) => tree.extra.has(key));
            if (model) consumer.dependencies.push(model);
            else if (!emission) consumer.unknown.push(key);
            if (emission) (consumer.generated ??= []).push(emission);
          }
        }
      }
    }
    node.forEachChild((child) => visit(child, consumer));
  };
  for (const { entry, nodes } of items.values()) {
    for (const node of nodes) visit(node, entry);
    entry.dependencies = [...new Set(entry.dependencies)].sort();
    entry.unknown = [...new Set(entry.unknown)].sort();
    if (entry.generated) entry.generated = [...new Set(entry.generated)].sort();
  }
  for (const file of program.getSourceFiles()) if (files[originFile(file)]?.kind === "test" && !file.isDeclarationFile) visit(file);
  return finish();

  function finish() {
    graph.diagnostics = diagnostics.slice(typedStart);
    const ordered = withConsumers(declarations);
    const { routes, redirects } = referenceRoutes(Object.values(ordered), history);
    tree.check();
    diagnostics.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b), "en"));
    diagnostics.forEach((diagnostic, index) => files[diagnostic.file]?.diagnostics.push(index));
    const tools = { typescript: ts.version, vibelang: version };
    const generation = context && { generator: context.generator, inputs: context.inputs, outputs: context.outputs };
    const manifest = { revision, tools, files, declarations: ordered, routes, redirects, diagnostics, generation };
    validateLinks(manifest);
    return { ...manifest, digest: hash(JSON.stringify(manifest)) };
  }
}

export function validateReference(data: ReferenceManifest, revision: string) {
  const { digest, ...manifest } = data;
  if (manifest.revision !== revision || hash(JSON.stringify(manifest)) !== digest) throw new Error("Stale reference manifest");
  validateLinks(manifest);
  return data;
}

function validateLinks(manifest: Omit<ReferenceManifest, "digest">) {
  const { files, routes, declarations } = manifest;
  for (const [file, record] of Object.entries(files)) {
    if (isVibe.test(file) && (!record.emissions[file + ".d.ts"] || !record.emissions[file + ".js"])) {
      throw new Error("Missing mapped VibeLang output for " + file);
    }
    if (Object.values(record.exports).some((id) => !declarations[id])) throw new Error("Broken reference export in " + file);
  }
  const missing = manifest.diagnostics.find((item) => item.code === "source-map" && isVibe.test(item.file));
  if (missing) throw new Error(missing.file + ": " + missing.text);
  if (Object.keys(routes).length !== Object.keys(declarations).length) throw new Error("Unexpected reference route count");
  for (const item of Object.values(manifest.declarations)) {
    if (item.generated?.some((file) => !manifest.generation?.outputs[file]) || item.evidence !== "unknown" || routes[item.route] !== item.id ||
      files[item.source.file]?.exports[item.name] !== item.id || item.dependencies.some((id) => !declarations[id]?.consumers?.includes(item.id)) ||
      item.consumers?.some((id) => !declarations[id]?.dependencies.includes(item.id))) {
      throw new Error("Invalid reference evidence or dependency for " + item.id);
    }
  }
}
