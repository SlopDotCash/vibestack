# gen.ts

*Source: [packages/vibestack/src/gen.ts](../../../../packages/vibestack/src/gen.ts) · TypeScript · rev `dfdb456fdde5`*

## Types & Contracts

- **`Model`** *(interface)* — `name: string`, `source: string`, `imports: string[]`, readonly `ir: ModuleIR`, `render: (prefix: string, docs?: boolean) => string`, `proofTypeOfConstant: (name: string) => string | undefined`, `fair: Map<string, Fairness>`, `within: Map<string, number>`, `evals: Eval[]`, `uncompared: string[]`, `decode: (type: Json, itf: any) => any`, `canon: (type: Json, value: any) => any`, `holdsSet: (type: Json) => boolean`, `shape: ComparisonShape | undefined`, `outputShape: ComparisonShape | undefined`, `exports: { types: string[]; values: string[]; variants: string[]; visible: Json[…`, `ts: string`, `harness: string`, `guardHarness: string`, `guideNames: readonly string[]`, `witness?: { harness: string; paths: Map<string, string[]> }`, `refusal?: { harness: string; guards: ReadonlySet<string> }`, `kind?: Kind` · [gen.ts:25–65](../../../../packages/vibestack/src/gen.ts#L25-L65)
- **`Origin`** *(interface)* — Where a definition came from in the spec, for doc comments and diagnostics. (`rule: string`, `line: number`) · [gen.ts:108](../../../../packages/vibestack/src/gen.ts#L108)

## Behavior

### `kindModel(name, source, imports, kind)`

The model of a kind: what it declares, and nothing to generate, simulate or prove. Quint evaluates a kind's rules on its instances, and no program runs them.

*Takes `name` (`string`), `source` (`string`), `imports` (`string[]`), and `kind` (`Kind`); returns `Model`.*

- Sets the empty roles to `{ stateType: undefined, transitions: [], always: [], sometimes: [], steps: [], lead…`.
- Sets the inferred to `() => undefined`.
- Sets the ir to `{ name, source, imports, typeOnly: [], links: [], localTypedefs: [], typedefs: [], …`.
- **`render()`** — Returns "".
- **`proofTypeOfConstant()`** — Returns nothing (`undefined`).
- **`decode(_type, value)`** — Returns the value.
- **`canon(_type, value)`** — Returns the value.
- **`holdsSet()`** — Returns false.

*Source: [gen.ts:71–105](../../../../packages/vibestack/src/gen.ts#L71-L105)*

### `taken(n)`

Whether a name is one gen, TypeScript or an Effect adapter keeps for itself, which a spec's instance cannot take either.

*Takes `n` (`string`); returns `boolean`.*

Returns whether the taken (`TAKEN`) already contains the n or `GENERATED.test(n)` or `ADAPTER.includes(n)`.

*Source: [gen.ts:119](../../../../packages/vibestack/src/gen.ts#L119)*

### `concreteWitnesses(defs, roles, at)`

*Takes `defs` (`Json[]`), `roles` (`Roles`), and `at` (`(name: string) => string`); returns `Map<string, WitnessStep[]>`.*

- Sets the tuple to `(value: Json): Json[] | undefined => value.kind === "app" && value.opcode === "Tup"…`.
- Sets the transitions to `new Map(roles.transitions.map((t) => [t.name, t]))`.
- Sets the count to `(t: Roles["transitions"][number]) => t.params.length + Number(!!roles.sender && !t.…`.
- Sets the steps for to `(def: Json) => { const target: string = def.name.slice(WITNESS_PREFIX.length); cons…`.
- Returns `new Map(defs.map(stepsFor))`.

*Source: [gen.ts:125–150](../../../../packages/vibestack/src/gen.ts#L125-L150)*

### `orderedConstants(code)`

Eager values may read later declarations, including through function calls. Follow Quint's local bindings.

*Takes `code` (`Json[]`); returns `any[]`.*

- Sets the definitions to `new Map(code.map((d) => [d.name, d]))`.
- Sets the seen to whether `new Set<string>()`.
- Sets the values to an empty list.
- Helper **`visit(def)`:**
  - Returns if the seen already contains the def's name.
  - Adds the def's name to the seen.
  - Helper **`read(e, locals)`:**
    - When the e is a let:
      - Calls `read(e.opdef.expr, locals)`.
      - Calls `read(e.expr, new Set([...locals, e.opdef.name]))`.
    - Otherwise:
      - When the e is a lambda:
        - Calls `read(e.expr, new Set([...locals, ...e.params.map((p: Json) => p.name)]))`.
      - Otherwise:
        - When the e is a name or the e is an app:
          - Sets the name to the e's name when the e is a name, otherwise the e's opcode.
          - Looks up the name in the definitions.
          - If the dep exists and the locals does not contain the name, calls `visit(dep)`.
          - When the e is an app:
            - Walks through each argument in the e's arguments:
              - Calls `read(arg, locals)`.
  - Calls `read(def.expr, new Set())`.
  - If the def's qualifier is "pureval", appends the def to the values.
- Walks through each def in the code:
  - If its qualifier is "pureval", calls `visit(def)`.
- Returns the values.

*Source: [gen.ts:153–178](../../../../packages/vibestack/src/gen.ts#L153-L178)*

### `generate(ir, name, source, origin, deps)`

*Takes `ir` (`Json`), `name` (`string`), `source` (`string`), `origin` (`(def: string) => Origin | undefined`), and `deps` (`Map<string, Model>`); returns `Model`.*

- Sets the module to `ir.modules.find((m: Json) => m.name === name) ?? fail(`module ${name} not found`)`.
- Calls `module.declarations.toSorted((a: Json, b: Json) => a.id - b.id)`.
- Sets the stem to `(file: string) => file.replaceAll(path.sep, "/").replace(/^(?:spec|std)\//, "").rep…`.
- Calls `decls.filter((d) => d.kind === "import").map((d) => { const dep = deps.get(d.protoName)…`.
- Calls `links.map((l) => l.module)`.
- Finds the entry in the imports `(m, i) => imports.indexOf(m) !== i`.
- If the twice exists, calls `fail(`${twice} is imported twice; import a spec once, either as it is or under one name…`.
- Sets the qualify to `(alias: string | undefined, n: string) => (alias ? `${alias}::${n}` : n)`.
- Sets the imported to `(kind: "values" | "variants") => links.flatMap((l) => l.exports[kind].map((n) => [q…`.
- Sets the came from to `new Map(imported("values"))`.
- Calls `decls.filter((d) => d.kind === "typedef")`.
- Walks through each d in the local typedefs:
  - Updates `d.module = name`.
- Calls `localTypedefs.flatMap((t) => (t.type.kind === "sum" ? t.type.fields.fields.map((f: Json…`.
- Sets the local variant set to `new Set(localVariants)`.
- Sets the variants to `new Set([...localVariants, ...imported("variants").map(([n]) => n)])`.
- Calls `decls.filter((d) => d.kind === "def" && !localVariantSet.has(d.name) && !BUILTIN.test(d…`.
- Walks through each d in `[...decls.filter((d) => !["def", "typedef", "import", "cons…`:
  - Calls `fail(`${d.name ?? d.kind}: only types, imports, \`pure val\` and \`pure def\` belong in…`.
- Sets the inferred to `(id: number): Json | undefined => ir.types[id]?.type`.
- Calls `typeOfIn(inferred)`.
- Sets the is sample set to `(d: Json) => d.qualifier === "pureval" && d.name.endsWith("Values") && inferred(d.i…`.
- Calls `defs.filter(isSampleSet).map((d) => ({ name: d.name as string, elem: inferred(d.id)!.el…`.
- Calls `defs.filter((d) => d.qualifier === "pureval" && /^(weight|fair|within)_/.test(d.name))`.
- Calls `defs.filter((d) => d.qualifier === "pureval" && d.name.startsWith(WITNESS_PREFIX))`.
- Calls `defs.filter((d) => d.qualifier === "pureval" && d.name.startsWith(REFUSAL_PREFIX))`.
- Sets the guides to `[...examples, ...refusalExamples]`.
- Sets the setting set to `new Set(settings)`.
- Sets the guide set to `new Set(guides)`.
- Calls `defs.filter((d) => !isSampleSet(d) && !settingSet.has(d) && !guideSet.has(d))`.
- Sets the simulator only to `new Set([...ownSamples, ...settings, ...guides, ...links.flatMap((l) => l.exports.s…`.
- Calls `decls.filter((d) => d.kind === "const")`.
- Walks through each d in the consts:
  - If its type annotation kind is not "oper" or its type annotation arguments length is missing, calls `fail(`${d.name}: a \`const\` is an opaque function, written \`const ${d.name}: (A, B) =…`.
- Sets the local names to `new Set([...code, ...consts].map((d) => d.name as string))`.
- Sets the beneath visited to whether `new Set<string>()`.
- Sets the collect beneath to `(m: string) => { if (beneathVisited.has(m)) return; beneathVisited.add(m); for (con…`.
- Walks through each m in the imports:
  - Calls `collectBeneath(m)`.
- Sets the prefixes to `[...beneathVisited]`.
- Sets the bind to `(n: string, witness = false): string => { const owner = prefixes.find((m) => n.star…`.
- Calls `[...defs, ...localTypedefs, ...consts].forEach((d) => bind(d.name, guideSet.has(d)))`.
- Sets the requalify to `(t: Json, alias: string | undefined): Json => !alias || t === null || typeof t !== …`.
- Sets the seen to whether `new Set<string>()`.
- Calls `[ ...links.flatMap((l) => l.exports.visible.map((d) => ({ ...d, type: requalify(d.type,…`.
- Calls `[...new Set(typedefs.map((d) => d.module as string))].filter((m) => m !== name && !impo…`.
- Calls `typeWalks(typedefs, name)`.
- Sets the samples to whether `new Map<string, { elem: Json; ref: string; line: number | undefined }>([ ...links.f…`.
- Sets the sig cache to whether `new WeakMap<object, { params: Param[]; result: Json }>()`.
- Sets the sig to `(d: Json) => { let known = sigCache.get(d); if (!known) { const t = typeOf(d.id); c…`.
- Calls `orderedConstants(code)` (Eager values may read later declarations, including through function calls. Follow Quint's local bindings.).
- Sets the constant IDs to `new Map<string, number>(vals.map((value) => [value.name, value.id]))`.
- Calls `code.filter((d) => d.qualifier === "puredef")`.
- Walks through each d in the funs:
  - If its expr kind is not "lambda", calls `fail(`${d.name}: a \`pure def\` takes parameters; for a constant write \`pure val ${d.n…`.
- Walks through each v in the vals:
  - If `RULE_OR_GUARD.test(v.name)` and `typeOf(v.id).kind` is "bool", calls `fail(`${v.name}: a rule or guard is a \`pure def\` with parameters (SPEC.md, "What goes…`.
- Finds the entry in the vals whose name matches "initial".
- Calls `links.flatMap((l): ImportedMachine[] => { const dep = deps.get(l.module)!; const spelle…`.
- Calls `classify(funs, initial && typeOf(initial.id), sig, types, machines)`.
- Sets the at to `(d: string) => `${d} (${source}${origin(d) ? `:${origin(d)!.line}` : ""})``.
- Calls `consts.map((d) => { const params: Param[] = d.typeAnnotation.args.map((type: Json, i: n…`.
- Sets the free to `(n: string) => !TAKEN.has(n) && !GENERATED.test(n) && !localNames.has(n) && !varian…`.
- Calls `subsets(funs, vals, variants, sig, free, types).filter((one, at, all) => all.findIndex(…`.
- Sets the roles to `{ ...declared, laws: declared.laws.filter((l) => !opaques.some((o) => o.laws.includ…`.
- Calls `checkSecrets({ funs, vals, sig, inferred, where: at, variants }, roles, types)`.
- Calls `roles.transitions.map((t) => t.name)`.
- Sets the setting to `(kind: string, targets: string[], what: string, ok: (e: Json) => boolean, want: str…`.
- Sets the count to `(e: Json) => e.kind === "int" && e.value >= 1 && e.value <= 100`.
- Calls `setting("weight", events, "transition", count, "a whole number from 1 to 100: how many …`.
- Calls `setting("within", roles.leadsTo, "leadsTo rule", count, "a whole number from 1 to 100: …`.
- Calls `setting("fair", events, "transition", (e) => e.kind === "str" && ["weak", "strong"].inc…`.
- If `fair.size` and the roles's leads to length is missing, calls `fail(`${[...fair.keys()].map((e) => `fair_${e}`).join(", ")}: fairness matters only to …`.
- Sets the doc to `(d: string) => (origin(d) ? `/** ${origin(d)!.rule.replace(/\*\//g, "* /").replace(…`.
- Sets the import line to `(l: (typeof links)[number]) => { const item = (n: string, isType: boolean) => `${is…`.
- Sets the header to `[ `// GENERATED from ${source} by vibestack/spec.ts. Do not edit: change the spec a…`.
- Sets the bundle header to `[""]` when `links.length` or `typeOnly.length`, otherwise the header.
- Calls `typeWalks(typedefs, name, `${name}_`)`.
- Sets the proof type of constant to `(constant: string) => { const id = constantIds.get(constant); return id === undefin…`.
- Sets the imported constant type to `(reference: string) => { const module = cameFrom.get(reference); return module === …`.
- Sets the imported declared type to `(reference: string): Json | undefined => { const module = cameFrom.get(reference); …`.
- Sets the render to `(prefix: string, docs = true, proof = true): string => { const local = (n: string) …`.
- Calls `render("", true, false)`.
- Sets the refusals to whether `new Map<string, string>()`.
- Walks through each example in the refusal examples:
  - Calls `example.name.slice(REFUSAL_PREFIX.length)`.
  - Finds the entry in the funs whose name matches the guard.
  - If the definition is missing or `!roles.transitions.some((t) => t.guard === guard)`, calls `fail(`${at(example.name)}: name a transition guard after \`${REFUSAL_PREFIX}\``)`.
  - If `opaques.length`, calls `fail(`${at(example.name)}: an initial refusal example requires a model without opaque f…`.
  - Calls `sig(definition).params.slice(1)`.
  - Sets the value to its expr.
  - If the value is not an app or the value's opcode is not "Rec" or the parameters' length is missing or the value's arguments length is not `2 * params.length`, calls `fail(`${at(example.name)}: give a record with one field for each argument of ${guard} a…`.
  - Sets the fields to whether `new Map<string, Json>()`.
  - For let i = 0; i < value.args.length; i += 2:
    - Saves `value.args[i].value` in the fields.
  - For each `{ name, type }` in `params`:
    - Looks up the name in the fields.
    - If the field is missing, calls `fail(`${at(example.name)}: the refusal record needs the argument ${name} of ${guard}`)`.
    - If `types.shape(typeOf(field.id))` is not `types.shape(type)`, calls `fail(`${at(example.name)}: the refusal argument ${name} does not have the type expected…`.
  - Saves the guard in the refusals.
- Calls `harness(name, source, [...imports, ...typeOnly], funs, sig, samples, roles, types, { we…`.
- For each `[guard, declaration]` in `refusals`:
  - Finds the entry in the run's evals whose name matches the guard.
  - If `evaluation?.params[0]?.from` is not "state" or `!evaluation.params.slice(1).every((p) => p.from === "pick")`, calls `fail(`${at(declaration)}: ${guard} must be a sampled guard of the current state and its…`.
- Calls `concreteWitnesses(examples, roles, at)`.
- Sets the witness to `witnesses.size ? { harness: harness(name, source, [...imports, ...typeOnly], funs, …`.
- Sets the refusal to `run.refusalHarness ? { harness: run.refusalHarness, guards: new Set(refusals.keys()…`.
- Sets the module ir to `{ name, source, imports, typeOnly, links, localTypedefs, typedefs, vals, funs, cons…`.
- Returns `{ name, source, imports, ir: moduleIr, ...roles, fair, within, evals: run.evals, uncompar…`.

*Source: [gen.ts:180–451](../../../../packages/vibestack/src/gen.ts#L180-L451)*
