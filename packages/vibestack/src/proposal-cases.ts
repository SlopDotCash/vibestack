import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Input } from "./action.ts";
import type { compileScratchSpecs } from "./compare.ts";
import { bindAction, type FormalAction } from "./formal-action.ts";
import { fail, type Json, type Types } from "./gen/types.ts";
import { modules } from "./parse.ts";
import { assertNoSecrets } from "./redact.ts";
import { quintModule, runQuint } from "./simulator.ts";

type Fields = Record<string, unknown>;
type Observed = { allowed: boolean; after: Fields; emitted?: unknown };
const record = (value: unknown): value is Fields => !!value && typeof value === "object" && !Array.isArray(value);

function scalarReading(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(scalarReading);
  if (!record(value)) return value;
  if (typeof value["#bigint"] === "string") {
    const n = Number(value["#bigint"]);
    if (!Number.isSafeInteger(n)) fail("result exceeds the rule's numeric boundary");
    return n;
  }
  if (typeof value.tag === "string" && "value" in value) return value.tag;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scalarReading(v)]));
}

export async function observeCases(inputs: Record<string, Input>, header: string[], state: string, calls: string[],
  decode: (value: unknown) => unknown = scalarReading): Promise<Observed[]> {
  using scratch = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-proposal-"));
  for (const [file, { text }] of Object.entries(inputs)) {
    if (!/^\w+\.qnt$/.test(file)) fail("expected a local Quint module");
    fs.writeFileSync(path.join(scratch.path, file), text, { flag: "wx" });
  }
  const file = path.join(scratch.path, "proposal_cases.qnt");
  fs.writeFileSync(file, ["module proposal_cases {", ...header, "var observed: List[{ allowed: bool, after: " + state + " }]",
    "action init = observed' = List(" + calls.join(", ") + ")", "action step = observed' = observed", "val ok = true", "}",
  ].join("\n"), { flag: "wx" });
  const { table, expression } = await quintModule(file, "proposal_cases");
  const result = await runQuint({ table, init: expression("init"), step: expression("step"), invariant: expression("ok") },
    { samples: 1, steps: 0, traces: 1, seed: 0n, mbt: false, source: "proposal_cases.qnt" });
  const answers: unknown = (result.payloads[0]?.states[0] as Fields)?.observed;
  if (result.status !== "ok" || !Array.isArray(answers) || answers.length !== calls.length) return fail("incomplete proposal observations");
  return answers.map((answer: unknown) => {
    if (!record(answer) || typeof answer.allowed !== "boolean" || !Object.hasOwn(answer, "after")) return fail("invalid proposal observation");
    const after = decode(answer.after);
    if (!record(after)) return fail("invalid proposal state");
    return { allowed: answer.allowed, after, ...("emitted" in answer ? { emitted: scalarReading(answer.emitted) } : {}) };
  });
}

type Codec = { schema: Fields; write: (value: unknown) => string };
type Member = Codec & { name: string };
const bad = () => fail("invalid proposal case value");
const schema = (members: Pick<Member, "name" | "schema">[]) => ({
  type: "object", properties: Object.fromEntries(members.map((m) => [m.name, m.schema])),
  required: members.map((m) => m.name), additionalProperties: false,
});
function exact(value: unknown, members: Pick<Member, "name">[]) {
  if (!record(value) || Object.keys(value).length !== members.length || members.some((m) => !Object.hasOwn(value, m.name))) return bad();
  return value;
}

