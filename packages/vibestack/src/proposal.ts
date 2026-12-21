import { isDeepStrictEqual } from "node:util";
import { lowerFormal, type Domain, type FormalClause, type FormalRule } from "./formal-english.ts";
import { printAction, type FormalAction } from "./formal-action.ts";
import { observeCases, prepareCases } from "./proposal-cases.ts";
import { compileProjection } from "./projection.ts";
import { parseSpec } from "./parse.ts";
import { assertNoSecrets } from "./redact.ts";
import { sha } from "./util.ts";

type Example = { given: Record<string, unknown>; allowed: boolean };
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
export type Context = Awaited<ReturnType<typeof projectContext>>;
export const fail = (message: string): never => { throw new Error(message); };
const slots = (r: FormalRule) => [...r.fields, ...r.inputs, r.actor];
const controls = ["Button", "Input", "Label", "Alert", "Dialog"];
export const clean = (text: string) => {
  if (/\b(?:password|passwd|access[_-]?token|secret|api[_-]?key|authorization|cookie)\s*[:=]\s*\S/iu.test(text))
    fail("remove private values from proposal text");
  if (/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(text.replace(/[\t\r\n]/g, ""))) fail("control character in proposal");
  try { assertNoSecrets(text); } catch { fail("remove private values from proposal text"); }
  return text;
};

export function sentences(text: string): Source[] {
  if (!text.trim() || text.length > 8000) fail("submit 1 to 8000 characters");
  const ranges = [...clean(text).matchAll(/\S.*?(?:[.!?;]+(?=\s|$)|(?=\r?\n|$))/gu)];
  if (ranges.length > 64 || ranges.map(([s]) => s).join("").replace(/\s/g, "") !== text.replace(/\s/g, "")) fail("split or shorten the requirements");
  return ranges.map((m, index) => ({ index, text: m[0], start: m.index, end: m.index + m[0].length }));
}

function selected(file: string, source: string, id: string) {
  return parseSpec("", file, source).rules.find((item) => item.formal?.id === id)?.formal ?? fail("select a controlled rule by its stable ID");
}

function context(file: string, texts: Record<string, string>, rule: FormalAction, text: string, components: readonly string[]) {
  const source = texts[file];
  const requirements = sentences(text);
  if (components.some((c) => !controls.includes(c)) || new Set(components).size !== components.length) fail("unknown or duplicate component");
  const basis = {
    rule: rule.id, action: rule.action,
    clauses: rule.clauses.map<Pick<FormalRule["clauses"][number], "id" | "role" | "sentence">>(
      ({ id, role, sentence }) => ({ id, role, sentence }),
    ),
    components: [...components], requirements,
  };
  const base = sha(file, JSON.stringify(texts));
  return { file, texts, source, text, base, basis };
}

function scalarContext(file: string, texts: Record<string, string>, rule: FormalRule, text: string, components: readonly string[]) {
  const ctx = context(file, texts, rule, text, components);
  const basis = { ...ctx.basis, slots: slots(rule).map(({ name, domain }) => ({ name, domain })) };
  return { ...ctx, rule, basis, request: sha("proposal/v1", ctx.base, JSON.stringify(basis)) };
}

export function proposalContext(file: string, source: string, id: string, text: string, components: readonly string[] = []) {
  const rule = selected(file, source, id);
  if (rule.version !== 1) return fail("single-file proposals require a version 1 rule, use a checked project for version 2");
  return scalarContext(file, { [file]: source }, rule, text, components);
}

type Structured = Extract<FormalAction, { version: 2 }>;
const helpers = (rule: Structured) => new Set([...rule.condition.helpers, ...rule.updates.flatMap(({ value }) => value.helpers)]);

export async function projectContext(file: string, texts: Record<string, string>, id: string, text: string, components: readonly string[] = []) {
  const rule = selected(file, texts[file], id);
  if (rule.version === 1) return scalarContext(file, texts, rule, text, components);
  const ctx = context(file, texts, rule, text, components);
  const { run } = await compileProjection(texts, rule);
  const cases = prepareCases(run, rule);
  const basis = { ...ctx.basis, slots: cases.slots, helpers: [...helpers(rule)] };
  return { ...ctx, rule, cases, basis, request: sha("proposal/v2", ctx.base, JSON.stringify(basis)) };
}

export const object = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
export const list = (items: unknown, maxItems: number, minItems = 0) => ({ type: "array", items, minItems, maxItems });
export const line = { type: "string", minLength: 1, maxLength: 1200 };
const fieldSchema = (d: Domain) => d.kind === "enum" ? { type: "string", enum: d.variants } :
  d.kind === "int" ? { type: "integer", minimum: d.low, maximum: d.high } : { type: "boolean" };

