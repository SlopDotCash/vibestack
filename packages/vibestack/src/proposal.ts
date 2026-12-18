import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { lowerFormal, printFormal, type Domain, type FormalRule } from "./formal-english.ts";
import { parseSpec } from "./parse.ts";
import { assertNoSecrets } from "./redact.ts";
import { quintModule, runQuint } from "./simulator.ts";
import { sha } from "./util.ts";

type Value = number | string | boolean;
type Example = { given: Record<string, Value>; allowed: boolean };
type Source = { index: number; start: number; end: number; text: string };
type Proposal = {
  rule: string;
  edits: { clause: string; sentence: string }[];
  mappings: { index: number; clauses: string[]; components: string[] }[];
  questions: string[];
  assumptions: string[];
  cases: Example[];
};
export interface Origin {
  method: "offline" | "local";
  model: string;
  digest: string;
}
type Context = ReturnType<typeof proposalContext>;
const fail = (message: string): never => { throw new Error(message); };
const slots = (r: FormalRule) => [...r.fields, ...r.inputs, r.actor];
const controls = ["Button", "Input", "Label", "Alert", "Dialog"];
const clean = (text: string) => {
  if (/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(text.replace(/[\t\r\n]/g, ""))) fail("control character in proposal");
  try { assertNoSecrets(text); } catch { fail("remove private values from proposal text"); }
  return text;
};

function sentences(text: string): Source[] {
  if (!text.trim() || text.length > 8000) fail("submit 1 to 8000 characters");
  const ranges = [...clean(text).matchAll(/\S.*?(?:[.!?;]+(?=\s|$)|(?=\r?\n|$))/gu)];
  if (ranges.length > 64 || ranges.map(([s]) => s).join("").replace(/\s/g, "") !== text.replace(/\s/g, "")) fail("split or shorten the requirements");
  return ranges.map((m, index) => ({ index, text: m[0], start: m.index, end: m.index + m[0].length }));
}

export function proposalContext(file: string, source: string, id: string, text: string, components: readonly string[] = []) {
  const spec = parseSpec("", file, source);
  const rule = spec.rules.find((item) => item.formal?.id === id)?.formal ?? fail("select a controlled rule by its stable ID");
  if (rule.version !== 1) return fail("proposal edits require a version 1 rule, found version " + rule.version);
  const requirements = sentences(text);
  if (components.some((c) => !controls.includes(c)) || new Set(components).size !== components.length) fail("unknown or duplicate component");
  const basis = {
    rule: rule.id, action: rule.action,
    slots: slots(rule).map(({ name, domain }) => ({ name, domain })),
    clauses: rule.clauses.map<Pick<FormalRule["clauses"][number], "id" | "role" | "sentence">>(
      ({ id, role, sentence }) => ({ id, role, sentence }),
    ),
    components: [...components], requirements,
  };
  const base = sha(file, source);
  return { file, source, rule, text, base, basis, request: sha("proposal/v1", base, JSON.stringify(basis)) };
}

const object = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const list = (items: unknown, maxItems: number, minItems = 0) => ({ type: "array", items, minItems, maxItems });
const line = { type: "string", minLength: 1, maxLength: 1200 };
const fieldSchema = (d: Domain) => d.kind === "enum" ? { type: "string", enum: d.variants } :
  d.kind === "int" ? { type: "integer", minimum: d.low, maximum: d.high } : { type: "boolean" };

export function boundaryChoices(ctx: Context) {
  const guard = ctx.basis.clauses.find((c) => c.role === "guard")!;
  const alternatives = [["is at most", "is less than"], ["is at least", "is greater than"]];
  const choices: string[] = [];
  for (const pair of alternatives) for (const [from, to] of [pair, [...pair].reverse()]) {
    if (!ctx.text.toLowerCase().includes(to.slice(3))) continue;
    for (const match of guard.sentence.matchAll(new RegExp(from, "g"))) {
      choices.push(guard.sentence.slice(0, match.index) + to + guard.sentence.slice(match.index + from.length));
    }
  }
  return choices;
}

