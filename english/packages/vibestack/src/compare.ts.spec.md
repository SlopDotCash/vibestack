# compare.ts

*Source: [packages/vibestack/src/compare.ts](../../../../packages/vibestack/src/compare.ts) · TypeScript · rev `c5bbbba5d30d`*

## Overview

```mermaid
flowchart LR
    makeArgMapper["makeArgMapper"]
    dafnyTypeInPrefix["dafnyTypeInPrefix"]
    outputEquivExpr["outputEquivExpr"]
    buildEquiv["buildEquiv"]
    buildProductQuintHarness["buildProductQuintHarness"]
    spellInAlias["spellInAlias"]
    quintSampleFor["quintSampleFor"]
    buildProductDafny["buildProductDafny"]
    compareSpecs["compareSpecs"]
    loadSpecSource["loadSpecSource"]
    resolveEquivPredicate["resolveEquivPredicate"]
    copyLocalImports["copyLocalImports"]
    compileScratchSpecs["compileScratchSpecs"]
    runCompareCommand["runCompareCommand"]
    makeArgMapper --> dafnyTypeInPrefix
    outputEquivExpr --> buildEquiv
    buildProductQuintHarness --> spellInAlias
    buildProductQuintHarness --> makeArgMapper
    buildProductQuintHarness --> outputEquivExpr
    buildProductQuintHarness --> quintSampleFor
    buildProductDafny --> dafnyTypeInPrefix
    buildProductDafny --> makeArgMapper
    buildProductDafny --> outputEquivExpr
    compareSpecs --> loadSpecSource
    compareSpecs --> resolveEquivPredicate
    compareSpecs --> copyLocalImports
    compareSpecs --> compileScratchSpecs
    compareSpecs --> buildProductQuintHarness
    compareSpecs --> buildProductDafny
    runCompareCommand --> compareSpecs
```

## Data Shapes & Contracts

### `CompareOptions` *(Data Shape)* · [compare.ts:19–33](../../../../packages/vibestack/src/compare.ts#L19-L33)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cwd** | text | optional |
| **equiv** | text | optional |
| **dafnyEquiv** | text | optional |
| **simulate** | yes/no flag | optional |
| **prove** | yes/no flag | optional |
| **samples** | number | optional |
| **steps** | number | optional |

### `CompareResult` *(Data Shape)* · [compare.ts:35–49](../../../../packages/vibestack/src/compare.ts#L35-L49)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **equivalent** | yes/no flag | required, read-only |
| **paired** | list of text | required, read-only |
| **onlyInA** | list of text | required, read-only |
| **onlyInB** | list of text | required, read-only |
| **simulation** | `{ readonly ok: boolean; readonly detail: string }` | optional, read-only |
| **proof** | `{ readonly ok: boolean; readonly total: number; readonly unproved: read…` | optional, read-only |
| **summary** | text | required, read-only |

## Behavior

### `PRIMITIVE_DAFNY`

| Key | Value |
| :--- | :--- |
| `int` | "int" |
| `bool` | "bool" |
| `str` | "string" |