const numbers = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");
const quantity = /\p{N}|\b(?:thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|half|quarter|dozen)\b/u;
const numeric = (s: string) => quantity.test(s) || s.split(/\W+/).some((w) => numbers.includes(w));

function threshold(rule: FormalAction, text: string) {
  const value = text.trimStart().toLowerCase();
  const word = /^(-?\d+|[a-z]+)\b/.exec(value)?.[1];
  if (!word) return null;
  const n = numbers.indexOf(word);
  if (n < 0 && !/^-?\d+$/.test(word)) {
    const operand = value.split(/[,;!?]|\b(?:and|or|when|if|but)\b/, 1)[0];
    return numeric(operand) ? null : undefined;
  }
  const amount = n < 0 ? word : String(n);
  const rest = value.slice(word.length).trimStart();
  const unit = /^(¢|[a-z]\w*)/.exec(rest)?.[0];
  const ends = /^(?:$|[.)!,;?(]|(?:and|or|when|if|then|but|unless|for|in|with|before|after|while|per)\b)/;
  const typed = unit && !ends.test(unit);
  const tail = typed ? rest.slice(unit.length).trimStart() : rest;
  if (!ends.test(tail) || /^[.,]\s*\p{N}/u.test(tail) || numeric(tail.match(/^(?:and|or) (?:a )?[\w-]+\b/)?.[0] ?? "")) return null;
  if (!typed) return amount;
  if (numeric(unit) || /^(?:point|plus|minus|times|to)$/.test(unit)) return null;
  if (rule.version === 2) return amount;
  const named = unit === "¢" ? "cents" : unit;
  for (const { domain } of slots(rule)) {
    if (domain.kind === "int" && (domain.unit === named || domain.unit === named + "s")) return amount + " " + domain.unit;
  }
  return null;
}

