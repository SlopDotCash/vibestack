// The TypeScript module for one spec: its types, its definitions with their proof obligations, and, for a state
// machine, the event type and the functions that apply and admit events.
import { declareType, functionsOf, type Declared, type ModuleDeclarations } from "./declarations.ts";
import { SENDER, type Opaque, type Param, type Roles, type Transition } from "./classify.ts";
import type { Printer } from "./print.ts";
import type { Json, Types } from "./types.ts";

/** The names a module defines beside the spec's, and the locals of what it defines (TAKEN in gen.ts). */
export const EMITTED = ["Event", "opaque", "inv", "enabled", "step", "parseEvent", "parseState", "parseLegacyState", "parseStoredState", "encodeStoredState", "parseSender", "toWireJson", "encodeState", "admits", "initialHolds", "current", "event", "raw", "Secret", "Plain", "Checked"];
/** Prefixes reserved for the helpers a module may carry for itself, each named `<helper>_<module>`, and for local bindings. */
export const HELPERS = ["quotient", "remainder", "quotientBig", "remainderBig", "mapNew", "mapPut", "mapHas", "exact", "equal", "nth", "get", "reveal", "conceal", "lookup\\d+", "nthOr\\d+", "removeAt\\d+", "union\\d+", "typed\\d+", "snapshot", "adapter", "local"];

export interface Source {
  /** The line that opens the file, and one import line per spec this one imports. */
  header: string[];
  typedefs: Json[];
  vals: Json[];
  funs: Json[];
  sig: (d: Json) => { params: Param[]; result: Json };
  typeOf: (id: number) => Json;
  /** The doc comment that ties a definition to its rule in the spec; empty if it has none. */
  doc: (def: string) => string;
  rule: (def: string) => string | undefined;
  /** One of the module's own top-level names, as this rendering spells it. */
  local: (name: string) => string;
  /** The spec's file, for messages. */
  source: string;
  /** The generated module's name, which a brand of its own names. */
  module: string;
}

