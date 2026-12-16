# Module Specification: `gen.ts`

- **Source:** `packages/vibestack/src/gen.ts` (TypeScript, rev `dfdb456fdde5`)
- **Coverage:** 12 explained · 0 partial · 0 opaque (12 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Model` | `name: string`, `source: string`, `imports: string[]`, readonly `ir: ModuleIR`, `render: (prefix: string, docs?: boolean) => string`, `proofTypeOfConstant: (name: string) => string \| undefined`, `fair: Map<string, Fairness>`, `within: Map<string, number>`, `evals: Eval[]`, `uncompared: string[]`, `decode: (type: Json, itf: any) => any`, `canon: (type: Json, value: any) => any`, `holdsSet: (type: Json) => boolean`, `shape: ComparisonShape \| undefined`, `outputShape: ComparisonShape \| undefined`, `exports: { types: string[]; values: string[]; variants: string[]; visible: Json[…`, `ts: string`, `harness: string`, `guardHarness: string`, `guideNames: readonly string[]`, `witness?: { harness: string; paths: Map<string, string[]> }`, `refusal?: { harness: string; guards: ReadonlySet<string> }`, `kind?: Kind` | `gen.ts:L25-L65` |
| export interface | `Origin` | `rule: string`, `line: number` — *Intent: Where a definition came from in the spec, for doc comments and diagnostics.* | `gen.ts:L108` |

## Behaviors

### `kindModel` (exported function)

- **Author intent (jsdoc):** The model of a kind: what it declares, and nothing to generate, simulate or prove. Quint evaluates a kind's rules on its instances, and no program runs them.
- **Inputs:** `name: string`, `source: string`, `imports: string[]`, `kind: Kind`
- **Contract (declared/inferred):** Returns `Model`

**Execution sequence:**
1. Sets `emptyRoles` to `{ stateType: undefined, transitions: [], always: [], sometimes: [], steps: [], lead…`.
2. Sets `inferred` to `() => undefined`.
3. Sets `ir` to `{ name, source, imports, typeOnly: [], links: [], localTypedefs: [], typedefs: [], …`.
4. **Implements service methods:**
   **Method** `render()`:
      1. Returns `""`.
   **Method** `proofTypeOfConstant()`:
      1. Returns `undefined`.
   **Method** `decode(_type, value)`:
      1. Returns `value`.
   **Method** `canon(_type, value)`:
      1. Returns `value`.
   **Method** `holdsSet()`:
      1. Returns `false`.

<details>
<summary>Details & Provenance (`gen.ts:L71-L105`, status: explained)</summary>

- Raw return type: `Model`
- Source span: `packages/vibestack/src/gen.ts:71-105` (offsets `3979..5313`, hash `260c880134a4`)

</details>

### `taken` (exported function)

- **Author intent (jsdoc):** Whether a name is one gen, TypeScript or an Effect adapter keeps for itself, which a spec's instance cannot take either.
- **Inputs:** `n: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `TAKEN.has(n) || GENERATED.test(n) || ADAPTER.includes(n)`.

<details>
<summary>Details & Provenance (`gen.ts:L119`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/gen.ts:119-119` (offsets `6396..6489`, hash `5d4d7db0e2e0`)

</details>

### `concreteWitnesses` (function)

- **Inputs:** `defs: Json[]`, `roles: Roles`, `at: (name: string) => string`
- **Contract (declared/inferred):** Returns `Map<string, WitnessStep[]>`

**Execution sequence:**
1. Sets `tuple` to `(value: Json): Json[] | undefined => value.kind === "app" && value.opcode === "Tup"…`.
2. Sets `transitions` to `new Map(roles.transitions.map((t) => [t.name, t]))`.
3. Sets `count` to `(t: Roles["transitions"][number]) => t.params.length + Number(!!roles.sender && !t.…`.
4. Sets `stepsFor` to `(def: Json) => { const target: string = def.name.slice(WITNESS_PREFIX.length); cons…`.
5. Returns `new Map(defs.map(stepsFor))`.

<details>
<summary>Details & Provenance (`gen.ts:L125-L150`, status: explained)</summary>

- Raw return type: `Map<string, WitnessStep[]>`
- Source span: `packages/vibestack/src/gen.ts:125-150` (offsets `6774..8694`, hash `eab1cef22669`)

</details>

### `orderedConstants` (function)

- **Author intent (jsdoc):** Eager values may read later declarations, including through function calls. Follow Quint's local bindings.
- **Inputs:** `code: Json[]`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Sets `definitions` to `new Map(code.map((d) => [d.name, d]))`.
2. Sets `seen` to `new Set<string>()`.
3. Sets `values` to `[]`.
4. **Defines helper** `visit(def)`:
   1. **If** `seen.has(def.name)`:
      1. Returns `void`.
   2. Calls `seen.add(def.name)`.
   3. **Defines helper** `read(e, locals)`:
      1. **If** `e.kind === "let"`:
         1. Calls `read(e.opdef.expr, locals)`.
         2. Calls `read(e.expr, new Set([...locals, e.opdef.name]))`.
         **Otherwise:**
            1. **If** `e.kind === "lambda"`:
               1. Calls `read(e.expr, new Set([...locals, ...e.params.map((p: Json) => p.name)]))`.
               **Otherwise:**
                  1. **If** `e.kind === "name" || e.kind === "app"`:
                     1. Sets `name` to `e.kind === "name" ? e.name : e.opcode`.
                     2. Stores as `dep`: Calls `definitions.get(name)`.
                     3. **If** `dep && !locals.has(name)`:
                        1. Calls `visit(dep)`.
                     4. **If** `e.kind === "app"`:
                        1. **Loops (for-of)** over `const arg of e.args`:
                           1. Calls `read(arg, locals)`.
   4. Calls `read(def.expr, new Set())`.
   5. **If** `def.qualifier === "pureval"`:
      1. Calls `values.push(def)`.
5. **Loops (for-of)** over `const def of code`:
   1. **If** `def.qualifier === "pureval"`:
      1. Calls `visit(def)`.
6. Returns `values`.

<details>
<summary>Details & Provenance (`gen.ts:L153-L178`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/gen.ts:153-178` (offsets `8810..9857`, hash `10ef9b499185`)

</details>

### `generate` (exported function)

- **Inputs:** `ir: Json`, `name: string`, `source: string`, `origin: (def: string) => Origin | undefined`, `deps: Map<string, Model>`
- **Contract (declared/inferred):** Returns `Model`

**Execution sequence:**
1. Sets `module` to `ir.modules.find((m: Json) => m.name === name) ?? fail(`module ${name} not found`)`.
2. Stores as `decls`: Calls `module.declarations.toSorted((a: Json, b: Json) => a.id - b.id)`.
3. Sets `stem` to `(file: string) => file.replaceAll(path.sep, "/").replace(/^(?:spec|std)\//, "").rep…`.
4. Stores as `links`: Calls `decls.filter((d) => d.kind === "import").map((d) => { const dep = deps.get(d.protoName)…`.
5. Stores as `imports`: Calls `links.map((l) => l.module)`.
6. Stores as `twice`: Calls `imports.find((m, i) => imports.indexOf(m) !== i)`.
7. **If** `twice`:
   1. Calls `fail(`${twice} is imported twice; import a spec once, either as it is or under one name…`.
8. Sets `qualify` to `(alias: string | undefined, n: string) => (alias ? `${alias}::${n}` : n)`.
9. Sets `imported` to `(kind: "values" | "variants") => links.flatMap((l) => l.exports[kind].map((n) => [q…`.
10. Sets `cameFrom` to `new Map(imported("values"))`.
11. Stores as `localTypedefs`: Calls `decls.filter((d) => d.kind === "typedef")`.
12. **Loops (for-of)** over `const d of localTypedefs`:
   1. Mutates state: d.module = name.
13. Stores as `localVariants`: Calls `localTypedefs.flatMap((t) => (t.type.kind === "sum" ? t.type.fields.fields.map((f: Json…`.
14. Sets `localVariantSet` to `new Set(localVariants)`.
15. Sets `variants` to `new Set([...localVariants, ...imported("variants").map(([n]) => n)])`.
16. Stores as `defs`: Calls `decls.filter((d) => d.kind === "def" && !localVariantSet.has(d.name) && !BUILTIN.test(d…`.
17. **Loops (for-of)** over `const d of [...decls.filter((d) => !["def", "typedef", "impo…`:
   1. Calls `fail(`${d.name ?? d.kind}: only types, imports, \`pure val\` and \`pure def\` belong in…`.
18. Sets `inferred` to `(id: number): Json | undefined => ir.types[id]?.type`.
19. Stores as `typeOf`: Calls `typeOfIn(inferred)`.
20. Sets `isSampleSet` to `(d: Json) => d.qualifier === "pureval" && d.name.endsWith("Values") && inferred(d.i…`.
21. Stores as `ownSamples`: Calls `defs.filter(isSampleSet).map((d) => ({ name: d.name as string, elem: inferred(d.id)!.el…`.
22. Stores as `settings`: Calls `defs.filter((d) => d.qualifier === "pureval" && /^(weight|fair|within)_/.test(d.name))`.
23. Stores as `examples`: Calls `defs.filter((d) => d.qualifier === "pureval" && d.name.startsWith(WITNESS_PREFIX))`.
24. Stores as `refusalExamples`: Calls `defs.filter((d) => d.qualifier === "pureval" && d.name.startsWith(REFUSAL_PREFIX))`.
25. Sets `guides` to `[...examples, ...refusalExamples]`.
26. Sets `settingSet` to `new Set(settings)`.
27. Sets `guideSet` to `new Set(guides)`.
28. Stores as `code`: Calls `defs.filter((d) => !isSampleSet(d) && !settingSet.has(d) && !guideSet.has(d))`.
29. Sets `simulatorOnly` to `new Set([...ownSamples, ...settings, ...guides, ...links.flatMap((l) => l.exports.s…`.
30. Stores as `consts`: Calls `decls.filter((d) => d.kind === "const")`.
31. **Loops (for-of)** over `const d of consts`:
   1. **If** `d.typeAnnotation?.kind !== "oper" || !d.typeAnnotation.args.length`:
      1. Calls `fail(`${d.name}: a \`const\` is an opaque function, written \`const ${d.name}: (A, B) =…`.
32. Sets `localNames` to `new Set([...code, ...consts].map((d) => d.name as string))`.
33. Sets `beneathVisited` to `new Set<string>()`.
34. Sets `collectBeneath` to `(m: string) => { if (beneathVisited.has(m)) return; beneathVisited.add(m); for (con…`.
35. **Loops (for-of)** over `const m of imports`:
   1. Calls `collectBeneath(m)`.
36. Sets `prefixes` to `[...beneathVisited]`.
37. Sets `bind` to `(n: string, witness = false): string => { const owner = prefixes.find((m) => n.star…`.
38. Calls `[...defs, ...localTypedefs, ...consts].forEach((d) => bind(d.name, guideSet.has(d)))`.
39. Sets `requalify` to `(t: Json, alias: string | undefined): Json => !alias || t === null || typeof t !== …`.
40. Sets `seen` to `new Set<string>()`.
41. Stores as `typedefs`: Calls `[ ...links.flatMap((l) => l.exports.visible.map((d) => ({ ...d, type: requalify(d.type,…`.
42. Stores as `typeOnly`: Calls `[...new Set(typedefs.map((d) => d.module as string))].filter((m) => m !== name && !impo…`.
43. Stores as `types`: Calls `typeWalks(typedefs, name)`.
44. Sets `samples` to `new Map<string, { elem: Json; ref: string; line: number | undefined }>([ ...links.f…`.
45. Sets `sigCache` to `new WeakMap<object, { params: Param[]; result: Json }>()`.
46. Sets `sig` to `(d: Json) => { let known = sigCache.get(d); if (!known) { const t = typeOf(d.id); c…`.
47. Stores as `vals`: Calls `orderedConstants(code)`. *(callee intent: Eager values may read later declarations, including through function calls. Follow Quint's local bindings.)*
48. Sets `constantIds` to `new Map<string, number>(vals.map((value) => [value.name, value.id]))`.
49. Stores as `funs`: Calls `code.filter((d) => d.qualifier === "puredef")`.
50. **Loops (for-of)** over `const d of funs`:
   1. **If** `d.expr.kind !== "lambda"`:
      1. Calls `fail(`${d.name}: a \`pure def\` takes parameters; for a constant write \`pure val ${d.n…`.
51. **Loops (for-of)** over `const v of vals`:
   1. **If** `RULE_OR_GUARD.test(v.name) && typeOf(v.id).kind === "bool"`:
      1. Calls `fail(`${v.name}: a rule or guard is a \`pure def\` with parameters (SPEC.md, "What goes…`.
52. Stores as `initial`: Calls `vals.find((d) => d.name === "initial")`.
53. Stores as `machines`: Calls `links.flatMap((l): ImportedMachine[] => { const dep = deps.get(l.module)!; const spelle…`.
54. Stores as `declared`: Calls `classify(funs, initial && typeOf(initial.id), sig, types, machines)`.
55. Sets `at` to `(d: string) => `${d} (${source}${origin(d) ? `:${origin(d)!.line}` : ""})``.
56. Stores as `opaques`: Calls `consts.map((d) => { const params: Param[] = d.typeAnnotation.args.map((type: Json, i: n…`.
57. Sets `free` to `(n: string) => !TAKEN.has(n) && !GENERATED.test(n) && !localNames.has(n) && !varian…`.
58. Stores as `found`: Calls `subsets(funs, vals, variants, sig, free, types).filter((one, at, all) => all.findIndex(…`.
59. Sets `roles` to `{ ...declared, laws: declared.laws.filter((l) => !opaques.some((o) => o.laws.includ…`.
60. Calls `checkSecrets({ funs, vals, sig, inferred, where: at, variants }, roles, types)`.
61. Stores as `events`: Calls `roles.transitions.map((t) => t.name)`.
62. Sets `setting` to `(kind: string, targets: string[], what: string, ok: (e: Json) => boolean, want: str…`.
63. Sets `count` to `(e: Json) => e.kind === "int" && e.value >= 1 && e.value <= 100`.
64. Stores as `weights`: Calls `setting("weight", events, "transition", count, "a whole number from 1 to 100: how many …`.
65. Stores as `within`: Calls `setting("within", roles.leadsTo, "leadsTo rule", count, "a whole number from 1 to 100: …`.
66. Stores as `fair`: Calls `setting("fair", events, "transition", (e) => e.kind === "str" && ["weak", "strong"].inc…`.
67. **If** `fair.size && !roles.leadsTo.length`:
   1. Calls `fail(`${[...fair.keys()].map((e) => `fair_${e}`).join(", ")}: fairness matters only to …`.
68. Sets `doc` to `(d: string) => (origin(d) ? `/** ${origin(d)!.rule.replace(/\*\//g, "* /").replace(…`.
69. Sets `importLine` to `(l: (typeof links)[number]) => { const item = (n: string, isType: boolean) => `${is…`.
70. Sets `header` to `[ `// GENERATED from ${source} by vibestack/spec.ts. Do not edit: change the spec a…`.
71. Sets `bundleHeader` to `links.length || typeOnly.length ? [""] : header`.
72. Stores as `proofTypes`: Calls `typeWalks(typedefs, name, `${name}_`)`.
73. Sets `proofTypeOfConstant` to `(constant: string) => { const id = constantIds.get(constant); return id === undefin…`.
74. Sets `importedConstantType` to `(reference: string) => { const module = cameFrom.get(reference); return module === …`.
75. Sets `importedDeclaredType` to `(reference: string): Json | undefined => { const module = cameFrom.get(reference); …`.
76. Sets `render` to `(prefix: string, docs = true, proof = true): string => { const local = (n: string) …`.
77. Stores as `ts`: Calls `render("", true, false)`.
78. Sets `refusals` to `new Map<string, string>()`.
79. **Loops (for-of)** over `const example of refusalExamples`:
   1. Stores as `guard`: Calls `example.name.slice(REFUSAL_PREFIX.length)`.
   2. Stores as `definition`: Calls `funs.find((f) => f.name === guard)`.
   3. **If** `!definition || !roles.transitions.some((t) => t.guard === guard)`:
      1. Calls `fail(`${at(example.name)}: name a transition guard after \`${REFUSAL_PREFIX}\``)`.
   4. **If** `opaques.length`:
      1. Calls `fail(`${at(example.name)}: an initial refusal example requires a model without opaque f…`.
   5. Stores as `params`: Calls `sig(definition).params.slice(1)`.
   6. Sets `value` to `example.expr`.
   7. **If** `value.kind !== "app" || value.opcode !== "Rec" || !params.length || value.args.…`:
      1. Calls `fail(`${at(example.name)}: give a record with one field for each argument of ${guard} a…`.
   8. Sets `fields` to `new Map<string, Json>()`.
   9. **Loops (for)** over `let i = 0; i < value.args.length; i += 2`:
      1. Mutates state: Stores `value.args[i].value` → `value.args[i + 1]` in `fields`.
   10. **Loops (for-of)** over `const { name, type } of params`:
      1. Stores as `field`: Calls `fields.get(name)`.
      2. **If** `!field`:
         1. Calls `fail(`${at(example.name)}: the refusal record needs the argument ${name} of ${guard}`)`.
      3. **If** `types.shape(typeOf(field.id)) !== types.shape(type)`:
         1. Calls `fail(`${at(example.name)}: the refusal argument ${name} does not have the type expected…`.
   11. Mutates state: Stores `guard` → `example.name` in `refusals`.
80. Stores as `run`: Calls `harness(name, source, [...imports, ...typeOnly], funs, sig, samples, roles, types, { we…`.
81. **Loops (for-of)** over `const [guard, declaration] of refusals`:
   1. Stores as `evaluation`: Calls `run.evals.find((e) => e.name === guard)`.
   2. **If** `evaluation?.params[0]?.from !== "state" || !evaluation.params.slice(1).every((p…`:
      1. Calls `fail(`${at(declaration)}: ${guard} must be a sampled guard of the current state and its…`.
82. Stores as `witnesses`: Calls `concreteWitnesses(examples, roles, at)`.
83. Sets `witness` to `witnesses.size ? { harness: harness(name, source, [...imports, ...typeOnly], funs, …`.
84. Sets `refusal` to `run.refusalHarness ? { harness: run.refusalHarness, guards: new Set(refusals.keys()…`.
85. Sets `moduleIr` to `{ name, source, imports, typeOnly, links, localTypedefs, typedefs, vals, funs, cons…`.
86. Returns `{ name, source, imports, ir: moduleIr, ...roles, fair, within, evals: run.evals, uncompar…`.

<details>
<summary>Details & Provenance (`gen.ts:L180-L451`, status: explained)</summary>

- Raw return type: `Model`
- Source span: `packages/vibestack/src/gen.ts:180-451` (offsets `9859..30678`, hash `8a181d99f230`)

</details>