function matchesThreshold(limit: string | undefined, formal: string) {
  const operand = formal.replace(/^[\s(]+/, "");
  if (limit === undefined) return /^[a-z]/.test(operand);
  return new RegExp("^" + limit + "(?: [A-Za-z]\\w*)?(?=[\\s)]*(?:$|[.,]|(?:and|or|then|else)\\b))").test(operand);
}

function comparisonWords(text: string) {
  return text.toLowerCase()
    .replace(/\b(?:no|not|isn['’]t|aren['’]t)\s+(?:greater|more)\s+than\b/g, "at most")
    .replace(/\b(?:no|not|isn['’]t|aren['’]t)\s+(?:less|fewer)\s+than\b/g, "at least")
    .replace(/\b(?:not|isn['’]t|aren['’]t)\s+at\s+most\b/g, "greater than")
    .replace(/\b(?:not|isn['’]t|aren['’]t)\s+at\s+least\b/g, "less than");
}

export function boundaryChoices(ctx: Context) {
  const guard = ctx.basis.clauses.find((c) => c.role === "guard")!;
  const alternatives = [["is at most", "is less than"], ["is at least", "is greater than"]];
  const choices: string[] = [];
  const text = comparisonWords(ctx.text);
  for (const pair of alternatives) for (const [from, to] of [pair, [...pair].reverse()]) {
    const [, suffix] = text.split(to.slice(3));
    if (suffix === undefined) continue;
    const requested = threshold(ctx.rule, suffix);
    if (requested === null) continue;
    for (const match of guard.sentence.matchAll(new RegExp(from, "g"))) {
      const rest = guard.sentence.slice(match.index + from.length);
      if (!matchesThreshold(requested, rest)) continue;
      choices.push(guard.sentence.slice(0, match.index) + to + rest);
    }
  }
  return choices;
}

export function proposalSchema(ctx: Context) {
  const { basis } = ctx;
  const editable = basis.clauses.filter(({ role }) => role === "guard" || role === "update" || (role === "output" && ctx.rule.version === 1));
  const count = basis.requirements.length;
  return object({
    rule: { type: "string", enum: [basis.rule] },
    edits: list(object({ clause: { type: "string", enum: editable.map((c) => c.id) }, sentence: line }), editable.length),
    mappings: list(object({
      index: { type: "integer", minimum: 0, maximum: count - 1 },
      clauses: list({ type: "string", enum: basis.clauses.map((c) => c.id) }, basis.clauses.length),
      components: list(basis.components.length ? { type: "string", enum: basis.components } : line, basis.components.length),
    }), count, count),
    questions: list(line, 32),
    assumptions: list(line, 32),
    cases: list(object({
      given: "cases" in ctx ? ctx.cases.given : object(Object.fromEntries(ctx.basis.slots.map(({ name, domain }) => [name, fieldSchema(domain)]))),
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

export function validate(data: unknown, schema: Record<string, unknown>, name: string): void {
  const bad = () => fail("invalid " + name + " in proposal");
  if (Array.isArray(schema.oneOf)) {
    const matches = schema.oneOf.filter((variant: Record<string, unknown>) => {
      try { validate(data, variant, name); return true; } catch { return false; }
    });
    if (matches.length !== 1) bad();
  } else if (schema.type === "object") {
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
    || (typeof data === "string" && ((schema.minLength !== 0 && !data.trim()) || data.length > Number(schema.maxLength ?? 1200)
      || /[\r\n]/.test(data) || typeof schema.pattern === "string" && !new RegExp(schema.pattern).test(data)))) bad();
}

export function proposedSource(ctx: ReturnType<typeof proposalContext>, edits: Proposal["edits"]): { source: string; rule: FormalRule };
export function proposedSource(ctx: Context, edits: Proposal["edits"]): { source: string; rule: FormalAction };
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
  if (rule.version !== ctx.rule.version || rule.clauses.length !== ctx.rule.clauses.length ||
    rule.clauses.some((c, i) => c.id !== ctx.rule.clauses[i]?.id) ||
    rule.version === 1 && ctx.rule.version === 1 && rule.outputs[0]?.type !== ctx.rule.outputs[0]?.type)
    fail("a proposal cannot change the declaration or output domain");
  if (rule.version === 2 && ctx.rule.version === 2) {
    const known = helpers(ctx.rule);
    if ([...helpers(rule)].some((name) => !known.has(name))) fail("unknown proposal helper");
    const params = (r: Structured) => [...r.inputs, ...(r.actor ? [r.actor] : [])].filter((p) => r.condition.references.includes(p.id));
    if (!isDeepStrictEqual(params(rule), params(ctx.rule))) fail("a proposal cannot change guard parameters");
  }
  return { source, rule };
}

const qtype = (domain: Domain) => domain.kind === "enum" ? domain.name : domain.kind;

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
  const output = rule.outputs[0];
  const outType = output ? ", emitted: List[" + (output.type.startsWith("int/") ? "int" : output.type) + "]" : "";
  return observeCases({}, [...types, "type " + rule.record + " = { " + state.join(", ") + " }", ...lowerFormal(rule)], rule.record + outType, calls);
}

function checkWording(rule: FormalAction, s: Source, clauses: FormalClause[], open: Set<string>) {
  const words = clauses.map((c) => c.sentence).join(" ");
  const necessary = /\b(?:only|necessary|unless|requires?)\b/i.test(s.text);
  const complete = /\b(?:exactly when|if and only if|necessary and sufficient|whenever)\b/i.test(s.text);
  if (necessary && !complete) open.add("Sentence " + (s.index + 1) + " is necessary only. Specify when the action is sufficient.");
  if (!clauses.length || /[?？؟‽⁇⁈⁉]/.test(s.text)) open.add("Resolve sentence " + (s.index + 1));
  const text = comparisonWords(s.text);
  const guard = clauses.filter((c) => c.role === "guard").map((c) => c.sentence).join(" ");
  if (/\b(?:not|never|no|cannot|without|except)\b|n['’]t\b/i.test(text) && !/\b(?:not|false|no)\b/i.test(guard || words))
    fail("negation is missing from the mapped clauses");
  const units = new Set(rule.version === 1 ? slots(rule).flatMap(({ domain }) => domain.kind === "int" ? [domain.unit] : []) : []);
  for (const [token] of s.text.matchAll(/[$€£¢]|\b(?:dollars?|cents?|euros?|pounds?|USD|EUR|GBP)\b/gi)) {
    const unit = ({ "¢": "cents", "$": "dollars", "€": "euros", "£": "pounds" } as Record<string, string>)[token] ?? token.toLowerCase().replace(/s?$/, "s");
    if (!units.has(unit)) fail("currency is outside the rule dictionary");
  }
  const limits = [
    [/\bat most\b|≤|<=/i, "is at most"], [/\bless than\b|<(?![=])/i, "is less than"],
    [/\bat least\b|≥|>=/i, "is at least"], [/\bgreater than\b|>(?![=])/i, "is greater than"],
  ] as const;
  for (const [pattern, phrase] of limits) {
    for (const match of text.matchAll(new RegExp(pattern, "gi"))) {
      const n = threshold(rule, text.slice(match.index + match[0].length));
      if (n === null) {
        open.add("Clarify the quantity and unit in sentence " + (s.index + 1));
        continue;
      }
      const expected = n === undefined ? phrase : phrase + " " + n.split(" ")[0];
      const terms = words.matchAll(new RegExp("\\b" + phrase + "\\b", "g"));
      if (![...terms].some((term) => matchesThreshold(n, words.slice(term.index + phrase.length))))
        open.add("Confirm the boundary “" + expected + "” in sentence " + (s.index + 1));
    }
  }
  return necessary;
}

export function mapRequirements(rule: FormalAction, requirements: Source[], rows: { index: number; clauses: string[] }[],
  checked: Awaited<ReturnType<typeof compileProjection>>["clauses"], open: Set<string>) {
  const mapped = new Set<string>();
  const byId = new Map(checked.map((c) => [c.id, c]));
  const mappings = requirements.map((s) => {
    const row = rows.find((m) => m.index === s.index) ?? fail("missing or duplicate source range");
    if (new Set(row.clauses).size !== row.clauses.length) fail("duplicate mapping");
    const clauses = row.clauses.map((id) => {
      mapped.add(id);
      return byId.get(id) ?? fail("unknown clause in mapping");
    });
    const necessary = checkWording(rule, s, clauses, open);
    return { ...s, necessary, clauses };
  });
  return { mapped, mappings };
}

export async function inspectProposal(ctx: Context, raw: string, origin: Origin) {
  const data = proposalData(raw);
  validate(data, proposalSchema(ctx), "response");
  const p = data as Proposal;
  const { rule, source } = proposedSource(ctx, p.edits);
  const open = new Set(p.questions);
  const { run, projected: proposed, quint, matches, clauses: checked } = await compileProjection({ ...ctx.texts, [ctx.file]: source }, rule);
  const { mappings: phrases, mapped } = mapRequirements(rule, ctx.basis.requirements, p.mappings, checked, open);
  const mappings = phrases.map((s) => {
    const { components } = p.mappings.find((m) => m.index === s.index)!;
    if (new Set(components).size !== components.length) fail("duplicate component mapping");
    if (/\b(?:refuse|deny)\b/i.test(s.text) && !open.size && !p.cases.some((c) => !c.allowed)) fail("include the refused case");
    return { ...s, components };
  });
  for (const edit of p.edits) if (!mapped.has(edit.clause)) fail("an edit has no source phrase");
  const observations = [];
  if (!open.size) {
    if (![true, false].every((allowed) => p.cases.some((c) => c.allowed === allowed))) fail("include an accepted and a refused example");
    if (p.cases.some((c, i) => p.cases.slice(0, i).some((earlier) => isDeepStrictEqual(c.given, earlier.given)))) fail("duplicate example");
    const previous = await ("cases" in ctx ? ctx.cases.outcomes(p.cases) : outcomes(ctx.rule, p.cases));
    const proposed = source === ctx.source ? previous : await (rule.version === 1 ? outcomes(rule, p.cases) : prepareCases(run, rule).outcomes(p.cases));
    for (const [i, example] of p.cases.entries()) {
      if (example.allowed !== proposed[i].allowed) fail("proposal disagrees with Quint on case " + (i + 1));
      observations.push({ given: example.given, previous: previous[i], proposed: proposed[i], changed: !isDeepStrictEqual(previous[i], proposed[i]) });
    }
  }
  const current = printAction(ctx.rule);
  if (!open.size && proposed !== current) {
    const before = current.split("\n");
    const after = proposed.split("\n");
    for (const [i, { id, role }] of rule.clauses.entries()) {
      if (before[i] === after[i]) continue;
      const field = id.slice(id.lastIndexOf("/") + 1);
      const witnessed = observations.some(({ previous: a, proposed: b }) => {
        if (role === "guard") return a.allowed !== b.allowed;
        if (!a.allowed || !b.allowed) return false;
        return role === "output" ? !isDeepStrictEqual(a.emitted, b.emitted) : !isDeepStrictEqual(a.after[field], b.after[field]);
      });
      if (!witnessed) open.add("Supply an example that distinguishes the current and proposed readings of " + id + ".");
    }
  }
  const receipt = sha(ctx.request, JSON.stringify(p), JSON.stringify(origin), proposed, quint);
  const review = {
    version: 1 as const, decision: open.size ? "unresolved" as const : "review" as const, accepted: false as const,
    file: ctx.file, rule: rule.id, base: ctx.base, request: ctx.request, receipt, origin, original: ctx.text, current,
    proposed, roundTrip: { matches, quint, projected: proposed }, grammar: rule.version, mappings, assumptions: p.assumptions, open: [...open], observations,
    changes: p.edits.map((e) => {
      const previous = ctx.rule.clauses.find((c) => c.id === e.clause)!;
      return { id: e.clause, line: previous.span.line, from: previous.sentence, to: e.sentence };
    }),
    edits: p.edits, proof: "pending" as const,
  };
  return { review, run, rule, source };
}

export async function reviewProposal(ctx: Context, raw: string, origin: Origin) {
  return (await inspectProposal(ctx, raw, origin)).review;
}

export type ProposalReview = Awaited<ReturnType<typeof reviewProposal>>;
