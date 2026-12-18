import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { writeTextIfChanged } from "vibestack/design/project";
import { fingerprint, manifest, order } from "./checkout-context.ts";
import { codeFile, hash, packageLinks, sourceInputs, type Sources, type Compilation } from "./reference-inputs.ts";

export interface GeneratedInput {
  project: string;
  owner: string;
  producer: string;
  source?: string;
  hash: string;
}

interface Generation {
  generator: string;
  inputs: string;
  outputs: Record<string, GeneratedInput>;
}

export interface ReferenceContext extends Generation {
  revision: string;
  stats: { generated: number; compiled: number; hit: boolean };
}

function cacheFile(root: string, name: string) {
  let file = root;
  for (const part of ["apps", "site", ".cache", "reference-" + name + ".json"]) {
    file = path.join(file, part);
    if (lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Redirected reference cache " + name);
  }
  return file;
}

export function readCache<T>(root: string, name: string): T | undefined {
  const file = cacheFile(root, name);
  try {
    const { digest, data } = JSON.parse(readFileSync(file, "utf8")) as { digest: string; data: T };
    if (digest === hash(JSON.stringify(data))) return data;
  } catch { return; }
}

export function saveCache<T>(root: string, name: string, data: T) {
  writeTextIfChanged(cacheFile(root, name), JSON.stringify({ data, digest: hash(JSON.stringify(data)) }));
}

const tool = "packages/vibestack/src/";
const roots = (tree: Sources) => [...tree.inputs.keys()].filter((f) => f.endsWith("/spec/index.md")).map((f) => path.posix.dirname(path.posix.dirname(f)));

function identity(tree: Sources) {
  const blobs = [...tree.inputs];
  return {
    inputs: hash(JSON.stringify(blobs)),
    generator: hash(JSON.stringify(blobs.filter(([file]) => file.startsWith(tool) || ["packages/vibestack/package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"].includes(file)))),
  };
}

export function projectInputs(tree: Sources, dir: string) {
  return [...tree.inputs].filter(([file]) => file.startsWith(dir + "/") && (file.startsWith(dir + "/spec/") ||
    /\/(?:package\.json|vibestack\.json|pnpm-(?:lock|workspace)\.yaml|tsconfig[^/]*\.json)$/.test(file)));
}

function capture(tree: Sources, skip?: Set<string>) {
  const outputs: Generation["outputs"] = {};
  const contents = new Map<string, string>();
  const projects = roots(tree);
  const checkout = order + "/generated/checkout";
  const expected = path.join(tree.root, manifest);
  if (!existsSync(expected) || realpathSync(expected) !== expected || readFileSync(expected, "utf8") !== fingerprint(tree.root, true) + "\n") {
    throw new Error("Missing or stale checkout generation manifest");
  }
  for (const input of tree.inputs.keys()) {
    if (!input.endsWith("/package.json")) continue;
    const owner = path.posix.dirname(input);
    const project = projects.find((p) => owner === p || owner.startsWith(p + "/"));
    if (!project || skip?.has(project)) continue;
    for (const dir of owner === order ? [owner + "/gen", checkout] : [owner + "/gen"]) {
      const absolute = path.join(tree.root, dir);
      if (!existsSync(absolute)) {
        if (owner === project && !skip) throw new Error("Missing generation " + dir);
        continue;
      }
      if (realpathSync(absolute) !== absolute) throw new Error("Redirected generation " + dir);
      for (const name of readdirSync(absolute, { recursive: true, encoding: "utf8" }).sort()) {
        const file = dir + "/" + name.replaceAll("\\", "/");
        if (!codeFile.test(file) && !file.endsWith(".json")) continue;
        const target = path.join(tree.root, file);
        if (realpathSync(target) !== target || !lstatSync(target).isFile() || tree.inputs.has(file)) throw new Error("Invalid generated input " + file);
        const text = readFileSync(target, "utf8");
        const model = /^\/\/ generated from ((?:spec|std)\/.+?\.md)(?: by |;)/i.exec(text)?.[1];
        const owned = dir === checkout && name.startsWith("src/") ? "template/packages/ui/" + name : undefined;
        if (owned && tree.source(owned) !== text) throw new Error("Stale generated control " + file);
        const source = owned ?? (dir === checkout && name === "presenter.ts" ? order + "/spec/index.md"
          : model && (model.startsWith("std/") ? tool : project + "/") + model);
        if (dir !== checkout && codeFile.test(name) && !source && name !== "_machine.ts" && name !== "_conformance.ts") {
          throw new Error("Unknown generated origin " + file);
        }
        if (source && !tree.inputs.has(source)) throw new Error("Missing generated origin " + source);
        const producer = dir === checkout ? order + "/scripts/checkout.ts"
          : tool + (name === "_machine.ts" ? "machine.ts" : name === "_conformance.ts" ? "conformance.ts"
            : name.endsWith(".conformance.ts") || name === "package.json" ? "targets/ts.ts" : name.endsWith(".kinds.ts") || name.endsWith(".effect.ts") ? "gen/effect-ts.ts"
            : name.endsWith(".vibe") ? "gen/vibe.ts" : name.endsWith(".react.ts") ? "gen/react.ts"
            : name.endsWith(".ts") ? "gen/typescript.ts" : "gen.ts");
        if (!tree.inputs.has(producer)) throw new Error("Missing generator " + producer);
        outputs[file] = { project, owner, producer, source, hash: hash(text) };
        contents.set(file, text);
      }
    }
  }
  return { generation: { ...identity(tree), outputs }, contents };
}

export function prepareReferenceContext(repo: string): ReferenceContext {
  const tree = sourceInputs(repo);
  const previous = readCache<Generation & { keys: Record<string, string> }>(tree.root, "generation");
  const stats = { generated: 0, compiled: 0, hit: false };
  const { generator } = identity(tree);
  const projects = roots(tree);
  const keys = Object.fromEntries(projects.map((dir) => [dir, hash(JSON.stringify([generator, projectInputs(tree, dir)]))]));
  const pending = new Set(projects.filter((dir) => keys[dir] !== previous?.keys?.[dir]));
  if (previous && pending.size < projects.length) {
    const current = capture(tree, pending).generation;
    for (const dir of projects) {
      const files = (snapshot: Generation) => JSON.stringify(Object.entries(snapshot.outputs).filter(([, entry]) => entry.project === dir));
      if (files(current) !== files(previous)) pending.add(dir);
    }
    if (!pending.size) {
      tree.check();
      return { ...current, revision: tree.revision, stats };
    }
  }
  const root = path.resolve(import.meta.dirname, "../../../..");
  for (const file of tree.inputs.keys()) {
    if (file.startsWith(tool) && tree.source(file) !== readFileSync(path.join(root, file), "utf8")) throw new Error("Wrong reference generator " + file);
  }
  for (const dir of pending) {
    if ([...tree.inputs.keys()].some((file) => file.startsWith(dir + "/") && file.includes("/gen/"))) throw new Error("Tracked generator outputs " + dir);
    execFileSync("pnpm", ["exec", "node", tool + "spec.ts", "gen", path.join(tree.root, dir)], { cwd: root, stdio: "inherit" });
    stats.generated++;
  }
  tree.check();
  const { generation } = capture(tree);
  saveCache(tree.root, "generation", { ...generation, keys });
  return { ...generation, revision: tree.revision, stats };
}

export function withGenerated(tree: Sources, context: ReferenceContext) {
  const verify = () => {
    const { generation, contents } = capture(tree);
    if (context.revision !== tree.revision || context.inputs !== generation.inputs || context.generator !== generation.generator ||
        JSON.stringify(context.outputs) !== JSON.stringify(generation.outputs)) throw new Error("Stale generated reference context");
    return contents;
  };
  const extra = verify();
  const inputs = new Map(tree.inputs);
  for (const [file, output] of Object.entries(context.outputs)) inputs.set(file, output.hash);
  return { ...tree, inputs, extra, source: (file: string) => extra.get(file) ?? tree.source(file), check() { tree.check(); verify(); } };
}

function toolKey() {
  const compiler = ["reference.ts", "reference-inputs.ts", "reference-context.ts"].map((file) => hash(readFileSync(path.join(import.meta.dirname, file), "utf8")));
  const installed = createRequire(path.resolve(import.meta.dirname, "../../../../packages/vibestack/package.json"));
  const native = (installed("vibelang/binary") as { resolveNativeBinary(): string | undefined }).resolveNativeBinary();
  if (!native) throw new Error("No Vibe compiler for reference");
  const tools = [native, installed.resolve("vibelang/project"), installed.resolve("typescript")]
    .map((file) => createHash("sha256").update(readFileSync(file)).digest("hex"));
  return hash(JSON.stringify([process.version, compiler, tools]));
}

export function compilerCache(root: string) {
  return {
    salt: toolKey(),
    fingerprint: dependencyKey,
    read: (project: string) => readCache<Compilation>(root, "vibe-" + hash(project)),
    save: (project: string, value: Compilation) => saveCache(root, "vibe-" + hash(project), value),
  };
}

export function environment(tree: Sources) {
  const packages = packageLinks(tree).map(([location, target]) => [
    location, target, hash(readFileSync(path.resolve(tree.root, target, "package.json"), "utf8")),
  ]);
  const settings = [...tree.inputs].filter(([file]) => /(?:\.json|\.yaml|\.proof\.dfy)$/.test(file));
  return hash(JSON.stringify([packages, settings, toolKey()]));
}

export function projectKey(tree: Sources, context: ReferenceContext, history: unknown) {
  return hash(JSON.stringify([context.inputs, context.generator, context.outputs, environment(tree), history]));
}

export function dependencyKey(files: string[]) {
  return hash(JSON.stringify(files.map((file) => {
    if (!path.isAbsolute(file) || !existsSync(file)) return null;
    const target = realpathSync.native(file);
    if (!lstatSync(target).isFile() || !/\.(?:[cm]?[jt]sx?|json|vibex?)$/.test(file)) return target;
    return [target, hash(readFileSync(target, "utf8"))];
  })));
}