function adapterDocs(sender: boolean, output: boolean, pureTag: string) {
  const opaqueDoc = `/** The spec's opaque functions, which the program sets before it calls anything that uses them. */`;
  const invDoc = `/** Every \`always\` rule at once. Holds initially and after every transition.${pureTag} */`;
  const enabledDoc = `/** Do the rules allow this event${sender ? `, from this sender,` : ""} in this state?${pureTag} */`;
  const stepDoc = `/** Apply an event${sender ? ` from \`${SENDER}\`, whom the program knows from what it trusts, never from the event` : ""}. An event the rules do not allow leaves the state unchanged${output ? "; the result holds the state and what the event output" : ""}.${pureTag} */`;
  const parseEventDoc = `/**
 * Turn an untrusted value into an event, or undefined if it is not one. Use it wherever events enter the program:
 * the proofs assume whole numbers and plain data, and this is what makes that true. The result is a fresh copy
 * with exactly the fields the event has, so nothing the caller keeps can change it afterwards.${pureTag}
 */`;
  const parseStateDoc = `/**
 * Turn an untrusted value, such as a state loaded from storage, into a state, or undefined if it is not one. It must
 * have exactly the state's shape (no other fields, whole numbers within their declared bounds, sets that hold nothing
 * twice, prototype-free maps) and satisfy every \`always\` rule. The result is a fresh copy, so nothing the caller
 * keeps can change it afterwards.${pureTag}
 */`;
  const parseLegacyStateDoc = `/** Decode state persisted by Vibestack 0.3.4 and earlier, where every string map key has one extra "$".${pureTag} */`;
  const admitsDoc = `/** Who each transition's guard can admit: the senders that its conditions on \`${SENDER}\` alone do not refuse. */`;
  const parseSenderDoc = `/** Validate and copy the trusted sender supplied beside an event.${pureTag} */`;
  const toWireJsonDoc = `/** Serialize a value containing wide integers (\`bigint\`) to wire JSON as canonical decimal strings. @throws {never} */`;
  const encodeStateDoc = `/** Serialize a state to wire JSON, encoding wide integers (\`bigint\`) as canonical decimal strings. @throws {never} */`;
  return { opaqueDoc, invDoc, enabledDoc, stepDoc, parseEventDoc, parseStateDoc, parseLegacyStateDoc, admitsDoc, parseSenderDoc, toWireJsonDoc, encodeStateDoc };
}

function machineShape(types: Types, { sender, output }: Roles, state: string, storageCodec: boolean) {
  return {
    state, storageCodec,
    ...(sender ? { sender: types.tsType(sender) } : {}),
    ...(output ? { output: { type: types.tsType(output.type), item: types.valueType(types.resolve(output.out).elem) } } : {}),
  };
}

function adapterRules({ source, typedefs, rule }: Source, { transitions, subsets }: Roles, constant: ReturnType<typeof functionsOf>["constant"]) {
  const origins = {
    source,
    transitions: Object.fromEntries(transitions.map(({ name }) => [name, rule(name)])),
    guards: Object.fromEntries(transitions.map(({ name, guard }) => [name, guard && rule(guard)])),
    schemas: Object.fromEntries([
      ...typedefs.map(({ name }) => [name, rule(name)]),
      ...subsets.map(({ name, predicate }) => [name, rule(predicate)]),
    ]),
  };
  const shape = "{ readonly source: string; readonly transitions: Readonly<Record<string, string>>; readonly guards: Readonly<Record<string, string>>; readonly schemas: Readonly<Record<string, string>> }";
  return constant("adapter_rules", shape, "") + " = " + JSON.stringify(origins) + ";";
}

export function typescript(input: Source, roles: Roles, types: Types, print: Printer, helper: (which: string) => string, outputModule?: ModuleDeclarations): string {
  const { header, typedefs, vals, funs, sig, typeOf, doc, local: L, source, module } = input;
  const { tsType, typeDeclaration, valueType, parsers, hasWideInt } = types;
  const { fn, constant } = functionsOf(outputModule);
  const emit = (decl: Declared) => {
    outputModule?.types.push(decl);
    return declareType(decl);
  };
  print.prepare({ vals, funs, sig });
  const runtimeDoc = (text: string): string => {
    if (print.proof) return text;
    if (!text) return `/** @throws {never} */\n`;
    return text.replace(/\s*\*\/\n$/, " @throws {never} */\n");
  };
  const pureTag = print.proof ? "" : " @throws {never}";
  const valType = (d: Json): Json => (d.typeAnnotation && hasWideInt(d.typeAnnotation) ? d.typeAnnotation : typeOf(d.id));
  const funResult = (d: Json, inferredResult: Json): Json => (d.typeAnnotation?.res && hasWideInt(d.typeAnnotation.res) ? d.typeAnnotation.res : inferredResult);

  const { transitions, always, steps, laws, opaques, sender, output, refines } = roles;
  const state = roles.stateType && tsType(roles.stateType);
  // Where some transition has output, `step` returns it beside the state, and a transition without output outputs nothing.
  const nothing = output && `([] as ${tsType(output.out)})`;
  const outputs = (s: string) => (output ? `{ state: ${s}, out: ${nothing} }` : s);
  // A refining spec's step leaves the abstract state as it was, or takes the abstract step of its name (SPEC.md,
  // "Refinement"; gen/harness.ts, `refined`).
  const abstract = (n: string) => `${refines!.of.module}_${n}`;
  const refined = (t: Transition, before: string, after: string) => {
    const [from, to] = [before, after].map((s) => `${L(refines!.fn)}(${s})`);
    const u = refines!.of.transitions.find((u) => u.name === t.name);
    const guard = u?.guard ? `${abstract(u.guard)}(${[from, ...u.guardParams].join(", ")}) && ` : "";
    return `${to} === ${from}${u ? ` || (${guard}${to} === ${abstract(u.name)}(${[from, ...u.params.map((p) => p.name)].join(", ")})${u.emits ? ".state" : ""})` : ""}`;
  };
  // Who sent an event is never part of it: the program passes it to `enabled` and `step` from what it trusts.
  const carried = (t: Transition) => t.params.filter((p) => p.name !== SENDER);
  const by = sender ? [{ name: SENDER, type: tsType(sender) }] : [];
  const out: string[] = [...header, ``, ...typedefs.map((d) => doc(d.name) + emit(typeDeclaration(d, !print.proof)))];
  // Only in the code Node runs: what a predicate on a sum narrows to, for the shell to name.
  if (!print.proof) out.push(...roles.subsets.map((s) => doc(s.predicate) + emit({ name: s.name, shape: { kind: "literals", values: s.held, of: tsType(s.of) } })));
  // Only in the code Node runs: the values a predicate `valid<Name>` held of, which it narrows to as a type guard.
  const checked = (name: string) => (print.proof ? undefined : roles.checks.find((c) => c.predicate === name));
  if (!print.proof) out.push(...roles.checks.map((c) => doc(c.predicate) + emit({ name: c.name, shape: { kind: "checked", predicate: c.predicate, type: valueType(c.of), module } })));
  if (state) out.push(
    ``,
    `/** One variant per transition in the spec${sender ? `, without \`${SENDER}\`: who sent it is passed beside it` : ""}. */`,
    emit({ name: L("Event"), shape: { kind: "variants", key: "type", variants: transitions.map((t) => ({
      name: t.name, fields: carried(t).map((p) => ({ name: p.name, type: valueType(p.type, !print.proof, !print.proof) })),
    })) } }),
  );
  if (!print.proof && (state || typedefs.length || roles.subsets.length)) out.push("", adapterRules(input, roles, constant));
  // The program gives each opaque function, and replay the table a trace chose (simulate.ts, `standIn`). The proof
  // knows one only by its type and the laws assumed of it: LemmaScript declares an extern without its body.
  const { opaqueDoc, invDoc, enabledDoc, stepDoc, parseEventDoc, parseStateDoc, parseLegacyStateDoc, admitsDoc, parseSenderDoc, toWireJsonDoc, encodeStateDoc } = adapterDocs(!!sender, !!output, pureTag);
  const signature = (o: Opaque, arrow = ":") => `(${o.params.map((p) => `${p.name}: ${tsType(p.type)}`).join(", ")})${arrow} ${tsType(o.result)}`;
  if (opaques.length) out.push(
    ``,
    opaqueDoc,
    `//@ skip`,
    `${constant(L("opaque"), `{ ${opaques.map((o) => `${o.name}?: ${signature(o, " =>")}`).join("; ")} }`, opaqueDoc)} = {};`,
  );
  for (const o of opaques) out.push(
    ``,
    `${doc(o.name)}//@ extern`,
    `//@ pure`,
    fn(L(o.name), o.params.map((p) => ({ name: p.name, type: tsType(p.type) })), tsType(o.result), doc(o.name)),
    `  const given = ${L("opaque")}.${o.name};`,
    `  if (!given) throw new Error(${JSON.stringify(`${o.name} is opaque in ${source}: set opaque.${o.name} first`)});`,
    `  return given(${o.params.map((p) => p.name).join(", ")});`,
    `}`,
  );
  out.push(``, ...vals.map((d) => {
    const t = valType(d);
    return `${doc(d.name)}${constant(L(d.name), tsType(t), doc(d.name))} = ${print.constant(d.expr, d.typeAnnotation ?? t)};`;
  }));
  if (state) out.push(
    ``,
    invDoc,
    `//@ pure`,
    fn(L("inv"), [{ name: "current", type: state }], "boolean", invDoc),
    `  return ${always.length ? always.map((a) => `${L(a)}(current)`).join(" && ") : "true"};`,
    `}`,
  );
  for (const d of funs) {
    const { params, result } = sig(d);
    const ret = funResult(d, result);
    const t = transitions.find((t) => t.name === d.name);
    // One `ensures` per rule, so a failed proof names the rule that the transition breaks. The transition has no
    // precondition: its guarantees are conditional instead, so that a guard may itself look at the transition's result.
    const given = t && `(${L("inv")}(${params[0].name})${t.guard ? ` && ${L(t.guard)}(${[params[0].name, ...t.guardParams].join(", ")})` : ""}) ==> `;
    const after = t?.emits ? "\\result.state" : "\\result";
    const contract = t ? [
      ...(refines ? [`  //@ ensures ${given}(${refined(t, params[0].name, after)})`] : []),
      ...always.map((a) => `  //@ ensures ${given}${L(a)}(${after})`),
      ...steps.map((r) => `  //@ ensures ${given}${L(r.name)}(${[params[0].name, ...(r.via ? [JSON.stringify(t.name)] : []), after, ...(r.out ? [t.emits ? "\\result.out" : "[]"] : [])].join(", ")})`),
    ] : laws.some((l) => l.name === d.name) ? [`  //@ ensures \\result === true`] : [];
    out.push(
      ``,
      `${runtimeDoc(doc(d.name))}//@ pure`,
      fn(L(d.name), params.map((p) => ({ name: p.name, type: tsType(p.type) })),
        checked(d.name) ? params[0].name + " is " + checked(d.name)!.name : tsType(ret), runtimeDoc(doc(d.name))),
      ...contract,
      ...print.body(d.expr.expr, d.expr.params, d.typeAnnotation?.res ?? ret).map((l) => `  ${l}`),
      `}`,
    );
  }
  const call = (fn: string, params: string[]) => `${L(fn)}(${["current", ...params.map((p) => (p === SENDER ? p : `event.${p}`))].join(", ")})`;
  const admits = (t: Transition) => call(t.guard!, t.guardParams);
  const applies = (t: Transition) => call(t.name, t.params.map((p) => p.name));
  const when = (t: Transition) => `event.type === ${JSON.stringify(t.name)}`;
  // An event may carry more than its type names, which `parseEvent` drops; a state or a sender is exactly its type.
  const field = print.proof ? undefined : helper("adapter_field");
  if (field && state) out.push(...fieldReader(field));
  const carries = parsers(false, false, field);
  const events = transitions.map((t) => {
    const ps = carried(t);
    if (!ps.length) return `    if (type === ${JSON.stringify(t.name)}) return { type: ${JSON.stringify(t.name)} };`;
    const steps = ps.flatMap((p, i) => {
      const keyLit = JSON.stringify(p.name);
      return [
        `const r${i} = Object.hasOwn(raw, ${keyLit}) ? raw[${keyLit}] : undefined;`,
        `const p${i} = ${carries.parse(`r${i}`, p.type)};`,
        `if (p${i} === undefined) return undefined;`,
      ];
    });
    return `    if (type === ${JSON.stringify(t.name)}) { ${steps.join(" ")} return { ${[`type: ${JSON.stringify(t.name)}`, ...ps.map((p, i) => `${p.name}: p${i}`)].join(", ")} }; }`;
  });
  // As the spec declares the type, whose fields keep the names of their types, a secret's too: an inferred type may not.
  const whole = (t: Json, supportLegacyMapKeys = false) => {
    const exactly = parsers(true, supportLegacyMapKeys, field);
    const d = t.kind === "const" ? undefined : types.named(t);
    const expr = exactly.parse("x", d ? { kind: "const", name: d.name } : t);
    return { lines: exactly.lines().map((l) => `  ${l}`), expr, readsLegacyMapKeys: exactly.readsLegacyMapKeys() };
  };
  const stateParser = state ? whole(roles.stateType, !print.proof) : undefined;
  const storageCodec = stateParser?.readsLegacyMapKeys ?? false;
  const parseStateImpl = storageCodec ? helper("adapter_state") : L("parseState");
  const senderParser = sender ? whole(sender) : undefined;
  if (state && outputModule) outputModule.machine = machineShape(types, roles, state, storageCodec);
  if (state) out.push(
    ``,
    enabledDoc,
    `//@ pure`,
    fn(L("enabled"), [{ name: "current", type: state }, { name: "event", type: L("Event") }, ...by], "boolean", enabledDoc),
    ...transitions.map((t) => `  if (${when(t)}) return ${t.guard ? admits(t) : "true"};`),
    `  return false;`,
    `}`,
    ``,
    stepDoc,
    `//@ pure`,
    fn(L("step"), [{ name: "current", type: state }, { name: "event", type: L("Event") }, ...by], output ? tsType(output.type) : state, stepDoc),
    `  //@ requires ${L("inv")}(current)`,
    `  //@ ensures ${L("inv")}(\\result${output ? ".state" : ""})`,
    ...transitions.map((t) => {
      const condition = when(t);
      const guard = t.guard ? admits(t) : undefined;
      const result = t.emits ? applies(t) : outputs(applies(t));
      return `  if (${condition}) return ${guard ? `${guard} ? ${result} : ${outputs("current")}` : result};`;
    }),
    `  return ${outputs("current")};`,
    `}`,
    ``,
    parseEventDoc,
    `//@ skip`,
    fn(L("parseEvent"), [{ name: "x", type: "unknown" }], L("Event") + " | undefined", parseEventDoc),
    `  try {`,
    `    if (typeof x !== "object" || x === null || Array.isArray(x)) return undefined;`,
    `    const raw = x as Record<string, unknown>;`,
    `    const type = Object.hasOwn(raw, "type") ? raw.type : undefined;`,
    ...carries.lines().map((l) => `  ${l}`),
    ...events,
    `    return undefined;`,
    `  } catch {`,
    `    return undefined;`,
    `  }`,
    `}`,
    ``,
    parseStateDoc,
    `//@ skip`,
    ...(storageCodec ? [
      fn(L("parseState"), [{ name: "x", type: "unknown" }], state + " | undefined", parseStateDoc),
      `  return ${parseStateImpl}(x, false);`,
      `}`,
      ``,
      parseLegacyStateDoc,
      `//@ skip`,
      fn(L("parseLegacyState"), [{ name: "x", type: "unknown" }], state + " | undefined", parseLegacyStateDoc),
      `  return ${parseStateImpl}(x, true);`,
      `}`,
      ``,
      `//@ skip`,
    ] : []),
    storageCodec ? `function ${parseStateImpl}(x: unknown, legacyMapKeys: boolean): ${state} | undefined {` : fn(L("parseState"), [{ name: "x", type: "unknown" }], state + " | undefined", parseStateDoc),
    `  try {`,
    ...stateParser!.lines,
    `    const parsed: ${state} | undefined = ${stateParser!.expr};`,
    `    return parsed !== undefined && ${L("inv")}(parsed) ? parsed : undefined;`,
    `  } catch {`,
    `    return undefined;`,
    `  }`,
    `}`,
    ``,
    `/** Proof obligation: the initial state satisfies every \`always\` rule. */`,
    `export function ${L("initialHolds")}(): ${state} {`,
    `  //@ ensures ${L("inv")}(\\result)`,
    ...(refines ? [`  //@ ensures ${L(refines.fn)}(\\result) === ${abstract("initial")}`] : []),
    `  return ${L("initial")};`,
    `}`,
  );
  // Only in the code Node runs: the prover has the guards themselves.
  if (roles.admits && !print.proof) out.push(
    ``,
    admitsDoc,
    `${constant(L("admits"), `{ ${roles.admits.steps.map((s) => `readonly ${s.name}: readonly [${s.admitted.map((v) => JSON.stringify(v)).join(", ")}]`).join("; ")} }`, admitsDoc)} = { ${roles.admits.steps.map((s) => `${s.name}: [${s.admitted.map((v) => JSON.stringify(v)).join(", ")}]`).join(", ")} };`,
  );
  if (sender) out.push(
    ``,
    parseSenderDoc,
    `//@ skip`,
    fn(L("parseSender"), [{ name: "x", type: "unknown" }], tsType(sender) + " | undefined", parseSenderDoc),
    `  try {`,
    ...senderParser!.lines,
    `    return ${senderParser!.expr};`,
    `  } catch {`,
    `    return undefined;`,
    `  }`,
    `}`,
  );
  const usesWideInts = !print.proof && (
    print.usesBigInt
    || print.helpers.has("quotientBig")
    || print.helpers.has("remainderBig")
    || typedefs.some((d) => hasWideInt({ kind: "const", name: d.name }))
    || vals.some((d) => hasWideInt(valType(d)))
    || funs.some((d) => {
      const s = sig(d);
      return hasWideInt(funResult(d, s.result)) || s.params.some((p) => hasWideInt(p.type));
    })
    || (roles.stateType !== undefined && hasWideInt(roles.stateType))
  );
  if (outputModule) outputModule.usesBigInt = usesWideInts;
  if (usesWideInts) {
    out.push(
      ``,
      toWireJsonDoc,
      `//@ skip`,
      fn(L("toWireJson"), [{ name: "value", type: "unknown" }], "string", toWireJsonDoc),
      `  return JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v));`,
      `}`,
    );
    if (state) out.push(
      ``,
      encodeStateDoc,
      `//@ skip`,
      fn(L("encodeState"), [{ name: "current", type: state }], "string", encodeStateDoc),
      `  return ${L("toWireJson")}(current);`,
      `}`,
    );
  }
  if (state && storageCodec) out.push(...storageCodecLines(state, L, usesWideInts, fn));
  // The helpers come last: which are needed is known only once every definition has been printed.
  emitHelpers(print, helper, out);
  // A secret's brand, what generated code reads one as, and a check's brand are types of the machine runtime beside the module.
  const runtime = ["Checked", "Plain", "Secret"].filter((n) => out.some((line) => new RegExp(`\\b${n}<`).test(line)));
  if (runtime.length) out.splice(header.length, 0, `import type { ${runtime.join(", ")} } from "./_machine.ts";`);
  if (!print.proof && !typedefs.length && !vals.length && !funs.length && !opaques.length && !header.some((line) => line.startsWith("import "))) out.push("export {};");
  return [...out, ``].join("\n");
}