export function proposalSchema(ctx: Context, boundaries = false) {
  const { basis } = ctx;
  const choices = boundaries ? boundaryChoices(ctx) : [];
  const editable = basis.clauses.filter(({ role }) => ["guard", "update", "output"].includes(role));
  const count = basis.requirements.length;
  return object({
    rule: { type: "string", enum: [basis.rule] },
    edits: choices.length ? list(object({ clause: { type: "string", enum: [basis.rule + "#guard"] },
      sentence: { type: "string", enum: choices } }), 1) : list(object({ clause: { type: "string", enum: editable.map((c) => c.id) }, sentence: line }), editable.length),
    mappings: list(object({
      index: { type: "integer", minimum: 0, maximum: count - 1 },
      clauses: list({ type: "string", enum: basis.clauses.map((c) => c.id) }, basis.clauses.length),
      components: list(basis.components.length ? { type: "string", enum: basis.components } : line, basis.components.length),
    }), count, count),
    questions: list(line, 32),
    assumptions: list(line, 32),
    cases: list(object({
      given: object(Object.fromEntries(basis.slots.map(({ name, domain }) => [name, fieldSchema(domain)]))),
      allowed: { type: "boolean" },
    }), 24),
  });
}

export function proposalData(text: string): unknown {
  if (text.length > 65536) fail("proposal is too long");
  const stack: Set<string>[] = [];
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"(?:\s*:)?|[{}[\]]/g)) {
    if (token === "{" || token === "[") stack.push(new Set());
    if (stack.length > 12) fail("proposal nests too deeply");
    if (token === "}" || token === "]") stack.pop();
    if (token.endsWith(":")) {
      const key = JSON.parse(token.slice(0, -1)) as string;
      const keys = stack.at(-1);
      if (!keys || keys.has(key) || ["constructor", "prototype", "__proto__"].includes(key)) return fail("duplicate or unsafe proposal field");
      keys.add(key);
    }
  }
  try {
    return JSON.parse(text, (_key: string, value: unknown, context?: { source?: string }) => {
      if (typeof value === "number" && (!Number.isSafeInteger(value) || context?.source !== String(value))) fail("invalid whole number");
      if (typeof value === "string") clean(value);
      return value;
    }) as unknown;
  } catch { return fail("expected complete proposal JSON with exact integers and no secrets"); }
}

function validate(data: unknown, schema: Record<string, unknown>, name: string): void {
  const bad = () => fail("invalid " + name + " in proposal");
  if (schema.type === "object") {
    if (!data || typeof data !== "object" || Array.isArray(data)) return bad();
    const props = schema.properties as Record<string, Record<string, unknown>>;
    if (Object.keys(data).length !== Object.keys(props).length) return bad();
    for (const [k, spec] of Object.entries(props)) {
      if (!Object.hasOwn(data, k)) return bad();
      validate((data as Record<string, unknown>)[k], spec, name + "." + k);
    }
  } else if (schema.type === "array") {
    if (!Array.isArray(data) || data.length < Number(schema.minItems) || data.length > Number(schema.maxItems)) return bad();
    for (const item of data) validate(item, schema.items as Record<string, unknown>, name);
  } else if (schema.type === "integer") {
    if (typeof data !== "number" || !Number.isSafeInteger(data) || data < Number(schema.minimum) || data > Number(schema.maximum)) return bad();
  } else if (typeof data !== schema.type || (Array.isArray(schema.enum) && !schema.enum.includes(data))
    || (typeof data === "string" && (!data.trim() || data.length > 1200 || /[\r\n]/.test(data)))) bad();
}