const safeText = /^[^"\\\t\n\r\u007f-\u009f\u2028-\u202e\u2066-\u2069]*$/u;
const placeholders = ["", "sample"];
function caseType(types: Types, module: string) {
  let count = 0;
  const codec = (declared: Json, depth = 0): Codec => {
    if (++count > 512 || depth > 6 || types.isWideInt(declared)) return fail("unsupported proposal case type");
    const t = types.resolve(declared);
    const secret = types.isSecret(declared);
    if (secret && t.kind !== "str") return fail("unsupported secret proposal case type");
    if (t.kind === "str") return {
      schema: { type: "string", minLength: 0, maxLength: 256, pattern: safeText.source, ...(secret ? { enum: placeholders } : {}) },
      write: (v) => typeof v === "string" && v.length <= 256 && safeText.test(v) && !/[\p{Cc}\p{Cs}]/u.test(v) && (!secret || placeholders.includes(v)) ? JSON.stringify(v) : bad(),
    };
    if (t.kind === "bool") return { schema: { type: "boolean" }, write: (v) => typeof v === "boolean" ? String(v) : bad() };
    if (t.kind === "int") return {
      schema: { type: "integer", minimum: Number.MIN_SAFE_INTEGER, maximum: Number.MAX_SAFE_INTEGER },
      write: (v) => Number.isSafeInteger(v) && !Object.is(v, -0) ? String(v) : bad(),
    };
    if (t.kind === "list") {
      const element = codec(t.elem, depth + 1);
      return {
        schema: { type: "array", items: element.schema, minItems: 0, maxItems: 64 },
        write: (v) => Array.isArray(v) && v.length <= 64 ? "List(" + Array.from(v, element.write).join(", ") + ")" : bad(),
      };
    }
    const members = (rec: Json) => types.fields(rec).map((f): Member => ({ name: f.fieldName, ...codec(f.fieldType, depth + 1) }));
    const literal = (parts: Member[], v: Fields) => "{ " + parts.map((m) => m.name + ": " + m.write(v[m.name])).join(", ") + " }";
    if (t.kind === "rec") {
      const parts = members(t);
      return { schema: schema(parts), write: (v) => literal(parts, exact(v, parts)) };
    }
    if (t.kind !== "sum") return fail("unsupported proposal case type");
    const owner: string = types.named(t, "sum")?.module ?? fail("unknown variant owner");
    const prefix = (owner === module ? "M" : "D_" + owner) + "::";
    const variants = types.fields(t);
    if (!types.tagged(t)) {
      const names: string[] = variants.map((f) => f.fieldName);
      return { schema: { type: "string", enum: names }, write: (v) => typeof v === "string" && names.includes(v) ? prefix + v : bad() };
    }
    const arms = variants.map((f): Codec => {
      const name: string = f.fieldName;
      if (types.isSecret(f.fieldType)) return fail("unsupported secret proposal case type");
      const payload = types.payload(f);
      const parts = payload ? members(payload) : [];
      const arm = [{ name: "tag", schema: { type: "string", enum: [name] } }, ...parts];
      return {
        schema: schema(arm),
        write: (v) => {
          const value = exact(v, arm);
          return prefix + name + (payload ? "(" + literal(parts, value) + ")" : "");
        },
      };
    });
    return {
      schema: { oneOf: arms.map((a) => a.schema) },
      write: (v) => record(v) ? arms[variants.findIndex((f) => f.fieldName === v.tag)]?.write(v) ?? bad() : bad(),
    };
  };
  return codec;
}

export function prepareCases(run: Awaited<ReturnType<typeof compileScratchSpecs>>, rule: Extract<FormalAction, { version: 2 }>) {
  const spec = run.specs.find((s) => s.name === rule.module) ?? fail("missing proposal source");
  const model = run.models.get(rule.module) ?? fail("missing proposal model");
  bindAction(rule, model.ir, spec.qnt);
  const transition = model.transitions.find((t) => t.name === rule.action)!;
  const type = caseType(model.ir.types, model.name);
  const state = type(model.stateType);
  const args = transition.params.map((p) => ({ name: p.name, ...type(p.type) }));
  const input = args.filter((p) => p.name !== "by");
  const slots = [
    { name: "old", type: rule.record, schema: state.schema },
    ...(input.length ? [{ name: "input", type: "record", schema: schema(input) }] : []),
    ...(rule.actor ? [{ name: "by", type: rule.actor.type, schema: args.at(-1)!.schema }] : []),
  ];
  const outcomes = async (examples: readonly { given: Fields }[]) => {
    if (!examples.length || examples.length > 24) return fail("expected 1 to 24 proposal cases");
    const calls = examples.map(({ given }) => {
      assertNoSecrets(given);
      const value = exact(given, slots);
      const old = state.write(value.old);
      const supplied = input.length ? exact(value.input, input) : {};
      const params = new Map(args.map((p) => [p.name, p.write((p.name === "by" ? value : supplied)[p.name])]));
      const call = (name: string, fields: string[]) => "M::" + name + "(" + [old, ...fields.map((p) => params.get(p))].join(", ") + ")";
      const guard = call(rule.guard, transition.guardParams);
      return "{ allowed: " + guard + ", after: if (" + guard + ") " + call(rule.action, [...params.keys()]) + " else " + old + " }";
    });
    const header = ['import ' + model.name + ' as M from "./' + model.name + '"',
      ...model.imports.map((name) => 'import ' + name + ' as D_' + name + ' from "./' + name + '"')];
    return observeCases(modules(spec, run.specs), header, "M::" + rule.record, calls, (value) => {
      const after: unknown = model.decode(model.stateType, value);
      state.write(after);
      assertNoSecrets(after);
      return after;
    });
  };
  return { slots, given: schema(slots), outcomes };
}
