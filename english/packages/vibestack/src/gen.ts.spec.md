# gen.ts

*Source: [packages/vibestack/src/gen.ts](../../../../packages/vibestack/src/gen.ts) · TypeScript · rev `dfdb456fdde5`*

## Overview

```mermaid
flowchart LR
    generate["generate"]
    orderedConstants["orderedConstants"]
    concreteWitnesses["concreteWitnesses"]
    generate --> orderedConstants
    generate --> concreteWitnesses
```

## Data Shapes & Contracts

### `Model` *(Data Shape)* · [gen.ts:25–65](../../../../packages/vibestack/src/gen.ts#L25-L65)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **source** | text | required |
| **imports** | list of text | required |
| **ir** | `ModuleIR` | required, read-only |
| **render** | function returning text | required |
| **proofTypeOfConstant** | optional function returning text | required |
| **fair** | map from text to `Fairness` | required |
| **within** | map from text to number | required |
| **evals** | list of `Eval` | required |
| **uncompared** | list of text | required |
| **decode** | function returning any value | required |
| **canon** | function returning any value | required |
| **holdsSet** | function returning yes/no flag | required |
| **shape** | optional `ComparisonShape` | required |
| **outputShape** | optional `ComparisonShape` | required |
| **exports** | `{ types: string[]; values: string[]; variants: string[]; visible: Json[…` | required |
| **ts** | text | required |
| **harness** | text | required |
| **guardHarness** | text | required |
| **guideNames** | list of text | required |
| **witness** | `{ harness: string; paths: Map<string, string[]> }` | optional |
| **refusal** | `{ harness: string; guards: ReadonlySet<string> }` | optional |
| **kind** | `Kind` | optional |

### `Origin` *(Data Shape)* · [gen.ts:108](../../../../packages/vibestack/src/gen.ts#L108)

Where a definition came from in the spec, for doc comments and diagnostics.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rule** | text | required |
| **line** | number | required |

## Behavior

### `kindModel(name, source, imports, kind)`

The model of a kind: what it declares, and nothing to generate, simulate or prove. Quint evaluates a kind's rules on its instances, and no program runs them.

*Takes `name` (text), `source` (text), `imports` (list of text), and `kind` (`Kind`); returns `Model`.*

- Sets the empty roles to an object containing `stateType`, `transitions`, `always`, `sometimes`, and `steps`.
- Helper **`inferred()`** — Returns nothing (`undefined`).
- Sets the ir to an object containing `name`, `imports`, `links`, `localTypedefs`, and `typedefs`.
- **`render()`** — Returns "".
- **`proofTypeOfConstant()`** — Returns nothing (`undefined`).
- **`decode(_type, value)`** — Returns the value.
- **`canon(_type, value)`** — Returns the value.
- **`holdsSet()`** — Returns false.

