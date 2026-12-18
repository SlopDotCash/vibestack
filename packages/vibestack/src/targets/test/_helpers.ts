import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as quintCli from "@informalsystems/quint/dist/src/cliCommands.js";
import * as quintReporting from "@informalsystems/quint/dist/src/cliReporting.js";
import type { Memory } from "../../cache.ts";
import type { ResolvedOwnerConfig, TargetLang, TestsStageMode, TypesStageMode } from "../../config.ts";
import { generate, type Model } from "../../gen.ts";
import { parseIrJson } from "../../gen/types.ts";
import { readSpecs, type Spec } from "../../parse.ts";

export function treeSnapshot(root: string) {
  return fs.readdirSync(root, { recursive: true, encoding: "utf8" }).sort().map((file) => {
    const abs = path.join(root, file);
    const stat = fs.lstatSync(abs, { bigint: true });
    return [file, stat.ino, stat.mode, stat.mtimeNs, stat.isFile() ? createHash("sha256").update(fs.readFileSync(abs)).digest("hex") : ""];
  });
}

export function fixtureCitation(spec: string, heading: string): string {
  return `${spec}, ${JSON.stringify(heading)}`;
}

export function writeTestFiles(root: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const dest = path.join(root, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, "utf8");
  }
}

export function createTempTracker() {
  const dirs: string[] = [];
  return {
    makeTempDir(prefix: string): string {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
      dirs.push(dir);
      return dir;
    },
    cleanup(): void {
      while (dirs.length > 0) {
        fs.rmSync(dirs.pop()!, { recursive: true, force: true });
      }
    },
  };
}

export function makeTestMemory(root: string): Memory {
  return { root, fresh: false, used: new Set<string>() };
}

export function makeTestOwnerConfig(
  lang: TargetLang,
  types: Exclude<TypesStageMode, "auto">,
  tests: Exclude<TestsStageMode, "auto">,
  overrides: Partial<ResolvedOwnerConfig> = {},
): ResolvedOwnerConfig {
  return {
    area: "",
    dir: "",
    lang,
    targets: [lang],
    runtime: "plain",
    faces: { effect: false, store: false, react: false },
    stages: { types, tests, explore: "skip", verify: "none" },
    drivers: {},
    ...overrides,
  };
}

export function canonicalWireJson(value: unknown): string {
  if (typeof value === "bigint") return JSON.stringify(value.toString());
  if (value === null || typeof value !== "object") {
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (Array.isArray(value)) return `[${value.map((x) => canonicalWireJson(x)).join(",")}]`;
  const rec = value as Record<string, unknown>;
  const keys = Object.keys(rec).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalWireJson(rec[k])}`).join(",")}}`;
}

export async function typecheckSpecsWithQuint(
  specs: Spec[],
  dir: string,
  options?: { mainModule?: string; passMain?: boolean },
): Promise<{ irs: Map<string, any>; mainTyped: any }> {
  for (const s of specs) fs.writeFileSync(path.join(dir, `${s.name}.qnt`), s.qnt, "utf8");
  const irs = new Map<string, any>();
  let mainTyped: any;
  for (const s of specs) {
    const input = path.join(dir, `${s.name}.qnt`);
    const loaded = await quintCli.load({ input, verbosity: 0, main: options?.passMain ? s.name : undefined });
    const parsed = await loaded.asyncChain(quintCli.parse);
    const typed = await parsed.asyncChain(quintCli.typecheck);
    const ir = quintReporting.outputJson(typed.isRight() ? typed.value : typed.value.stage);
    if (!typed.isRight()) {
      throw new Error(`Quint typecheck failed for ${s.name}: ${ir}`);
    }
    if (options?.mainModule && s.name === options.mainModule) mainTyped = typed.value;
    irs.set(s.name, parseIrJson(ir));
  }
  return { irs, mainTyped };
}

export async function compileSpecsWithQuint(
  specs: Spec[],
  dir: string,
  options?: { mainModule?: string; passMain?: boolean },
): Promise<{ models: Map<string, Model>; mainTyped: any }> {
  const { irs, mainTyped } = await typecheckSpecsWithQuint(specs, dir, options);
  const models = new Map<string, Model>();
  for (const s of specs) {
    const origins = new Map<string, { rule: string; line: number }>();
    for (const r of s.rules) for (const d of r.defs) origins.set(d, { rule: r.key, line: r.line });
    models.set(s.name, generate(irs.get(s.name), s.name, s.file, (d) => origins.get(d), models));
  }
  return { models, mainTyped };
}

export async function compileSpecMarkdown(
  makeTempDir: (prefix: string) => string,
  specName: string,
  specMd: string,
  prefix: string,
  relFile = `spec/${specName}.md`,
): Promise<{ specs: Spec[]; models: Map<string, Model>; model: Model }> {
  const root = makeTempDir(`${prefix}-root-`);
  const specs = readSpecs(root, { [relFile]: specMd });
  const qntDir = makeTempDir(`${prefix}-qnt-`);
  const { models } = await compileSpecsWithQuint(specs, qntDir);
  const target = specs.find((s) => s.file === relFile);
  const model = target ? models.get(target.name) : models.get(specName);
  if (!model) throw new Error(`missing compiled model ${specName}`);
  return { specs, models, model };
}

export function writeEmittedFiles(genDir: string, files: readonly { path: string; content: string }[]): void {
  for (const f of files) {
    const target = path.join(genDir, f.path);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, f.content, "utf8");
  }
}

export async function loadGeneratedTsModule(
  dir: string,
  models: Map<string, Model>,
  mainModule: string,
): Promise<Record<string, unknown>> {
  fs.writeFileSync(path.join(dir, "package.json"), `${JSON.stringify({ type: "module" })}\n`, "utf8");
  fs.writeFileSync(
    path.join(dir, "_machine.ts"),
    fs.readFileSync(path.join(import.meta.dirname, "../../machine.ts"), "utf8"),
    "utf8",
  );
  for (const [name, model] of models) {
    fs.writeFileSync(path.join(dir, `${name}.ts`), model.ts, "utf8");
  }
  return await import(`${pathToFileURL(path.join(dir, `${mainModule}.ts`)).href}?t=${Date.now()}`) as Record<string, unknown>;
}