export function proposedSource(ctx: Context, edits: Proposal["edits"]) {
  const lines = ctx.source.split("\n");
  const seen = new Set<string>();
  for (const { clause, sentence } of edits) {
    const current = ctx.rule.clauses.find((c) => c.id === clause) ?? fail("unknown clause");
    if (seen.has(clause)) fail("duplicate edit");
    if (!["guard", "update", "output"].includes(current.role) || /[\r\n\x60~]/.test(sentence)) fail("only whole behavioral sentences can be edited");
    seen.add(clause);
    const i = current.span.line - 1;
    if (lines[i].replace(/\r$/, "") !== current.sentence) fail("stale sentence");
    lines[i] = sentence + (lines[i].endsWith("\r") ? "\r" : "");
  }
  const source = lines.join("\n");
  const rule = parseSpec("", ctx.file, source).rules.find((item) => item.formal?.id === ctx.rule.id)?.formal ?? fail("rule disappeared");
  if (rule.version !== 1) return fail("a proposal cannot change the grammar version");
  if (rule.clauses.some((c, i) => c.id !== ctx.rule.clauses[i]?.id) || rule.outputs[0]?.type !== ctx.rule.outputs[0]?.type) fail("a proposal cannot change the declaration or output domain");
  return { source, rule };
}

const qtype = (domain: Domain) => domain.kind === "enum" ? domain.name : domain.kind;

function reading(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reading);
  if (!value || typeof value !== "object") return value;
  if ("#bigint" in value && typeof value["#bigint"] === "string") {
    const n = Number(value["#bigint"]);
    if (!Number.isSafeInteger(n)) fail("result exceeds the rule's numeric boundary");
    return n;
  }
  if ("tag" in value && "value" in value && typeof value.tag === "string") return value.tag;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, reading(v)]));
}