function fieldReader(field: string): string[] {
  return [
    "",
    `function ${field}(record: object, key: string | number): unknown {`,
    "  const property = Object.getOwnPropertyDescriptor(record, key);",
    "  return property?.enumerable && Object.hasOwn(property, \"value\") ? property.value : undefined;",
    "}",
  ];
}

function storageCodecLines(state: string, L: Source["local"], usesWideInts: boolean, fn: ReturnType<typeof functionsOf>["fn"]): string[] {
  const parseStoredStateDoc = `/** Decode versioned local storage or a state written by Vibestack 0.3.4 and earlier. @throws {never} */`;
  const encodeStoredStateDoc = `/** Record the format of string map keys in generated Machine storage. @throws {never} */`;
  const storageVersion = JSON.stringify("vibestack.state/1");
  return [
    ``,
    parseStoredStateDoc,
    `//@ skip`,
    fn(L("parseStoredState"), [{ name: "x", type: "unknown" }], state + " | undefined", parseStoredStateDoc),
    `  try {`,
    `    return Array.isArray(x) && x.length === 2 && x[0] === ${storageVersion}`,
    `      ? ${L("parseState")}(x[1]) : ${L("parseLegacyState")}(x);`,
    `  } catch {`,
    `    return undefined;`,
    `  }`,
    `}`,
    ``,
    encodeStoredStateDoc,
    `//@ skip`,
    fn(L("encodeStoredState"), [{ name: "current", type: state }], "string", encodeStoredStateDoc),
    `  return ${usesWideInts ? L("toWireJson") : "JSON.stringify"}([${storageVersion}, current]);`,
    `}`,
  ];
}