*Source: [compare.ts:51](../../../../packages/vibestack/src/compare.ts#L51)*

### `TRIED_QUINT`

| Key | Value |
| :--- | :--- |
| `int` | "(-1).to(6)" |
| `bool` | "Set(true, false)" |
| `str` | 'Set("", "a", "b")' |

*Source: [compare.ts:52](../../../../packages/vibestack/src/compare.ts#L52)*

### `loadSpecSource(specRef, cwd)`

*Takes `specRef` (text) and `cwd` (text); returns `{ text: string; dir?: string; label: string; }`.*

- Resolves path from `cwd` / `specRef`.
- Returns an object containing `text`, `dir`, and `label` if `fs.existsSync(resolved)` and `fs.statSync(resolved).isFile()`.
- Calls `specRef.indexOf(":")`.
- When the colon exceeds 0 and the spec reference is not absolute:
  - Calls `execFileSync("git", ["show", specRef], { cwd, encoding: "utf8", stdio: ["ignore", "pipe…`.
  - Gets the parent directory of `specRef.slice(colon + 1)`.
  - Resolves path from `cwd` / `relDir`.
  - Returns an object containing `text` and `label`.
- Throws an error (`spec not found: ${specRef}`).

*Source: [compare.ts:54–67](../../../../packages/vibestack/src/compare.ts#L54-L67)*

### `copyLocalImports(specText, srcDir, destFileDir, seen?, specRootBound?)`

*Takes `specText` (text), `srcDir` (optional text), `destFileDir` (text), optional `seen` (set of text), and optional `specRootBound` (text).*

```mermaid
flowchart TD
    s1(["copyLocalImports"])
    s2{"the source directory is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Resolves path from specRootBound"]
    s2 --> s4
    s5["For each m in specText.matchAll(/\bimport\s+[…"]
    s4 --> s5
```

- Returns if the source directory is missing.
- Resolves path from `specRootBound`.
- Walks through each `m` in `specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\w+)?\s+fro…`:
  - Sets the target to `m[1]`.
  - When `!(isStd(target) || target.startsWith("std/"))`:
    - Sets the candidates to `[target]` when the target ends with ".md", otherwise `[`${target}.md`, `${target}/index.md`]`.
    - Finds the entry in the candidates where `{ const candidate = path.resolve(srcDir, rel); ret…`.
    - When the matched direction exists:
      - Resolves path from `srcDir` / `matchedRel`.
      - When `!(seen.has(from))`:
        - Resolves path from `destFileDir` / `matchedRel`.
        - Computes relative path from `resolvedBound` to `dest`.
        - When `!(relFromBound.startsWith("..") || path.isAbsolute(relFromBound))`:
          - Adds the from to the seen.
          - Creates directory `path.dirname(dest)`.
          - Reads file `from`.
          - If `!fs.existsSync(dest)`, writes file `dest`.
          - Calls `copyLocalImports(importedText, path.dirname(from), path.dirname(dest), seen, resolvedBo…`.

*Source: [compare.ts:69–98](../../../../packages/vibestack/src/compare.ts#L69-L98)*

### `spellInAlias(model, alias, t)`

*Takes `model` (`Model`), `alias` (text), and `t` (`Json`); returns text.*

Delegates to `model.ir.types.qType(t).replace(/^M::/g, `${alias}::`).replace(/\bM::/g, `${alias}::`)`.

*Source: [compare.ts:100–102](../../../../packages/vibestack/src/compare.ts#L100-L102)*

### `dafnyTypeInPrefix(model, prefix, t)`

*Takes `model` (`Model`), `prefix` (text), and `t` (`Json`); returns text.*

```mermaid
flowchart TD
    s1(["dafnyTypeInPrefix"])
    s2["Set { resolve, typedef, named, setElem, key…"]
    s1 --> s2
    s3["resolve(t)"]
    s2 --> s3
    s4{"PRIMITIVE_DAFNY[r.kind]?"}
    s3 --> s4
    s5["Return PRIMITIVE_DAFNY[r.kind]"]
    s4 -- "Yes" --> s5
    s6{"t is a const?"}
    s4 --> s6
    s7["typedef(t.name)"]
    s6 -- "Yes" --> s7
    s8{"t is a list?"}
    s6 --> s8
    s9["Return seq${dafnyTypeInPrefix(model, prefix…"]
    s8 -- "Yes" --> s9
    s10{"t is a set?"}
    s8 --> s10
    s11["Return seq${dafnyTypeInPrefix(model, prefix…"]
    s10 -- "Yes" --> s11
    s12{"t is a fun?"}
    s10 --> s12
    s13["Return map${dafnyTypeInPrefix(model, prefix…"]
    s12 -- "Yes" --> s13
    s14["named(t)"]
    s12 --> s14
    s15{"d is missing?"}
    s14 --> s15
    s16["Fail: an error (unsupported type in compare…"]
    s15 -- "Yes" --> s16
    s17["escapeDafny(d.module === model.name ? prefix …"]
    s15 --> s17
```

- Sets `{ resolve, typedef, named, setElem, key…` to the model's ir types.
- Calls `resolve(t)`.
- Returns `PRIMITIVE_DAFNY[r.kind]` if `PRIMITIVE_DAFNY[r.kind]`.
- When `t` is a const:
  - Calls `typedef(t.name)`.
  - Delegates to `escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`)`.
- Returns whether ``seq<${dafnyTypeInPrefix(model, prefix, t.elem)}>`` if `t` is a list.
- Returns whether ``seq<${dafnyTypeInPrefix(model, prefix, setElem(t))}>`` if `t` is a set.
- Returns whether ``map` is below `${dafnyTypeInPrefix(model, prefix, keyOf(t))}, ${dafnyTypeInPrefix(model, prefix, t.…` if `t` is a fun.
- Calls `named(t)`.
- Throws an error (`unsupported type in compare: ${t.kind}`) if `d` is missing.
- Delegates to `escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`)`.

*Source: [compare.ts:104–118](../../../../packages/vibestack/src/compare.ts#L104-L118)*

### `sameExternalType(modelA, tA, modelB, tB)`

*Takes `modelA` (`Model`), `tA` (`Json`), `modelB` (`Model`), and `tB` (`Json`); returns yes/no flag.*

Sets the d a to `modelA.ir.types.typedef(tA.name)` when the t a is a const, otherwise `modelA.ir.types.named(tA)`, sets the d b to `modelB.ir.types.typedef(tB.name)` when the t b is a const, otherwise `modelB.ir.types.named(tB)`, and returns whether `!!dA` and `!!dB` and the d a's module is not the model a's name and the d b's module is not the model b's name and the d a's module is `d…`.

*Source: [compare.ts:120–124](../../../../packages/vibestack/src/compare.ts#L120-L124)*

### `buildEquiv(lang, aExpr, bExpr, modelA, tA0, modelB, tB0, depth?)`

*Takes `lang` ("quint" or "dafny"), `aExpr` (text), `bExpr` (text), `modelA` (`Model`), `tA0` (`Json`), `modelB` (`Model`), `tB0` (`Json`), and optional `depth` (number); returns text.*

- Sets the and op to " and " when the language is "quint", otherwise " && ".
- Sets the or op to " or " when the language is "quint", otherwise " || ".
- Sets `{ resolve: resA, fields: fieldsA, tagge…` to the model a's ir types.
- Sets `{ resolve: resB, fields: fieldsB, tagge…` to the model b's ir types.
- Calls `resA(tA0)`.
- Calls `resB(tB0)`.
- Returns ``(${aExpr} == ${bExpr})`` if `sameExternalType(modelA, tA0, modelB, tB0)`.
- Returns ``(${aExpr} == ${bExpr})`` if the t a's kind is the t b's kind and `["int", "bool", "str"].includes(tA.kind)`.
- If the t a is a set and the t b is a set, returns ``(${aExpr}.subseteq(${bExpr}) and ${bExpr}.subseteq(${aExpr}))`` when the language is "quint", otherwise returns ``((forall x :: x in ${aExpr} ==> x in ${bExpr}) && (forall x :: x in ${bExpr} ==> x in ${…`.
- When the t a is a list and the t b is a list:
  - Calls `resA(tA.elem)`.
  - Calls `resB(tB.elem)`.
  - Returns ``(${aExpr} == ${bExpr})`` if the e a's kind is the e b's kind and `["int", "bool", "str"].includes(eA.kind)` or `sameExternalType(modelA, tA.elem, modelB, tB.elem)`.
  - Sets the index to ``_i${depth}``.
  - Calls `buildEquiv(lang, `${aExpr}[${idx}]`, `${bExpr}[${idx}]`, modelA, tA.elem, modelB, tB.el…`.
  - Returns ``(${aExpr}.length() == ${bExpr}.length() and (0).to(${aExpr}.length()).forall(${idx} => $…` when the language is "quint", otherwise returns ``(|${aExpr}| == |${bExpr}| && (forall ${idx} :: 0 <= ${idx} < |${aExpr}| ==> ${elemEq}))``.
- When the t a is a fun and the t b is a fun:
  - Calls `resA(tA.arg)`.
  - Calls `resB(tB.arg)`.
  - Calls `resA(tA.res)`.
  - Calls `resB(tB.res)`.
  - When the k a's kind is the k b's kind and `["int", "bool", "str"].includes(kA.kind)`:
    - Returns ``(${aExpr} == ${bExpr})`` if the v a's kind is the v b's kind and `["int", "bool", "str"].includes(vA.kind)` or `sameExternalType(modelA, tA.res, modelB, tB.res)`.
    - Sets the key var to ``_k${depth}``.
    - When the language is "quint":
      - Calls `buildEquiv(lang, `${aExpr}.get(${keyVar})`, `${bExpr}.get(${keyVar})`, modelA, tA.res, …`.
      - Returns ``(${aExpr}.keys() == ${bExpr}.keys() and ${aExpr}.keys().forall(${keyVar} => ${valEq}))``.
    - Calls `buildEquiv(lang, `${aExpr}[${keyVar}]`, `${bExpr}[${keyVar}]`, modelA, tA.res, modelB, …`.
    - Returns ``(${aExpr}.Keys == ${bExpr}.Keys && (forall ${keyVar} :: ${keyVar} in ${aExpr} ==> ${valE…`.
- When the t a is a sum and the t b is a sum:
  - Calls `fieldsA(tA)`.
  - Sets the f b map to `new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]))`.
  - When the f a's length is the f b map's size and `fA.every((f) => fBMap.has(f.fieldName))`:
    - When `!taggedA(tA)` and `!taggedB(tB)`:
      - Transforms each item of the f a.
      - Returns ``(${vA.map((v) => `(${aExpr} == V1::${v} and ${bExpr} == V2::${v})`).join(orOp)})`` when the language is "quint", otherwise returns ``(${vA.map((v) => `(${aExpr}.${escapeDafny(v)}? && ${bExpr}.${escapeDafny(v)}?)`).join(or…`.
    - When the language is "quint":
      - Transforms each item of the f a.
      - Returns ``(match ${aExpr} { ${arms.join(" ")} })``.
    - Transforms each item of the f a.
    - Returns ``(${arms.join(orOp)})``.
- When the t a is a rec and the t b is a rec:
  - Calls `fieldsA(tA)`.
  - Sets the f b map to `new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]))`.
  - When the f a's length is the f b map's size and `fA.every((f) => fBMap.has(f.fieldName))`:
    - Helper **`fld(n)`** — Returns whether the language is `"dafny" ? escapeDafny(n) : n`.
    - Transforms each item of the f a.
    - Returns whether the parts' length is `1 ? parts[0] : `(${parts.join(andOp)})``.
- Throws an error.

*Source: [compare.ts:126–230](../../../../packages/vibestack/src/compare.ts#L126-L230)*

### `paramCompatible(modelA, pA, modelB, pB)`

*Takes `modelA` (`Model`), `pA` (`Param`), `modelB` (`Model`), and `pB` (`Param`); returns yes/no flag.*

Returns whether the p a's name is the p b's name and `modelA.ir.types.shape(pA.type)` is `modelB.ir.types.shape(pB.type)`.

*Source: [compare.ts:232–234](../../../../packages/vibestack/src/compare.ts#L232-L234)*

### `quintSampleFor(model, alias, p)`

*Takes `model` (`Model`), `alias` (text), and `p` (`Param`); returns text.*

Finds the entry in the model's exports samples whose name matches ``${p.name}Values``, returns ``${alias}::${sample.name}`` if the sample exists, calls `model.ir.types.resolve(p.type)`, and returns ``Set(${model.ir.types.fields(t).map((f) => `${alias}::${f.fieldName}`).join(", ")})`` when `t` is a sum and `!model.ir.types.tagged(t)`, otherwise returns `TRIED_QUINT[t.kind]` (falling back to ``Set()``).

*Source: [compare.ts:236–244](../../../../packages/vibestack/src/compare.ts#L236-L244)*

### `compileScratchSpecs(scratch)`

*Takes `scratch` (text); asynchronously returns `{ specs: ReturnType<typeof readSpecs>; models: Map<string, Model>; memory: Memory; }`.*

- Sets the memory to `{ root: scratch, fresh: true, used: new Set() }`.
- Calls `readSpecs(scratch)`.
- Sets the staged to `new Map<string, string>()`.
- Calls `typecheckAll(memory, specs, scratch, staged)`.
- Sets the models to `new Map<string, Model>()`.
- Walks through each `s` in the specs:
  - Looks up its name in the irs.
  - Calls `generated(scratch, s, ir, models, staged)`.
- Returns `specs`, `models`, and `memory`.

*Source: [compare.ts:246–257](../../../../packages/vibestack/src/compare.ts#L246-L257)*

### `makeArgMapper(lang, modelA, modelB, a, b)`

*Takes `lang` ("quint" or "dafny"), `modelA` (`Model`), `modelB` (`Model`), `a` (`Transition`), and `b` (`Transition`); returns function returning text.*

- Finds the entry in the a's parameters whose name matches the name.
- Finds the entry in the b's parameters whose name matches the name.
- Calls `modelA.ir.types.resolve(pA.type)`.
- Calls `modelB.ir.types.resolve(pB.type)`.
- When the t a is a sum and the t b is a sum and `!modelA.ir.types.tagged(tA)` and `!modelB.ir.types.tagged(tB)` and `!sameExternalType(modelA, pA.type, …`:
  - Transforms each item of `modelA.ir.types.fields(tA)`.
  - Returns ``match ${name} { ${vs.map((v) => `| V1::${v} => V2::${v}`).join(" ")} }`` if the language is "quint".
  - Calls `dafnyTypeInPrefix(modelB, "v2_", pB.type)`.
  - Returns ``(match ${escapeDafny(name)} { ${vs.map((v) => `case ${escapeDafny(v)} => ${tBName}.${esc…`.
- Returns whether the language is `"dafny" ? escapeDafny(name) : name`.

*Source: [compare.ts:259–279](../../../../packages/vibestack/src/compare.ts#L259-L279)*

### `outputEquivExpr(lang, modelA, modelB, a, b, call1, call2)`

*Takes `lang` ("quint" or "dafny"), `modelA` (`Model`), `modelB` (`Model`), `a` (`Transition`), `b` (`Transition`), `call1` (text), and `call2` (text); returns text.*

If `a.emits` and `b.emits` and `modelA.output` and `modelB.output`, delegates to `buildEquiv(lang, `${call1}.out`, `${call2}.out`, modelA, modelA.output.out, modelB, mod…`, then returns a.emits !== b.emits ? "false" : "true.

*Source: [compare.ts:281–294](../../../../packages/vibestack/src/compare.ts#L281-L294)*

### `buildProductQuintHarness(modelA, modelB, paired, customEquiv?)`

*Takes `modelA` (`Model`), `modelB` (`Model`), `paired` (list of `{ a: Transition; b: Transition }`), and optional `customEquiv` (text); returns text.*

- Calls `spellInAlias(modelA, "V1", modelA.stateType!)`.
- Calls `spellInAlias(modelB, "V2", modelB.stateType!)`.
- Sets the equiv body to the custom equiv (falling back to `buildEquiv("quint", "v1", "v2", modelA, modelA.stateType!, modelB, m…`).
- Sets the dep imports to `[...new Set([...modelA.imports, ...modelB.imports])]`.
- Sets the actions to an empty list.
- Walks through each item in the paired:
  - Calls `makeArgMapper("quint", modelA, modelB, a, b)`.
  - Sets the g1 to ``V1::${a.guard}(${["v1", ...a.guardParams].join(", ")})`` when `a.guard`, otherwise "true".
  - Sets the g2 to ``V2::${b.guard}(${["v2", ...b.guardParams.map(mapArgB)].join(", ")})`` when `b.guard`, otherwise ….
  - Sets the call1 to ``V1::${a.name}(${["v1", ...a.params.map((p) => p.name)].join(", ")})``.
  - Sets the call2 to ``V2::${b.name}(${["v2", ...b.params.map((p) => mapArgB(p.name))].join(", ")})``.
  - Sets the next1 to ``${call1}.state`` when `a.emits`, otherwise the call1.
  - Sets the next2 to ``${call2}.state`` when `b.emits`, otherwise the call2.
  - Calls `outputEquivExpr("quint", modelA, modelB, a, b, call1, call2)`.
  - Joins `a.params.map((p) => `nondet ${p.name} = ${quintSampleFor(modelA, "V1", p)}.oneOf() `)` with "".
  - Sets the guard cond to ``(${g1}) or (${g2}), `` when `a.guard` or `b.guard`, otherwise "".
  - Sets the frame to ``all { ${guardCond}v1' = ${next1}, v2' = ${next2}, ok' = (ok and ((${g1}) == (${g2}…`.
  - Appends `` action ${a.name} = ${picks ? `{ ${picks}${frame} }` : fra…` to the actions.
- Joins `[
    `module product_run {`,
    `  import v1 as V1 from "./v1"`,
    `  import v2 as V2 from "./v2"`,
    ...depImports.map((d) => `  import ${d} as D_${d} from "./${d}"`),
    `  var v1: ${sA}`,
    `  var v2: ${sB}`,
    `  var ok: bool`,
    `  pure def equivState(a: ${sA}, b: ${sB}): bool = { val v1 = a val v2 = b ${equivBody} }`,
    `  action init = all { v1' = V1::initial, v2' = V2::initial, ok' = true }`,
    ...actions,
    `  action step = any { ${paired.map((p) => p.a.name).join(", ")} }`,
    `  val inv = ok and equivState(v1, v2)`,
    `}`,
    ``,
  ]` with "\n".

*Source: [compare.ts:296–339](../../../../packages/vibestack/src/compare.ts#L296-L339)*

### `buildProductDafny(models, modelA, modelB, paired, customDafnyEquiv?)`

*Takes `models` (`ReadonlyMap<string, Model>`), `modelA` (`Model`), `modelB` (`Model`), `paired` (list of `{ a: Transition; b: Transition }`), and optional `customDafnyEquiv` (text); returns `{ dfy: string; prelude: Set<string>; }`.*

```mermaid
flowchart TD
    s1(["buildProductDafny"])
    s2["Set seen deps"]
    s1 --> s2
    s3["Set shared deps"]
    s2 --> s3
    s4["Set collectDeps(m)"]
    s3 --> s4
    s5["collectDeps(modelA)"]
    s4 --> s5
    s6["collectDeps(modelB)"]
    s5 --> s6
    s7["Set prelude"]
    s6 --> s7
    s8["For each h in emitDafnyBundle(sharedDeps, mod…"]
    s7 --> s8
    s9["For each h in emitDafnyBundle(sharedDeps, mod…"]
    s8 --> s9
    s10["Set chunks"]
    s9 --> s10
    s11["dafnyTypeInPrefix(modelA, v1_, modelA.stateTy…"]
    s10 --> s11
    s12["dafnyTypeInPrefix(modelB, v2_, modelB.stateTy…"]
    s11 --> s12
    s13["Set equiv expr"]
    s12 --> s13
    s14["Set lemmas"]
    s13 --> s14
    s15["For each { a, b } in paired"]
    s14 --> s15
    s16(["Return { dfy: ${chunks.join(\n\n)}\n\n${le…"])
    s15 --> s16
```

- Sets the seen deps to `new Set<string>()`.
- Sets the shared deps to an empty list.
- Helper **`collectDeps(m)`:**
  - Walks through each `d` in the m's imports:
    - When `!(seenDeps.has(d))`:
      - Adds `d` to the seen deps.
      - Looks up `d` in the models.
      - Calls `collectDeps(dm)`.
      - Appends the dm to the shared deps.
- Calls `collectDeps(modelA)`.
- Calls `collectDeps(modelB)`.
- Sets the prelude to `new Set<string>()`.
- Walks through each `h` in `emitDafnyBundle(sharedDeps, modelA).prelude`:
  - Adds `h` to the prelude.
- Walks through each `h` in `emitDafnyBundle(sharedDeps, modelB).prelude`:
  - Adds `h` to the prelude.
- Sets the chunks to `[ ...sharedDeps.map((d) => emitDafnyModule(d.ir, { prefix: `${d.name}_`, includeObl…`.
- Calls `dafnyTypeInPrefix(modelA, "v1_", modelA.stateType!)`.
- Calls `dafnyTypeInPrefix(modelB, "v2_", modelB.stateType!)`.
- Sets the equiv expr to the custom dafny equiv (falling back to `buildEquiv("dafny", "v1", "v2", modelA, modelA.stateType!, mode…`).
- Sets the lemmas to `[ `function compare_equivState(v1: ${sA}, v2: ${sB}): bool\n{\n ${equivExpr}\n}`, `…`.
- Walks through each item in the paired:
  - Sets the parameter decls to `[`v1: ${sA}`, `v2: ${sB}`, ...a.params.map((p) => `${escapeDafny(p.name)}: ${dafnyT…`.
  - Calls `makeArgMapper("dafny", modelA, modelB, a, b)`.
  - Sets the g1 to `a.guard ? `${escapeDafny(`v1_${a.guard}`)}(${["v1", ...a.guardParams.map(escapeDafn…`.
  - Sets the g2 to `b.guard ? `${escapeDafny(`v2_${b.guard}`)}(${["v2", ...b.guardParams.map(mapArgB)].…`.
  - Sets the call1 to ``${escapeDafny(`v1_${a.name}`)}(${["v1", ...a.params.map((p) => escapeDafny(p.name)…`.
  - Sets the call2 to ``${escapeDafny(`v2_${b.name}`)}(${["v2", ...b.params.map((p) => mapArgB(p.name))].j…`.
  - Sets the next1 to ``${call1}.state`` when `a.emits`, otherwise the call1.
  - Sets the next2 to ``${call2}.state`` when `b.emits`, otherwise the call2.
  - Calls `outputEquivExpr("dafny", modelA, modelB, a, b, call1, call2)`.
  - Sets the guard premise to `` ==> (${g1} || ${g2})`` when `a.guard` or `b.guard`, otherwise "".
  - Appends `[ `lemma compare_${escapeDafny(a.name)}_ensures(${paramDecl…` to the lemmas.
- Returns an object containing `dfy` and `prelude`.

*Source: [compare.ts:341–403](../../../../packages/vibestack/src/compare.ts#L341-L403)*

### `resolveEquivPredicate(equiv, cwd)`

*Takes `equiv` (optional text) and `cwd` (text); returns optional text.*

Returns nothing (`undefined`) if the equiv is missing, resolves path from `cwd` / `equiv`, if `fs.existsSync(candidate)` and `fs.statSync(candidate).isFile()`, trims whitespace from `fs.readFileSync(candidate, "utf8")`, and trims whitespace from `equiv`.

*Source: [compare.ts:405–412](../../../../packages/vibestack/src/compare.ts#L405-L412)*

### `compareSpecs(specAPath, specBPath, opts?)`

*Takes `specAPath` (text), `specBPath` (text), and optional `opts` (`CompareOptions`); asynchronously returns `CompareResult`.*

```mermaid
flowchart TD
    s1(["compareSpecs"])
    s2["Set working directory"]
    s1 --> s2
    s3["Set run sim"]
    s2 --> s3
    s4["Set run prove"]
    s3 --> s4
    s5["Set samples"]
    s4 --> s5
    s6["Set steps"]
    s5 --> s6
    s7["loadSpecSource(specAPath, cwd)"]
    s6 --> s7
    s8["loadSpecSource(specBPath, cwd)"]
    s7 --> s8
    s9["resolveEquivPredicate(opts.equiv, cwd)"]
    s8 --> s9
    s10["Set custom dafny equiv"]
    s9 --> s10
    s11["fs.mkdtempSync(path.join(os.tmpdir(), vibesta…"]
    s10 --> s11
    s12["Guaranteed cleanup block"]
    s11 --> s12
```

- Sets the working directory to the opts' working directory (falling back to `process.cwd()`).
- Sets the run sim to the opts' simulate (falling back to true).
- Sets the run prove to the opts' prove (falling back to true).
- Sets the samples to the opts' samples (falling back to 2000).
- Sets the steps to the opts' steps (falling back to 20).
- Calls `loadSpecSource(specAPath, cwd)`.
- Calls `loadSpecSource(specBPath, cwd)`.
- Calls `resolveEquivPredicate(opts.equiv, cwd)`.
- Sets the custom dafny equiv to `resolveEquivPredicate(opts.dafnyEquiv, cwd)` (falling back to the custom equiv).
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-compare-"))`.
- Runs with guaranteed cleanup:
  - Builds a temporary path alongside the destination.
  - Creates directory `specDir`.
  - Calls `copyLocalImports(srcA.text, srcA.dir, specDir)`.
  - Calls `copyLocalImports(srcB.text, srcB.dir, specDir)`.
  - Writes file `path.join(specDir, "v1.md")`.
  - Writes file `path.join(specDir, "v2.md")`.
  - Awaits `compileScratchSpecs(scratch)`.
  - Looks up "v1" in the models.
  - Looks up "v2" in the models.
  - Throws an error if the model a's state type is missing or the model b's state type is missing.
  - Sets the b by name to `new Map(modelB.transitions.map((t) => [t.name, t]))`.
  - Sets the paired to an empty list.
  - Sets the only in a to an empty list.
  - Walks through each t a in the model a's transitions:
    - Looks up its name in the b by name.
    - When the t b exists and its parameters length is the t b's parameters length and `tA.params.every((p, i) => paramCompatible(modelA, p, modelB, tB.params[i]))`:
      - Appends `{ a: tA, b: tB }` to the paired.
    - Otherwise:
      - Appends its name to the only in a.
  - Sets the paired names to `new Set(paired.map((p) => p.a.name))`.
  - Filters `modelB.transitions.map((t) => t.name)` to items where the paired names does not contain `n`.
  - Returns an object containing `ok`, `equivalent`, `paired`, `onlyInA`, and `summary` if the paired's length is missing.
  - Sets the simulation to nothing (`undefined`).
  - When the run sim exists:
    - Calls `buildProductQuintHarness(modelA, modelB, paired, customEquiv)`.
    - Sets the files to `{ ...modules(specs.find((s) => s.name === "v1")!, specs), ...modules(specs.find((s)…`.
    - Sets the fake model to an object containing `name`, `stateType`, `evals`, `opaques`, and `output`.
    - Awaits `simulate({ memory, model: fakeModel, files, main: "product.run.qnt" }, "inv", 1, sample…`.
    - When the sim's broken is missing:
      - Updates the simulation to an object containing `ok`, `detail`, and `samples`.
    - Otherwise:
      - Updates the simulation to an object containing `ok` and `detail`.
  - Sets the proof to nothing (`undefined`).
  - When the run prove exists:
    - Calls `buildProductDafny(models, modelA, modelB, paired, customDafnyEquiv)`.
    - Sets the unit to an object containing `unit`, `backend`, `dfy`, and `prelude`.
    - Reads file `LIB_FILE`.
    - Awaits `prove(memory, unit, { lib, axioms: [] })`.
    - When the proved is an object and `"errors" in proved`:
      - Sets the proof ok to whether the proved's errors is empty and the proved's unproved is empty.
      - Updates the proof to an object containing `ok`, `total`, and `unproved`.
    - Otherwise:
      - Updates the proof to an object containing `ok`, `total`, `unproved`, and `errors`.
  - Sets the structurally equal to whether the only in a is empty and the only in b is empty.
  - Sets the sim ok to the simulation's ok when the simulation exists, otherwise true.
  - Sets the proof ok to the proof's ok when the proof exists, otherwise true.
  - Sets the equivalent to whether the structurally equal exists and the sim ok exists and the proof ok exists.
  - Sets the summary parts to `[ equivalent ? "equivalent" : "diverged", `${paired.length} paired transition${pair…`.
  - Returns an object containing `ok`, `equivalent`, and `onlyInA`.
  Always afterwards: calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [compare.ts:414–538](../../../../packages/vibestack/src/compare.ts#L414-L538)*

### `runCompareCommand(args, cwd?)`

*Takes `args` (list of text) and optional `cwd`; asynchronously returns number.*

- Calls `args.includes("--json")`.
- Calls `args.includes("--no-prove")`.
- Calls `args.includes("--no-sim")`.
- Sets the equiv to nothing (`undefined`).
- Sets the dafny equiv to nothing (`undefined`).
- Sets the samples to nothing (`undefined`).
- Sets the steps to nothing (`undefined`).
- Sets the positional to an empty list.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - When `!(arg === "--json" || arg === "--no-prove" || arg === "--no-sim")`:
    - When the argument is "--equiv" and `i + 1` is below the arguments' length:
      - Updates the equiv to `args[++i]`.
      - Skips to the next iteration.
    - When the argument starts with "--equiv=":
      - Updates the equiv to `arg.slice("--equiv=".length)`.
      - Skips to the next iteration.
    - When the argument is "--dafny-equiv" and `i + 1` is below the arguments' length:
      - Updates the dafny equiv to `args[++i]`.
      - Skips to the next iteration.
    - When the argument starts with "--dafny-equiv=":
      - Updates the dafny equiv to `arg.slice("--dafny-equiv=".length)`.
      - Skips to the next iteration.
    - When the argument is "--samples" and `i + 1` is below the arguments' length:
      - Updates the samples to `Number(args[++i])`.
      - Skips to the next iteration.
    - When the argument starts with "--samples=":
      - Updates the samples to `Number(arg.slice("--samples=".length))`.
      - Skips to the next iteration.
    - When the argument is "--steps" and `i + 1` is below the arguments' length:
      - Updates the steps to `Number(args[++i])`.
      - Skips to the next iteration.
    - When the argument starts with "--steps=":
      - Updates the steps to `Number(arg.slice("--steps=".length))`.
      - Skips to the next iteration.
    - Throws an error (`unknown option for compare: ${arg}`) if the argument starts with "-".
    - Appends the argument to the positional.
- Throws an error if the positional's length is not 2.
- Awaits `compareSpecs(positional[0], positional[1], { cwd, equiv, dafnyEquiv, samples, steps, si…`.
- When the JSON exists:
  - Calls `console.log(JSON.stringify(res, null, 2))`.
- Otherwise:
  - Calls `console.log(`${res.equivalent ? "✓" : "✗"} compare: ${res.summary}`)`.
  - If `res.simulation` and the response's simulation ok is missing, calls `console.log(res.simulation.detail)`.
  - When `res.proof` and the response's proof ok is missing:
    - Walks through each `e` in the response's proof errors:
      - Calls `console.log(` error: ${e}`)`.
    - Walks through each `u` in the response's proof unproved:
      - Calls `console.log(` unproved: ${u}`)`.
- Returns `res.equivalent ? 0 : 1`.

*Source: [compare.ts:540–586](../../../../packages/vibestack/src/compare.ts#L540-L586)*