async function outcomes(rule: FormalRule, cases: Example[]) {
  const types = new Set<string>();
  for (const { domain } of slots(rule)) if (domain.kind === "enum") types.add("type " + domain.name + " = " + domain.variants.join(" | "));
  const state = rule.fields.map((f) => f.name + ": " + qtype(f.domain));
  const calls = cases.map(({ given }) => {
    const record = "{ " + rule.fields.map(({ name }) => name + ": " + String(given[name])).join(", ") + " }";
    const args = "(" + [record, ...rule.inputs.map(({ name }) => given[name]), given.by].join(", ") + ")";
    const guard = rule.guard + args;
    const action = rule.action + args;
    const accepted = action + (rule.outputs.length ? ".state" : "");
    return "{ allowed: " + guard + ", after: if (" + guard + ") " + accepted + " else " + record
      + (rule.outputs.length ? ", emitted: if (" + guard + ") " + action + ".out else List()" : "") + " }";
  });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-proposal-"));
  try {
    const file = path.join(dir, "proposal.qnt");
    const output = rule.outputs[0];
    const outType = output ? ", emitted: List[" + (output.type.startsWith("int/") ? "int" : output.type) + "]" : "";
    fs.writeFileSync(file, ["module proposal {", ...types, "type " + rule.record + " = { " + state.join(", ") + " }",
      ...lowerFormal(rule), "var observed: List[{ allowed: bool, after: " + rule.record + outType + " }]",
      "action init = observed' = List(" + calls.join(", ") + ")", "action step = observed' = observed", "val ok = true", "}",
    ].join("\n"));
    const { table, expression } = await quintModule(file, "proposal");
    const result = await runQuint({ table, init: expression("init"), step: expression("step"), invariant: expression("ok") },
      { samples: 1, steps: 0, traces: 1, seed: 0n, mbt: false, source: "proposal.qnt" });
    const answers: unknown = (result.payloads[0]?.states[0] as Record<string, unknown>)?.observed;
    if (!Array.isArray(answers) || answers.length !== cases.length || !answers.every((a) => typeof a?.allowed === "boolean")) return fail("incomplete proposal observations");
    return reading(answers) as { allowed: boolean; after: unknown; emitted?: unknown }[];
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

export async function reviewProposal(ctx: Context, raw: string, origin: Origin) {
  const data = proposalData(raw);
  validate(data, proposalSchema(ctx), "response");
  const p = data as Proposal;
  const { rule, source } = proposedSource(ctx, p.edits);
  const open = new Set(p.questions);
  const mapped = new Set<string>();
  const projection = lowerFormal(rule);
  const mappings = ctx.basis.requirements.map((s) => {
    const row = p.mappings.find((m) => m.index === s.index) ?? fail("missing or duplicate source range");
    if (new Set(row.clauses).size !== row.clauses.length || new Set(row.components).size !== row.components.length) fail("duplicate mapping");
    const clauses = row.clauses.map((id) => {
      mapped.add(id);
      const index = rule.clauses.findIndex((c) => c.id === id);
      return { ...rule.clauses[index], projection: projection[index] };
    });
    const words = clauses.map((c) => c.sentence).join(" ");
    const necessary = /\b(?:only|necessary|unless|requires?)\b/i.test(s.text);
    const complete = /\b(?:exactly when|if and only if|sufficient|enough|whenever)\b/i.test(ctx.text);
    if (necessary && !complete) open.add("Sentence " + (s.index + 1) + " is necessary only. Specify when the action is sufficient.");
    if (!clauses.length || s.text.endsWith("?")) open.add("Resolve sentence " + (s.index + 1));
    const guard = clauses.filter((c) => c.role === "guard").map((c) => c.sentence).join(" ");
    if (/\b(?:not|never|no|cannot|without|except)\b|n['’]t\b/i.test(s.text) && !/\b(?:not|false)\b/i.test(guard || words))
      fail("negation is missing from the mapped clauses");
    if (/\b(?:refuse|deny)\b/i.test(s.text) && !open.size && !p.cases.some((c) => !c.allowed)) fail("include the refused case");
    const units = new Set(ctx.basis.slots.flatMap(({ domain }) => domain.kind === "int" ? [domain.unit] : []));
    for (const [token] of s.text.matchAll(/[$€£¢]|\b(?:dollars?|cents?|euros?|pounds?|USD|EUR|GBP)\b/gi)) {
      const unit = ({ "¢": "cents", "$": "dollars", "€": "euros", "£": "pounds" } as Record<string, string>)[token] ?? token.toLowerCase().replace(/s?$/, "s");
      if (!units.has(unit)) fail("currency is outside the rule dictionary");
    }
    if (/\bat most\b|≤/.test(s.text) && !words.includes("is at most")) open.add("Confirm the inclusive boundary in sentence " + (s.index + 1));
    if (/\bless than\b|</.test(s.text) && !words.includes("is less than")) open.add("Confirm the strict boundary in sentence " + (s.index + 1));
    return { ...s, necessary, clauses, components: row.components };
  });
  for (const edit of p.edits) if (!mapped.has(edit.clause)) fail("an edit has no source phrase");
  const observations = [];
  if (!open.size) {
    if (![true, false].every((allowed) => p.cases.some((c) => c.allowed === allowed))) fail("include an accepted and a refused example");
    const keys = p.cases.map(({ given }) => slots(rule).map(({ name }) => given[name]));
    if (new Set(keys.map((values) => JSON.stringify(values))).size !== p.cases.length) fail("duplicate example");
    const previous = await outcomes(ctx.rule, p.cases);
    const proposed = source === ctx.source ? previous : await outcomes(rule, p.cases);
    for (const [i, example] of p.cases.entries()) {
      if (example.allowed !== proposed[i].allowed) fail("proposal disagrees with Quint on case " + (i + 1));
      observations.push({ given: example.given, previous: previous[i], proposed: proposed[i], changed: JSON.stringify(previous[i]) !== JSON.stringify(proposed[i]) });
    }
  }
  const proposed = printFormal(rule);
  if (!open.size && proposed !== printFormal(ctx.rule) && !observations.some((c) => c.changed))
    open.add("Supply an example that distinguishes the current and proposed decisions.");
  const receipt = sha(ctx.request, JSON.stringify(p), JSON.stringify(origin), proposed);
  return {
    version: 1 as const, decision: open.size ? "unresolved" as const : "review" as const, accepted: false as const,
    file: ctx.file, rule: rule.id, base: ctx.base, request: ctx.request, receipt, origin, original: ctx.text, current: printFormal(ctx.rule),
    proposed, mappings, assumptions: p.assumptions, open: [...open], observations,
    changes: p.edits.map((e) => {
      const previous = ctx.rule.clauses.find((c) => c.id === e.clause)!;
      return { id: e.clause, line: previous.span.line, from: previous.sentence, to: e.sentence };
    }),
    edits: p.edits, proof: "pending" as const,
  };
}

export type ProposalReview = Awaited<ReturnType<typeof reviewProposal>>;