function emitHelpers(print: Printer, helper: (which: string) => string, out: string[]) {
  const pureTag = print.proof ? "" : " @throws {never}";
  print.recordComparisons.forEach(({ type, fields }, i) => out.push(
    ``,
    `//@ pure`,
    `export function ${helper(`equal_${i}`)}(a: ${type}, b: ${type}): boolean {`,
    `  return ${fields.map((f) => `a.${f} === b.${f}`).join(" && ")};`,
    `}`,
  ));
  print.lookups.forEach(({ map, key, of, stored }, i) => out.push(
    ``,
    `/** What a map holds for a key, or \`otherwise\` if it holds nothing for it.${pureTag} */`,
    `//@ pure`,
    `export function ${helper(`lookup${i}`)}(m: ${map}, k: ${key}, otherwise: ${of}): ${of} {`,
    `  const key = ${stored};`,
    // In Node's code the cast states what Object.hasOwn established, for projects that index strictly (noUncheckedIndexedAccess).
    `  return ${print.proof ? "key in m ? m[key]" : `Object.hasOwn(m, key) ? (m[key] as ${of})`} : otherwise;`,
    `}`,
  ));
  print.nthOrs.forEach((elem, i) => out.push(
    ``,
    `/** The element at index \`i\`, or \`otherwise\` if outside the list.${pureTag} */`,
    `//@ pure`,
    `export function ${helper(`nthOr${i}`)}(xs: ${elem}[], i: number, otherwise: ${elem}): ${elem} {`,
    `  return 0 <= i && i < xs.length ? ${print.proof ? "xs[i]" : `(xs[i] as ${elem})`} : otherwise;`,
    `}`,
  ));
  print.removeAts.forEach((elem, i) => out.push(
    ``,
    `/** The list without the element at index \`i\`, or unchanged if outside the list.${pureTag} */`,
    `//@ pure`,
    `export function ${helper(`removeAt${i}`)}(xs: ${elem}[], i: number): ${elem}[] {`,
    `  return 0 <= i && i < xs.length ? xs.slice(0, i).concat(xs.slice(i + 1)) : xs;`,
    `}`,
  ));
  print.unions.forEach((elem, i) => out.push(
    ``,
    `/** Set union keeping elements unique without re-evaluating either operand. */`,
    `//@ pure`,
    `export function ${helper(`union${i}`)}(a: ${elem}[], b: ${elem}[]): ${elem}[] {`,
    `  return a.concat(b.filter((set_x: ${elem}) => !a.includes(set_x)));`,
    `}`,
  ));
  // Only in the prover's code, which states a type where LemmaScript would not know it (Expected in print.ts).
  print.typings.forEach((type, i) => out.push(
    ``,
    `/** A value of type ${type}, as the prover reads it. */`,
    `//@ pure`,
    `export function ${helper(`typed${i}`)}(x: ${type}): ${type} {`,
    `  return x;`,
    `}`,
  ));
  // Only in the code Node runs, which checks what the proof takes as given (Scope.proof in print.ts).
  if (print.helpers.has("mapNew")) out.push(
    ``,
    `/** A prototype-free map holding the given entries, safe for any string key including \`__proto__\` and \`constructor\`. @throws {never} */`,
    `export function ${helper("mapNew")}<K extends string | number, V>(entries?: readonly (readonly [K, V])[]): Record<K, V> {`,
    `  const m = Object.create(null) as Record<K, V>;`,
    `  if (entries) for (const [k, v] of entries) m[k] = v;`,
    `  return m;`,
    `}`,
  );
  if (print.helpers.has("mapPut")) out.push(
    ``,
    `/** Copy a map with one key set, keeping a null prototype so no key can touch \`Object.prototype\`. @throws {never} */`,
    `export function ${helper("mapPut")}<K extends string | number, V>(m: Record<K, V>, k: NoInfer<K>, v: NoInfer<V>): Record<K, V> {`,
    `  const next = Object.assign(Object.create(null), m) as Record<K, V>;`,
    `  next[k] = v;`,
    `  return next;`,
    `}`,
  );
  if (print.helpers.has("mapHas")) out.push(
    ``,
    `/** Whether a map holds \`k\` as an own key. @throws {never} */`,
    `export function ${helper("mapHas")}<K extends string | number, V>(m: Record<K, V>, k: NoInfer<K>): boolean {`,
    `  return Object.hasOwn(m, k);`,
    `}`,
  );
  if (print.helpers.has("exact")) out.push(
    ``,
    `/** An integer result, which must be exact: past 2^53 a number is rounded, where Quint's and the proof's integers are not. */`,
    `export function ${helper("exact")}(n: number): number {`,
    `  if (!Number.isSafeInteger(n)) throw new RangeError("an integer result is beyond the safe range from -(2^53 - 1) to 2^53 - 1");`,
    `  return n === 0 ? 0 : n;`,
    `}`,
  );
  if (print.helpers.has("equal")) out.push(
    ``,
    `/** Equality by structure, as Quint and the proof compare records, lists, maps and variants (none holds a set).${pureTag} */`,
    `export function ${helper("equal")}(a: unknown, b: unknown): boolean {`,
    `  if (a === b) return true;`,
    `  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;`,
    `  if (Array.isArray(a)) {`,
    `    if (!Array.isArray(b) || a.length !== b.length) return false;`,
    `    for (let i = 0; i < a.length; i++) if (!${helper("equal")}(a[i], b[i])) return false;`,
    `    return true;`,
    `  }`,
    `  if (Array.isArray(b)) return false;`,
    `  const keys = Object.keys(a);`,
    `  return keys.length === Object.keys(b).length`,
    `    && keys.every((k) => Object.hasOwn(b, k) && ${helper("equal")}((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));`,
    `}`,
  );
  // Only in the code Node runs, where a secret is a brand that generated code alone reads and makes (Scope.sealing in print.ts).
  if (print.helpers.has("reveal")) out.push(
    ``,
    `/** What a secret holds, for an operator, or for a place a rule reads it into. */`,
    `function ${helper("reveal")}<T>(x: T): Plain<T> {`,
    `  return x as unknown as Plain<T>;`,
    `}`,
  );
  if (print.helpers.has("conceal")) out.push(
    ``,
    `/** A plain value, put where its secret type is wanted. */`,
    `function ${helper("conceal")}<T>(x: NoInfer<T> | NoInfer<Plain<T>>): T {`,
    `  return x as T;`,
    `}`,
  );
  if (print.helpers.has("nth")) out.push(
    ``,
    `/** An element of a list, which must hold it. */`,
    `export function ${helper("nth")}<T>(xs: T[], i: number): T {`,
    `  if (!(0 <= i && i < xs.length)) throw new RangeError("the list index is outside the bounds of the list");`,
    `  return xs[i] as T;`,
    `}`,
  );
  if (print.helpers.has("get")) out.push(
    ``,
    `/** What a map holds for a key, which it must hold. */`,
    `export function ${helper("get")}<K extends string | number, T>(m: Record<K, T>, key: K): T {`,
    `  if (!Object.hasOwn(m, key)) throw new RangeError("the map has no entry for that key");`,
    `  return m[key] as T;`,
    `}`,
  );
  if (print.helpers.has("quotient")) out.push(
    ``,
    `/** Whole-number division as Quint does it: towards zero. */`,
    `//@ pure`,
    `export function ${helper("quotient")}(a: number, b: number): number {`,
    `  //@ requires b !== 0`,
    ...(print.proof ? [] : [`  if (b === 0) throw new RangeError("an integer cannot be divided by zero");`]),
    `  return (a < 0 === b < 0 ? 1 : -1) * Math.floor(Math.abs(a) / Math.abs(b)) + 0;`,
    `}`,
  );
  if (print.helpers.has("remainder")) out.push(
    ``,
    `/** The remainder of that division; it has the sign of the dividend. */`,
    `//@ pure`,
    `export function ${helper("remainder")}(a: number, b: number): number {`,
    `  //@ requires b !== 0`,
    `  return a - b * ${helper("quotient")}(a, b)${print.proof ? "" : " + 0"};`,
    `}`,
  );
  if (print.helpers.has("quotientBig")) out.push(
    ``,
    `/** Wide-integer division as Quint does it: truncating towards zero. */`,
    `//@ pure`,
    `export function ${helper("quotientBig")}(a: bigint, b: bigint): bigint {`,
    `  //@ requires b !== 0n`,
    ...(print.proof ? [] : [`  if (b === 0n) throw new RangeError("a wide integer cannot be divided by zero");`]),
    `  return a / b;`,
    `}`,
  );
  if (print.helpers.has("remainderBig")) out.push(
    ``,
    `/** Wide-integer remainder; it takes the sign of the dividend. */`,
    `//@ pure`,
    `export function ${helper("remainderBig")}(a: bigint, b: bigint): bigint {`,
    `  //@ requires b !== 0n`,
    ...(print.proof ? [] : [`  if (b === 0n) throw new RangeError("a wide integer cannot be divided by zero");`]),
    `  return a % b;`,
    `}`,
  );
}