*Source: [gen.ts:71–105](../../../../packages/vibestack/src/gen.ts#L71-L105)*

### `taken(n)`

Whether a name is one gen, TypeScript or an Effect adapter keeps for itself, which a spec's instance cannot take either.

*Takes `n` (text); returns yes/no flag.*

Returns whether the taken (`TAKEN`) already contains `n` or `GENERATED.test(n)` or `ADAPTER.includes(n)`.

*Source: [gen.ts:119](../../../../packages/vibestack/src/gen.ts#L119)*

### `concreteWitnesses(defs, roles, at)`

*Takes `defs` (list of `Json`), `roles` (`Roles`), and `at` (function returning text); returns map from text to list of `WitnessStep`.*

```mermaid
flowchart TD
    s1(["concreteWitnesses"])
    s2["Set tuple(value)"]
    s1 --> s2
    s3["Set transitions"]
    s2 --> s3
    s4["Set count(t)"]
    s3 --> s4
    s5["Set stepsFor(def)"]
    s4 --> s5
    s6(["Return new Map(defs.map(stepsFor))"])
    s5 --> s6
```

- Helper **`tuple(value)`** — Returns whether the value is an app and the value's opcode is `"Tup" ? value.args : undefined`.
- Sets the transitions to `new Map(roles.transitions.map((t) => [t.name, t]))`.
- Helper **`count(t)`** — Returns `t.params.length + Number(!!roles.sender && !t.params.some((p) => p.name === SENDER))`.
- Helper **`stepsFor(def)`:**
  - Calls `def.name.slice(WITNESS_PREFIX.length)`.
  - Checks whether any item in the roles' transitions has guard matches the target.
  - If the guard is missing and `!roles.sometimes.includes(target)`, calls `fail(`${at(def.name)}: name a declared \`sometimes\` rule or transition guard after \`$…`.
  - Calls `tuple(def.expr)`.
  - Sets the first to `items?.[0]`.
  - Sets the event to whether the first's kind is "str" and `transitions.get(first.value)`.
  - Sets the rows to the items when the items exists and `!(event && count(event) > 0)`, otherwise `[def.expr]`.
  - Transforms each item of the rows.
  - If the steps' length is missing, calls `fail(`${at(def.name)}: give at least one transition`)`.
  - If the guard exists and `steps.at(-1)?.transition.guard` is not the target, calls `fail(`${at(def.name)}: the last transition must be guarded by ${target}`)`.
  - Returns `[target, steps]`.
- Returns `new Map(defs.map(stepsFor))`.

*Source: [gen.ts:125–150](../../../../packages/vibestack/src/gen.ts#L125-L150)*

### `orderedConstants(code)`

Eager values may read later declarations, including through function calls. Follow Quint's local bindings.

*Takes `code` (list of `Json`); returns list of any value.*

```mermaid
flowchart TD
    s1(["orderedConstants"])
    s2["Set definitions"]
    s1 --> s2
    s3["Set seen"]
    s2 --> s3
    s4["Set values"]
    s3 --> s4
    s5["Set visit(def)"]
    s4 --> s5
    s6["For each def in code"]
    s5 --> s6
    s7(["Return values"])
    s6 --> s7
```

- Sets the definitions to `new Map(code.map((d) => [d.name, d]))`.
- Sets the seen to `new Set<string>()`.
- Sets the values to an empty list.
- Helper **`visit(def)`:**
  - Returns if the seen already contains the def's name.
  - Adds the def's name to the seen.
  - Helper **`read(e, locals)`:**
    - When `e` is a let:
      - Calls `read(e.opdef.expr, locals)`.
      - Calls `read(e.expr, new Set([...locals, e.opdef.name]))`.
    - Otherwise:
      - When `e` is a lambda:
        - Calls `read(e.expr, new Set([...locals, ...e.params.map((p: Json) => p.name)]))`.
      - Otherwise:
        - When `e` is a name or `e` is an app:
          - Sets the name to the e's name when `e` is a name, otherwise the e's opcode.
          - Looks up the name in the definitions.
          - If the dep exists and the locals does not contain the name, calls `visit(dep)`.
          - When `e` is an app:
            - Walks through each argument in the e's arguments:
              - Calls `read(arg, locals)`.
  - Calls `read(def.expr, new Set())`.
  - If the def's qualifier is "pureval", appends the def to the values.
- Walks through each def in the code:
  - If its qualifier is "pureval", calls `visit(def)`.
- Returns the values.

*Source: [gen.ts:153–178](../../../../packages/vibestack/src/gen.ts#L153-L178)*

### `generate(ir, name, source, origin, deps)`

*Takes `ir` (`Json`), `name` (text), `source` (text), `origin` (optional function returning `Origin`), and `deps` (map from text to `Model`); returns `Model`.*

- Sets the module to `ir.modules.find((m: Json) => m.name === name)` (falling back to `fail(`module ${name} not found`)`).
- Calls `module.declarations.toSorted((a: Json, b: Json) => a.id - b.id)`.
- Helper **`stem(file)`** — Delegates to `file.replaceAll(path.sep, "/").replace(/^(?:spec|std)\//, "").replace(/(^|\/)index\.md$…`.
- Transforms each item of `decls.filter((d) => d.kind === "import")`.
- Extracts each item's module from the links.
- Finds the entry in the imports `(m, i) => imports.indexOf(m) !== i`.
- If the twice exists, calls `fail(`${twice} is imported twice; import a spec once, either as it is or under one name…`.
- Helper **`qualify(alias, n)`** — Returns `alias ? `${alias}::${n}` : n`.
- Helper **`imported(kind)`** — Delegates to `links.flatMap((l) => l.exports[kind].map((n) => [qualify(l.alias, n), l.module] as cons…`.
- Sets the came from to `new Map(imported("values"))`.
- Filters the decls to items whose kind matches "typedef".
- Walks through each `d` in the local typedefs:
  - Updates `d.module = name`.
- Calls `localTypedefs.flatMap((t) => (t.type.kind === "sum" ? t.type.fields.fields.map((f: Json…`.
- Sets the local variant set to `new Set(localVariants)`.
- Sets the variants to `new Set([...localVariants, ...imported("variants").map(([n]) => n)])`.
- Filters the decls to items whose kind matches `"def" && !localVariantSet.has(d.name) && …`.
- Walks through each `d` in `[...decls.filter((d) => !["def", "typedef", "import", "cons…`:
  - Calls `fail(`${d.name ?? d.kind}: only types, imports, \`pure val\` and \`pure def\` belong in…`.
- Helper **`inferred(id)`** — Returns `ir.types[id]?.type`.
- Calls `typeOfIn(inferred)`.
- Helper **`isSampleSet(d)`** — Returns d.qualifier === "pureval" && d.name.endsWith("Values") && inferred(d.id)?.kind === "set.
- Transforms each item of `defs.filter(isSampleSet)`.
- Filters the defs to items whose qualifier matches `"pureval" && /^(weight|fair|within)_…`.
- Filters the defs to items whose qualifier matches `"pureval" && d.name.startsWith(WITNE…`.
- Filters the defs to items whose qualifier matches `"pureval" && d.name.startsWith(REFUS…`.
- Sets the guides to `[...examples, ...refusalExamples]`.
- Sets the setting set to `new Set(settings)`.
- Sets the guide set to `new Set(guides)`.
- Filters the defs to items where `d` is not a sample set and the setting set does not contain `d` and `!guideSet.h…`.
- Sets the simulator only to `new Set([...ownSamples, ...settings, ...guides, ...links.flatMap((l) => l.exports.s…`.
- Filters the decls to items whose kind matches "const".
- Walks through each `d` in the consts:
  - If its type annotation kind is not "oper" or its type annotation arguments length is missing, calls `fail(`${d.name}: a \`const\` is an opaque function, written \`const ${d.name}: (A, B) =…`.
- Sets the local names to `new Set([...code, ...consts].map((d) => d.name as string))`.
- Sets the beneath visited to `new Set<string>()`.
- Helper **`collectBeneath(m)`:**
  - Returns if the beneath visited already contains `m`.
  - Adds `m` to the beneath visited.
  - Walks through each child in `deps.get(m)!.imports`:
    - Calls `collectBeneath(child)`.
- Walks through each `m` in the imports:
  - Calls `collectBeneath(m)`.
- Sets the prefixes to `[...beneathVisited]`.
- Helper **`bind(n, witness)`** — Finds the entry in the prefixes where `n` starts with `${m}_`, then returns whether the taken (`TAKEN`) already contains `n` or `(!witness && GENERATED.test(n)) ? fail(`\`${n}\` cannot be used as a name…`.
- Calls `[...defs, ...localTypedefs, ...consts].forEach((d) => bind(d.name, guideSet.has(d)))`.
- Helper **`requalify(t, alias)`** — Returns `!alias || t === null || typeof t !== "object" ? t : Array.isArray(t) ? t.map((x) => requa…`.
- Sets the seen to `new Set<string>()`.
- Filters `[
    ...links.flatMap((l) => l.exports.visible.map((d) => ({ ...d, type: requalify(d.type, l.alias), name: qualify(l.alias, d.name), alias: l.alias ?? d.alias, base: d.base ?? d.name }))),
    ...localTypedefs,
  ]` to items where the seen does not contain its name and `!!seen.add(d.name)`.
- Sorts `[...new Set(typedefs.map((d) => d.module as string))].filter((m) => m !== name && !imports.includes(m))`.
- Calls `typeWalks(typedefs, name)`.
- Sets the samples to `new Map<string, { elem: Json; ref: string; line: number | undefined }>([ ...links.f…`.
- Sets the sig cache to `new WeakMap<object, { params: Param[]; result: Json }>()`.
- Helper **`sig(d)`:**
  - Looks up `d` in the sig cache.
  - When the known is missing:
    - Calls `typeOf(d.id)`.
    - Transforms each item of the d's expr parameters.
    - Sets the said to `d.typeAnnotation?.res`.
    - Saves `d` in the sig cache.
  - Returns the known.
- Calls `orderedConstants(code)` (Eager values may read later declarations, including through function calls. Follow Quint's local bindings.).
- Sets the constant IDs to `new Map<string, number>(vals.map((value) => [value.name, value.id]))`.
- Filters the code to items whose qualifier matches "puredef".
- Walks through each `d` in the funs:
  - If its expr kind is not "lambda", calls `fail(`${d.name}: a \`pure def\` takes parameters; for a constant write \`pure val ${d.n…`.
- Walks through each `v` in the vals:
  - If `RULE_OR_GUARD.test(v.name)` and `typeOf(v.id).kind` is "bool", calls `fail(`${v.name}: a rule or guard is a \`pure def\` with parameters (SPEC.md, "What goes…`.
- Finds the entry in the vals whose name matches "initial".
- Calls `links.flatMap((l): ImportedMachine[] => { const dep = deps.get(l.module)!; const spelle…`.
- Calls `classify(funs, initial && typeOf(initial.id), sig, types, machines)`.
- Helper **`at(d)`** — Returns ``${d} (${source}${origin(d) ? `:${origin(d)!.line}` : ""})``.
- Transforms each item of the consts.
- Helper **`free(n)`** — Returns whether the taken (`TAKEN`) does not contain `n` and `!GENERATED.test(n)` and the local names does not contain `n` and the variants does not contain `n` and `!typedef…`.
- Filters `subsets(funs, vals, variants, sig, free, types)` to items `(one, at, all) => all.findIndex((other) => other.name === o…`.
- Sets the roles to `{ ...declared, laws: declared.laws.filter((l) => !opaques.some((o) => o.laws.includ…`.
- Calls `checkSecrets({ funs, vals, sig, inferred, where: at, variants }, roles, types)`.
- Extracts each item's name from the roles' transitions.
- Helper **`setting(kind, targets, what, ok, want)`** — Returns `new Map(settings.filter((d) => d.name.startsWith(`${kind}_`)).map((d) => { const target =…`.
- Helper **`count(e)`** — Returns whether `e` is an int and the e's value is at least 1 and the e's value is at most 100.
- Calls `setting("weight", events, "transition", count, "a whole number from 1 to 100: how many …`.
- Calls `setting("within", roles.leadsTo, "leadsTo rule", count, "a whole number from 1 to 100: …`.
- Calls `setting("fair", events, "transition", (e) => e.kind === "str" && ["weak", "strong"].inc…`.
- If `fair.size` and the roles's leads to length is missing, calls `fail(`${[...fair.keys()].map((e) => `fair_${e}`).join(", ")}: fairness matters only to …`.
- Helper **`doc(d)`** — Returns `origin(d) ? `/** ${origin(d)!.rule.replace(/\*\//g, "* /").replace(/[\r\n]+/g, " ")} (${s…`.
- Helper **`importLine(l)`:**
  - Helper **`item(n, isType)`** — Returns ``${isType ? "type " : ""}${n} as ${l.module}_${n}``.
  - Returns ``import { ${[...l.exports.types.map((t) => item(t, true)), ...l.exports.values.map((v) =>…`.
- Sets the header to `[ `// GENERATED from ${source} by vibestack/spec.ts. Do not edit: change the spec a…`.
- Sets the bundle header to `[""]` when `links.length` or `typeOnly.length`, otherwise the header.
- Calls `typeWalks(typedefs, name, `${name}_`)`.
- Helper **`proofTypeOfConstant(constant)`** — Looks up the constant in the constant IDs, then returns whether the ID is `undefined ? undefined : proofTypes.tsType(typeOf(id))`.
- Helper **`importedConstantType(reference)`** — Looks up the reference in the came from, then returns whether `module === undefined ? undefined : deps.get(module)!.proofTypeOfConstant(reference.split(…`.
- Helper **`importedDeclaredType(reference)`:**
  - Looks up the reference in the came from.
  - Returns nothing (`undefined`) if the module is missing.
  - Sets the ir to `deps.get(module)!.ir`.
  - Finds the entry in the ir's vals whose name matches `reference.split("::").pop()`.
  - Sets the alias to `links.find((link) => link.module === module)?.alias`.
  - Returns whether the constant exists and `requalify(constant.typeAnnotation ?? ir.inferred(constant.id), alias)`.
- Helper **`render(prefix, docs, proof)`:**
  - Helper **`local(n)`** — Returns `prefix + n`.
  - Helper **`helper(which)`** — Delegates to `local(`${which}_${name}`)`.
  - Helper **`ref(n)`** — Returns `localNames.has(n) ? local(n) : cameFrom.has(n) ? `${cameFrom.get(n)}_${n.split("::").pop(…`.
  - Sets the scoped to `typeWalks(typedefs, name, prefix, true)` when the proof is missing, otherwise whether `prefix === "" ? types : prefix =…`.
  - Calls `printer({ types: scoped, inferred, importedConstantType, importedDeclaredType, ref, hel…`.
  - Delegates to `typescript({ header: proof ? bundleHeader : header, typedefs: localTypedefs, vals, funs…`.
- Calls `render("", true, false)`.
- Sets the refusals to `new Map<string, string>()`.
- Walks through each example in the refusal examples:
  - Calls `example.name.slice(REFUSAL_PREFIX.length)`.
  - Finds the entry in the funs whose name matches the guard.
  - If the definition is missing or `!roles.transitions.some((t) => t.guard === guard)`, calls `fail(`${at(example.name)}: name a transition guard after \`${REFUSAL_PREFIX}\``)`.
  - If `opaques.length`, calls `fail(`${at(example.name)}: an initial refusal example requires a model without opaque f…`.
  - Calls `sig(definition).params.slice(1)`.
  - Sets the value to its expr.
  - If the value is not an app or the value's opcode is not "Rec" or the parameters' length is missing or the value's arguments length is not `2 * params.length`, calls `fail(`${at(example.name)}: give a record with one field for each argument of ${guard} a…`.
  - Sets the fields to `new Map<string, Json>()`.
  - For let i = 0; i < value.args.length; i += 2:
    - Saves `value.args[i].value` in the fields.
  - Walks through each item in the parameters:
    - Looks up the name in the fields.
    - If the field is missing, calls `fail(`${at(example.name)}: the refusal record needs the argument ${name} of ${guard}`)`.
    - If `types.shape(typeOf(field.id))` is not `types.shape(type)`, calls `fail(`${at(example.name)}: the refusal argument ${name} does not have the type expected…`.
  - Saves the guard in the refusals.
- Calls `harness(name, source, [...imports, ...typeOnly], funs, sig, samples, roles, types, { we…`.
- Walks through each entry (`guard` and `declaration`) in the refusals:
  - Finds the entry in the run's evals whose name matches the guard.
  - If `evaluation?.params[0]?.from` is not "state" or `!evaluation.params.slice(1).every((p) => p.from === "pick")`, calls `fail(`${at(declaration)}: ${guard} must be a sampled guard of the current state and its…`.
- Calls `concreteWitnesses(examples, roles, at)`.
- Sets the witness to `witnesses.size ? { harness: harness(name, source, [...imports, ...typeOnly], funs, …`.
- Sets the refusal to `run.refusalHarness ? { harness: run.refusalHarness, guards: new Set(refusals.keys()…`.
- Sets the module ir to an object containing `name`, `imports`, `links`, `typedefs`, and `funs`.
- Returns an object containing `name`, `imports`, `fair`, and `evals`.

*Source: [gen.ts:180–451](../../../../packages/vibestack/src/gen.ts#L180-L451)*
