import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { compareContract, type ContractBaseline } from "./contract.ts";
import { readSpecs, type Spec } from "./parse.ts";
import type { Model } from "./gen.ts";
import { generating } from "./pipeline.ts";
import { readSrc, type SrcFile } from "./util.ts";

const fail = (why: string): never => { throw new Error(why); };
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const record = (text: string) => {
  const parsed: unknown = JSON.parse(text, (_key: string, value: unknown, context?: { source?: string }) => {
    if (typeof value === "number" && (!Number.isSafeInteger(value) || String(value) !== context?.source))
      fail("provide a canonical safe integer");
    return value;
  });
  return object(parsed) ? parsed : fail("expected an object");
};

function receipt(file: string): ContractBaseline {
  const v = record(fs.readFileSync(file, "utf8"));
  const r = object(v.receipt) ? v.receipt : v;
  if (typeof r.dependencies !== "string" || typeof r.digest !== "string" || !Array.isArray(r.roles) || !r.roles.every((v) => typeof v === "string"))
    return fail("expected a previous contract result or receipt");
  return { dependencies: r.dependencies, roles: r.roles, digest: r.digest };
}

function declaration(sources: SrcFile[], reference: string) {
  const [file, name, extra] = reference.split("#");
  const src = sources.find((src) => src.ts && src.file === file);
  if (!src || extra !== undefined || !/^[a-zA-Z]\w*$/.test(name ?? "")) return fail("select a verified file and a function as src/file.ts#name");
  return { src, declaration: name };
}

export async function checkContracts(root: string, specs: Spec[], models: Model[], files: SrcFile[], signal: AbortSignal) {
  const results: { ok: boolean; summary: string; detail: string; where: string }[] = [];
  const byName = new Map(models.map((m) => [m.name, m]));
  const used = new Set<string>();
  for (const spec of specs) for (const rule of spec.rules) {
    for (const line of rule.prose.split("\n").map((s) => s.trim()).filter((s) => /^Bind LemmaScript\b/.test(s))) {
      if (signal.aborted) return [];
      const match = /^Bind LemmaScript (\S+) (equals|refines) (guard(?:\.(?:left|right))*)\.$/.exec(line);
      const where = spec.file + ":" + rule.line;
      if (!match || !rule.formal) return fail(where + " expected Bind LemmaScript src/file.ts#name equals guard. beside a controlled rule");
      const [, ref, mode, selector] = match;
      if (used.has(ref)) fail(where + " duplicate binding " + ref);
      used.add(ref);
      const source = fs.readFileSync(path.join(root, spec.file), "utf8");
      const r = await compareContract({ root, models: byName, rule: rule.formal, source, selector, ...declaration(files, ref), signal });
      const ok = mode === "equals" ? r.equivalent : r.refinement;
      results.push({ ok, where, summary: ref + " " + r.verdict + " relative to " + rule.formal.id + "#" + selector, detail: ok ? "" : JSON.stringify(r) });
    }
  }
  return results;
}

export async function contractCommand(args: string[]) {
  let given: Record<string, unknown> | undefined;
  let baseline: ContractBaseline | undefined;
  const positionals: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--json") continue;
    if (arg === "--given" && args[i + 1] && !given) given = record(args[++i]);
    else if (arg === "--baseline" && args[i + 1] && !baseline) baseline = receipt(args[++i]);
    else if (arg.startsWith("-")) fail("unknown, repeated or incomplete argument " + arg);
    else positionals.push(arg);
  }
  const root = path.resolve(positionals.length === 3 ? positionals.shift()! : ".");
  const [id, selector, extra] = (positionals[0] ?? "").split("#");
  if (!id || !selector || extra !== undefined || positionals.length !== 2) fail("use contract [dir] rule.id#guard src/file.ts#name [--given JSON] [--baseline file] [--json]");
  const selected = declaration(readSrc(root), positionals[1]);
  const specs = readSpecs(root);
  const rules = specs.flatMap((s) => s.rules.flatMap((r) => r.formal?.id === id ? [r.formal] : []));
  if (rules.length !== 1) return fail("select one checked rule ID");
  const rule = rules[0];
  const source = fs.readFileSync(path.join(root, rule.condition.span.file), "utf8");
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-declarations-"));
  try {
    const staged = new Map<string, string>();
    const models = new Map<string, Model>();
    for await (const built of generating({ root: scratch, used: new Set(), fresh: true }, specs, root, staged)) {
      if (built.error) throw built.error;
      models.set(built.spec.name, built.model);
    }
    const checked = new Set<string>();
    const check = (name: string) => {
      if (checked.has(name)) return;
      checked.add(name);
      const model = models.get(name) ?? fail("missing generated model " + name);
      if (model.ts) {
        const file = path.join(root, "gen", name + ".ts");
        if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== model.ts) fail("generated module " + name + " is stale or edited. Regenerate from the spec before comparing");
      }
      for (const imported of model.imports) check(imported);
    };
    check(rule.module);
    const result = await compareContract({ root, models, source, rule, selector, given, baseline, ...selected });
    const output = args.includes("--json") ? JSON.stringify(result) : [
      result.contract.file + "#" + result.contract.declaration + " is " + result.verdict + " relative to " + id + "#" + selector,
      ...result.contract.clauses.map((c) => "  " + c.line + " " + c.role + " " + c.text),
      ...(result.delta ? ["Proposed rule", result.delta.toRule.after, "Proposed contract", result.delta.toContract.after] : []),
      ...result.assumptions,
      ...("relation" in result ? [...result.body.errors, ...result.body.unproved, ...result.relation.errors, ...result.relation.unproved] : []),
    ].join("\n");
    return { status: result.equivalent ? 0 : 1, output };
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
