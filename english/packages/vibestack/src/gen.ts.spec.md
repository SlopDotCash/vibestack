# gen.ts

*Source: [packages/vibestack/src/gen.ts](../../../../packages/vibestack/src/gen.ts) · TypeScript · rev `dfdb456fdde5`*

## Types & Contracts

- **`Model`** *(interface)* — `name: string`, `source: string`, `imports: string[]`, readonly `ir: ModuleIR`, `render: (prefix: string, docs?: boolean) => string`, `proofTypeOfConstant: (name: string) => string | undefined`, `fair: Map<string, Fairness>`, `within: Map<string, number>`, `evals: Eval[]`, `uncompared: string[]`, `decode: (type: Json, itf: any) => any`, `canon: (type: Json, value: any) => any`, `holdsSet: (type: Json) => boolean`, `shape: ComparisonShape | undefined`, `outputShape: ComparisonShape | undefined`, `exports: { types: string[]; values: string[]; variants: string[]; visible: Json[…`, `ts: string`, `harness: string`, `guardHarness: string`, `guideNames: readonly string[]`, `witness?: { harness: string; paths: Map<string, string[]> }`, `refusal?: { harness: string; guards: ReadonlySet<string> }`, `kind?: Kind` · [gen.ts:25–65](../../../../packages/vibestack/src/gen.ts#L25-L65)
- **`Origin`** *(interface)* — Where a definition came from in the spec, for doc comments and diagnostics. (`rule: string`, `line: number`) · [gen.ts:108](../../../../packages/vibestack/src/gen.ts#L108)

## Behavior

### `kindModel(name, source, imports, kind)`

The model of a kind: what it declares, and nothing to generate, simulate or prove. Quint evaluates a kind's rules on its instances, and no program runs them.

*Takes `name: string`, `source: string`, `imports: string[]`, `kind: Kind`; returns `Model`.*

- Computes `emptyRoles` as `{ stateType: undefined, transitions: [], always: [], sometimes: [], steps: [], lead…`.
- Computes `inferred` as `() => undefined`.
- Computes `ir` as `{ name, source, imports, typeOnly: [], links: [], localTypedefs: [], typedefs: [], …`.
- **`render()`** — Returns `""`.
- **`proofTypeOfConstant()`** — Returns `undefined`.
- **`decode(_type, value)`** — Returns `value`.
- **`canon(_type, value)`** — Returns `value`.
- **`holdsSet()`** — Returns `false`.

*Source: [gen.ts:71–105](../../../../packages/vibestack/src/gen.ts#L71-L105)*

### `taken(n)`

Whether a name is one gen, TypeScript or an Effect adapter keeps for itself, which a spec's instance cannot take either.

*Takes `n: string`; returns `boolean`.*

Returns `TAKEN.has(n) || GENERATED.test(n) || ADAPTER.includes(n)`.

*Source: [gen.ts:119](../../../../packages/vibestack/src/gen.ts#L119)*

### `concreteWitnesses(defs, roles, at)`

*Takes `defs: Json[]`, `roles: Roles`, `at: (name: string) => string`; returns `Map<string, WitnessStep[]>`.*

- Computes `tuple` as `(value: Json): Json[] | undefined => value.kind === "app" && value.opcode === "Tup"…`.
- Computes `transitions` as `new Map(roles.transitions.map((t) => [t.name, t]))`.
- Computes `count` as `(t: Roles["transitions"][number]) => t.params.length + Number(!!roles.sender && !t.…`.
- Computes `stepsFor` as `(def: Json) => { const target: string = def.name.slice(WITNESS_PREFIX.length); cons…`.
- Returns `new Map(defs.map(stepsFor))`.

*Source: [gen.ts:125–150](../../../../packages/vibestack/src/gen.ts#L125-L150)*

### `orderedConstants(code)`

Eager values may read later declarations, including through function calls. Follow Quint's local bindings.

*Takes `code: Json[]`; returns `any[]`.*

- Computes `definitions` as `new Map(code.map((d) => [d.name, d]))`.
- Computes `seen` as `new Set<string>()`.
- Computes `values` as `[]`.
- Helper **`visit(def)`:**
  - Returns if `seen` already contains `def.name`.
  - Calls `seen.add(def.name)`.
  - Helper **`read(e, locals)`:**
    - **If** `e.kind` is "let":
      - Calls `read(e.opdef.expr, locals)`.
      - Calls `read(e.expr, new Set([...locals, e.opdef.name]))`.
    - **Otherwise:**
      - **If** `e.kind` is "lambda":
        - Calls `read(e.expr, new Set([...locals, ...e.params.map((p: Json) => p.name)]))`.
      - **Otherwise:**
        - **If** `e.kind` is "name" or `e.kind` is "app":
          - Computes `name` as `e.kind === "name" ? e.name : e.opcode`.
          - Calls `definitions.get(name)` (as `dep`).
          - If `dep` and `locals` does not contain `name`, calls `visit(dep)`.
          - **If** `e.kind` is "app":
            - **For const arg of e.args:**
              - Calls `read(arg, locals)`.
  - Calls `read(def.expr, new Set())`.
  - If `def.qualifier` is "pureval", calls `values.push(def)`.
- **For const def of code:**
  - If `def.qualifier` is "pureval", calls `visit(def)`.
- Returns `values`.

*Source: [gen.ts:153–178](../../../../packages/vibestack/src/gen.ts#L153-L178)*

### `generate(ir, name, source, origin, deps)`

*Takes `ir: Json`, `name: string`, `source: string`, `origin: (def: string) => Origin | undefined`, `deps: Map<string, Model>`; returns `Model`.*

- Computes `module` as `ir.modules.find((m: Json) => m.name === name) ?? fail(`module ${name} not found`)`.
- Calls `module.declarations.toSorted((a: Json, b: Json) => a.id - b.id)` (as `decls`).
- Computes `stem` as `(file: string) => file.replaceAll(path.sep, "/").replace(/^(?:spec|std)\//, "").rep…`.
- Calls `decls.filter((d) => d.kind === "import").map((d) => { const dep = deps.get(d.protoName)…` (as `links`).
- Calls `links.map((l) => l.module)` (as `imports`).
- Calls `imports.find((m, i) => imports.indexOf(m) !== i)` (as `twice`).
- If `twice`, calls `fail(`${twice} is imported twice; import a spec once, either as it is or under one name…`.
- Computes `qualify` as `(alias: string | undefined, n: string) => (alias ? `${alias}::${n}` : n)`.
- Computes `imported` as `(kind: "values" | "variants") => links.flatMap((l) => l.exports[kind].map((n) => [q…`.
- Computes `cameFrom` as `new Map(imported("values"))`.
- Calls `decls.filter((d) => d.kind === "typedef")` (as `localTypedefs`).
- **For const d of localTypedefs:**
  - Updates `d.module = name`.
- Calls `localTypedefs.flatMap((t) => (t.type.kind === "sum" ? t.type.fields.fields.map((f: Json…` (as `localVariants`).
- Computes `localVariantSet` as `new Set(localVariants)`.
- Computes `variants` as `new Set([...localVariants, ...imported("variants").map(([n]) => n)])`.
- Calls `decls.filter((d) => d.kind === "def" && !localVariantSet.has(d.name) && !BUILTIN.test(d…` (as `defs`).
- **For const d of [...decls.filter((d) => !["def", "typedef", "impo…:**
  - Calls `fail(`${d.name ?? d.kind}: only types, imports, \`pure val\` and \`pure def\` belong in…`.
- Computes `inferred` as `(id: number): Json | undefined => ir.types[id]?.type`.
- Calls `typeOfIn(inferred)` (as `typeOf`).
- Computes `isSampleSet` as `(d: Json) => d.qualifier === "pureval" && d.name.endsWith("Values") && inferred(d.i…`.
- Calls `defs.filter(isSampleSet).map((d) => ({ name: d.name as string, elem: inferred(d.id)!.el…` (as `ownSamples`).
- Calls `defs.filter((d) => d.qualifier === "pureval" && /^(weight|fair|within)_/.test(d.name))` (as `settings`).
- Calls `defs.filter((d) => d.qualifier === "pureval" && d.name.startsWith(WITNESS_PREFIX))` (as `examples`).
- Calls `defs.filter((d) => d.qualifier === "pureval" && d.name.startsWith(REFUSAL_PREFIX))` (as `refusalExamples`).
- Computes `guides` as `[...examples, ...refusalExamples]`.
- Computes `settingSet` as `new Set(settings)`.
- Computes `guideSet` as `new Set(guides)`.
- Calls `defs.filter((d) => !isSampleSet(d) && !settingSet.has(d) && !guideSet.has(d))` (as `code`).
- Computes `simulatorOnly` as `new Set([...ownSamples, ...settings, ...guides, ...links.flatMap((l) => l.exports.s…`.
- Calls `decls.filter((d) => d.kind === "const")` (as `consts`).
- **For const d of consts:**
  - If `d.typeAnnotation?.kind` is not "oper" or `d.typeAnnotation.args.length` is missing or false, calls `fail(`${d.name}: a \`const\` is an opaque function, written \`const ${d.name}: (A, B) =…`.
- Computes `localNames` as `new Set([...code, ...consts].map((d) => d.name as string))`.
- Computes `beneathVisited` as `new Set<string>()`.
- Computes `collectBeneath` as `(m: string) => { if (beneathVisited.has(m)) return; beneathVisited.add(m); for (con…`.
- **For const m of imports:**
  - Calls `collectBeneath(m)`.
- Computes `prefixes` as `[...beneathVisited]`.
- Computes `bind` as `(n: string, witness = false): string => { const owner = prefixes.find((m) => n.star…`.
- Calls `[...defs, ...localTypedefs, ...consts].forEach((d) => bind(d.name, guideSet.has(d)))`.
- Computes `requalify` as `(t: Json, alias: string | undefined): Json => !alias || t === null || typeof t !== …`.
- Computes `seen` as `new Set<string>()`.
- Calls `[ ...links.flatMap((l) => l.exports.visible.map((d) => ({ ...d, type: requalify(d.type,…` (as `typedefs`).
- Calls `[...new Set(typedefs.map((d) => d.module as string))].filter((m) => m !== name && !impo…` (as `typeOnly`).
- Calls `typeWalks(typedefs, name)` (as `types`).
- Computes `samples` as `new Map<string, { elem: Json; ref: string; line: number | undefined }>([ ...links.f…`.
- Computes `sigCache` as `new WeakMap<object, { params: Param[]; result: Json }>()`.
- Computes `sig` as `(d: Json) => { let known = sigCache.get(d); if (!known) { const t = typeOf(d.id); c…`.
- Calls `orderedConstants(code)` — Eager values may read later declarations, including through function calls. Follow Quint's local bindings. (as `vals`).
- Computes `constantIds` as `new Map<string, number>(vals.map((value) => [value.name, value.id]))`.
- Calls `code.filter((d) => d.qualifier === "puredef")` (as `funs`).
- **For const d of funs:**
  - If `d.expr.kind` is not "lambda", calls `fail(`${d.name}: a \`pure def\` takes parameters; for a constant write \`pure val ${d.n…`.
- **For const v of vals:**
  - If `RULE_OR_GUARD.test(v.name)` and `typeOf(v.id).kind` is "bool", calls `fail(`${v.name}: a rule or guard is a \`pure def\` with parameters (SPEC.md, "What goes…`.
- Calls `vals.find((d) => d.name === "initial")` (as `initial`).
- Calls `links.flatMap((l): ImportedMachine[] => { const dep = deps.get(l.module)!; const spelle…` (as `machines`).
- Calls `classify(funs, initial && typeOf(initial.id), sig, types, machines)` (as `declared`).
- Computes `at` as `(d: string) => `${d} (${source}${origin(d) ? `:${origin(d)!.line}` : ""})``.
- Calls `consts.map((d) => { const params: Param[] = d.typeAnnotation.args.map((type: Json, i: n…` (as `opaques`).
- Computes `free` as `(n: string) => !TAKEN.has(n) && !GENERATED.test(n) && !localNames.has(n) && !varian…`.
- Calls `subsets(funs, vals, variants, sig, free, types).filter((one, at, all) => all.findIndex(…` (as `found`).
- Computes `roles` as `{ ...declared, laws: declared.laws.filter((l) => !opaques.some((o) => o.laws.includ…`.
- Calls `checkSecrets({ funs, vals, sig, inferred, where: at, variants }, roles, types)`.
- Calls `roles.transitions.map((t) => t.name)` (as `events`).
- Computes `setting` as `(kind: string, targets: string[], what: string, ok: (e: Json) => boolean, want: str…`.
- Computes `count` as `(e: Json) => e.kind === "int" && e.value >= 1 && e.value <= 100`.
- Calls `setting("weight", events, "transition", count, "a whole number from 1 to 100: how many …` (as `weights`).
- Calls `setting("within", roles.leadsTo, "leadsTo rule", count, "a whole number from 1 to 100: …` (as `within`).
- Calls `setting("fair", events, "transition", (e) => e.kind === "str" && ["weak", "strong"].inc…` (as `fair`).
- If `fair.size` and `roles.leadsTo.length` is missing or false, calls `fail(`${[...fair.keys()].map((e) => `fair_${e}`).join(", ")}: fairness matters only to …`.
- Computes `doc` as `(d: string) => (origin(d) ? `/** ${origin(d)!.rule.replace(/\*\//g, "* /").replace(…`.
- Computes `importLine` as `(l: (typeof links)[number]) => { const item = (n: string, isType: boolean) => `${is…`.
- Computes `header` as `[ `// GENERATED from ${source} by vibestack/spec.ts. Do not edit: change the spec a…`.
- Computes `bundleHeader` as `links.length || typeOnly.length ? [""] : header`.
- Calls `typeWalks(typedefs, name, `${name}_`)` (as `proofTypes`).
- Computes `proofTypeOfConstant` as `(constant: string) => { const id = constantIds.get(constant); return id === undefin…`.
- Computes `importedConstantType` as `(reference: string) => { const module = cameFrom.get(reference); return module === …`.
- Computes `importedDeclaredType` as `(reference: string): Json | undefined => { const module = cameFrom.get(reference); …`.
- Computes `render` as `(prefix: string, docs = true, proof = true): string => { const local = (n: string) …`.
- Calls `render("", true, false)` (as `ts`).
- Computes `refusals` as `new Map<string, string>()`.
- **For const example of refusalExamples:**
  - Calls `example.name.slice(REFUSAL_PREFIX.length)` (as `guard`).
  - Calls `funs.find((f) => f.name === guard)` (as `definition`).
  - If `definition` is missing or false or `!roles.transitions.some((t) => t.guard === guard)`, calls `fail(`${at(example.name)}: name a transition guard after \`${REFUSAL_PREFIX}\``)`.
  - If `opaques.length`, calls `fail(`${at(example.name)}: an initial refusal example requires a model without opaque f…`.
  - Calls `sig(definition).params.slice(1)` (as `params`).
  - Computes `value` as `example.expr`.
  - If `value.kind` is not "app" or `value.opcode` is not "Rec" or `params.length` is missing or false or `value.args.length` is not `2 * params.length`, calls `fail(`${at(example.name)}: give a record with one field for each argument of ${guard} a…`.
  - Computes `fields` as `new Map<string, Json>()`.
  - **For let i = 0; i < value.args.length; i += 2:**
    - Saves `value.args[i].value` in `fields`.
  - **For const { name, type } of params:**
    - Calls `fields.get(name)` (as `field`).
    - If `field` is missing or false, calls `fail(`${at(example.name)}: the refusal record needs the argument ${name} of ${guard}`)`.
    - If `types.shape(typeOf(field.id))` is not `types.shape(type)`, calls `fail(`${at(example.name)}: the refusal argument ${name} does not have the type expected…`.
  - Saves `guard` in `refusals`.
- Calls `harness(name, source, [...imports, ...typeOnly], funs, sig, samples, roles, types, { we…` (as `run`).
- **For const [guard, declaration] of refusals:**
  - Calls `run.evals.find((e) => e.name === guard)` (as `evaluation`).
  - If `evaluation?.params[0]?.from` is not "state" or `!evaluation.params.slice(1).every((p) => p.from === "pick")`, calls `fail(`${at(declaration)}: ${guard} must be a sampled guard of the current state and its…`.
- Calls `concreteWitnesses(examples, roles, at)` (as `witnesses`).
- Computes `witness` as `witnesses.size ? { harness: harness(name, source, [...imports, ...typeOnly], funs, …`.
- Computes `refusal` as `run.refusalHarness ? { harness: run.refusalHarness, guards: new Set(refusals.keys()…`.
- Computes `moduleIr` as `{ name, source, imports, typeOnly, links, localTypedefs, typedefs, vals, funs, cons…`.
- Returns `{ name, source, imports, ir: moduleIr, ...roles, fair, within, evals: run.evals, uncompar…`.

*Source: [gen.ts:180–451](../../../../packages/vibestack/src/gen.ts#L180-L451)*
