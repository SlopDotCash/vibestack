# Module Specification: `compare.ts`

- **Source:** `packages/vibestack/src/compare.ts` (TypeScript, rev `c5bbbba5d30d`)
- **Coverage:** 20 explained · 0 partial · 0 opaque (20 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `CompareOptions` | `cwd?: string`, `equiv?: string`, `dafnyEquiv?: string`, `simulate?: boolean`, `prove?: boolean`, `samples?: number`, `steps?: number` | `compare.ts:L19-L33` |
| export interface | `CompareResult` | readonly `ok: boolean`, readonly `equivalent: boolean`, readonly `paired: readonly string[]`, readonly `onlyInA: readonly string[]`, readonly `onlyInB: readonly string[]`, readonly `simulation?: { readonly ok: boolean; readonly detail: string }`, readonly `proof?: { readonly ok: boolean; readonly total: number; readonly unproved: read…`, readonly `summary: string` | `compare.ts:L35-L49` |

## Behaviors

### `loadSpecSource` (function)

- **Inputs:** `specRef: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `{ text: string; dir?: string; label: string; }`

**Execution sequence:**
1. Stores as `resolved`: Calls `path.resolve(cwd, specRef)`.
2. **If** `fs.existsSync(resolved) && fs.statSync(resolved).isFile()`:
   1. Returns `{ text: fs.readFileSync(resolved, "utf8"), dir: path.dirname(resolved), label: specRef }`.
3. Stores as `colon`: Calls `specRef.indexOf(":")`.
4. **If** `colon > 0 && !path.isAbsolute(specRef)`:
   1. Stores as `text`: Calls `execFileSync("git", ["show", specRef], { cwd, encoding: "utf8", stdio: ["ignore", "pipe…`.
   2. Stores as `relDir`: Calls `path.dirname(specRef.slice(colon + 1))`.
   3. Stores as `localDir`: Calls `path.resolve(cwd, relDir)`.
   4. Returns `{ text, dir: fs.existsSync(localDir) ? localDir : undefined, label: specRef }`.
5. **Throws** `new Error(`spec not found: ${specRef}`)`.

<details>
<summary>Details & Provenance (`compare.ts:L54-L67`, status: explained)</summary>

- Raw return type: `{ text: string; dir?: string; label: string; }`
- Source span: `packages/vibestack/src/compare.ts:54-67` (offsets `2229..3007`, hash `f10cbadb5bf5`)

</details>

### `copyLocalImports` (exported function)

- **Inputs:** `specText: string`, `srcDir: string | undefined`, `destFileDir: string`, `seen: Set<string>`, `specRootBound: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!srcDir`:
   1. Returns `void`.
2. Stores as `resolvedBound`: Calls `path.resolve(specRootBound)`.
3. **Loops (for-of)** over `const m of specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\…`:
   1. Sets `target` to `m[1]`.
   2. **If** `isStd(target) || target.startsWith("std/")`:
      1. **[Opaque expression]** `continue;` (`compare.ts:L80`).
   3. Sets `candidates` to `target.endsWith(".md") ? [target] : [`${target}.md`, `${target}/index.md`]`.
   4. Stores as `matchedRel`: Calls `candidates.find((rel) => { const candidate = path.resolve(srcDir, rel); return fs.exist…`.
   5. **If** `!matchedRel`:
      1. **[Opaque expression]** `continue;` (`compare.ts:L86`).
   6. Stores as `from`: Calls `path.resolve(srcDir, matchedRel)`.
   7. **If** `seen.has(from)`:
      1. **[Opaque expression]** `continue;` (`compare.ts:L88`).
   8. Stores as `dest`: Calls `path.resolve(destFileDir, matchedRel)`.
   9. Stores as `relFromBound`: Calls `path.relative(resolvedBound, dest)`.
   10. **If** `relFromBound.startsWith("..") || path.isAbsolute(relFromBound)`:
      1. **[Opaque expression]** `continue;` (`compare.ts:L91`).
   11. Calls `seen.add(from)`.
   12. Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
   13. Stores as `importedText`: Calls `fs.readFileSync(from, "utf8")`.
   14. **If** `!fs.existsSync(dest)`:
      1. Calls `fs.writeFileSync(dest, importedText)`.
   15. Calls `copyLocalImports(importedText, path.dirname(from), path.dirname(dest), seen, resolvedBo…`.

<details>
<summary>Details & Provenance (`compare.ts:L69-L98`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/compare.ts:69-98` (offsets `3009..4347`, hash `bd04f9f9e0d5`)

</details>

### `spellInAlias` (function)

- **Inputs:** `model: Model`, `alias: string`, `t: Json`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `model.ir.types.qType(t).replace(/^M::/g, `${alias}::`).replace(/\bM::/g, `${alias}::`)`.

<details>
<summary>Details & Provenance (`compare.ts:L100-L102`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/compare.ts:100-102` (offsets `4349..4517`, hash `5ef769d25403`)

</details>

### `dafnyTypeInPrefix` (function)

- **Inputs:** `model: Model`, `prefix: string`, `t: Json`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `{ resolve, typedef, named, setElem, key…` to `model.ir.types`.
2. Stores as `r`: Calls `resolve(t)`.
3. **If** `PRIMITIVE_DAFNY[r.kind]`:
   1. Returns `PRIMITIVE_DAFNY[r.kind]`.
4. **If** `t.kind === "const"`:
   1. Stores as `d`: Calls `typedef(t.name)`.
   2. Returns result of: Calls `escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`)`.
5. **If** `t.kind === "list"`:
   1. Returns ``seq<${dafnyTypeInPrefix(model, prefix, t.elem)}>``.
6. **If** `t.kind === "set"`:
   1. Returns ``seq<${dafnyTypeInPrefix(model, prefix, setElem(t))}>``.
7. **If** `t.kind === "fun"`:
   1. Returns ``map<${dafnyTypeInPrefix(model, prefix, keyOf(t))}, ${dafnyTypeInPrefix(model, prefix, t.…`.
8. Stores as `d`: Calls `named(t)`.
9. **If** `!d`:
   1. **Throws** `new Error(`unsupported type in compare: ${t.kind}`)`.
10. Returns result of: Calls `escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`)`.

<details>
<summary>Details & Provenance (`compare.ts:L104-L118`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/compare.ts:104-118` (offsets `4519..5391`, hash `87b51b446dbe`)

</details>

### `sameExternalType` (function)

- **Inputs:** `modelA: Model`, `tA: Json`, `modelB: Model`, `tB: Json`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dA` to `tA.kind === "const" ? modelA.ir.types.typedef(tA.name) : modelA.ir.types.named(tA)`.
2. Sets `dB` to `tB.kind === "const" ? modelB.ir.types.typedef(tB.name) : modelB.ir.types.named(tB)`.
3. Returns `!!dA && !!dB && dA.module !== modelA.name && dB.module !== modelB.name && dA.module === d…`.

<details>
<summary>Details & Provenance (`compare.ts:L120-L124`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/compare.ts:120-124` (offsets `5393..5832`, hash `a21eb01d724b`)

</details>

### `buildEquiv` (function)

- **Inputs:** `lang: "quint" | "dafny"`, `aExpr: string`, `bExpr: string`, `modelA: Model`, `tA0: Json`, `modelB: Model`, `tB0: Json`, `depth: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `andOp` to `lang === "quint" ? " and " : " && "`.
2. Sets `orOp` to `lang === "quint" ? " or " : " || "`.
3. Sets `{ resolve: resA, fields: fieldsA, tagge…` to `modelA.ir.types`.
4. Sets `{ resolve: resB, fields: fieldsB, tagge…` to `modelB.ir.types`.
5. Stores as `tA`: Calls `resA(tA0)`.
6. Stores as `tB`: Calls `resB(tB0)`.
7. **If** `sameExternalType(modelA, tA0, modelB, tB0)`:
   1. Returns ``(${aExpr} == ${bExpr})``.
8. **If** `tA.kind === tB.kind && ["int", "bool", "str"].includes(tA.kind)`:
   1. Returns ``(${aExpr} == ${bExpr})``.
9. **If** `tA.kind === "set" && tB.kind === "set"`:
   1. **If** `lang === "quint"`:
      1. Returns ``(${aExpr}.subseteq(${bExpr}) and ${bExpr}.subseteq(${aExpr}))``.
   2. Returns ``((forall x :: x in ${aExpr} ==> x in ${bExpr}) && (forall x :: x in ${bExpr} ==> x in ${…`.
10. **If** `tA.kind === "list" && tB.kind === "list"`:
   1. Stores as `eA`: Calls `resA(tA.elem)`.
   2. Stores as `eB`: Calls `resB(tB.elem)`.
   3. **If** `(eA.kind === eB.kind && ["int", "bool", "str"].includes(eA.kind)) || sameExtern…`:
      1. Returns ``(${aExpr} == ${bExpr})``.
   4. Sets `idx` to ``_i${depth}``.
   5. Stores as `elemEq`: Calls `buildEquiv(lang, `${aExpr}[${idx}]`, `${bExpr}[${idx}]`, modelA, tA.elem, modelB, tB.el…`.
   6. **If** `lang === "quint"`:
      1. Returns ``(${aExpr}.length() == ${bExpr}.length() and (0).to(${aExpr}.length()).forall(${idx} => $…`.
   7. Returns ``(|${aExpr}| == |${bExpr}| && (forall ${idx} :: 0 <= ${idx} < |${aExpr}| ==> ${elemEq}))``.
11. **If** `tA.kind === "fun" && tB.kind === "fun"`:
   1. Stores as `kA`: Calls `resA(tA.arg)`.
   2. Stores as `kB`: Calls `resB(tB.arg)`.
   3. Stores as `vA`: Calls `resA(tA.res)`.
   4. Stores as `vB`: Calls `resB(tB.res)`.
   5. **If** `kA.kind === kB.kind && ["int", "bool", "str"].includes(kA.kind)`:
      1. **If** `(vA.kind === vB.kind && ["int", "bool", "str"].includes(vA.kind)) || sameExtern…`:
         1. Returns ``(${aExpr} == ${bExpr})``.
      2. Sets `keyVar` to ``_k${depth}``.
      3. **If** `lang === "quint"`:
         1. Stores as `valEq`: Calls `buildEquiv(lang, `${aExpr}.get(${keyVar})`, `${bExpr}.get(${keyVar})`, modelA, tA.res, …`.
         2. Returns ``(${aExpr}.keys() == ${bExpr}.keys() and ${aExpr}.keys().forall(${keyVar} => ${valEq}))``.
      4. Stores as `valEq`: Calls `buildEquiv(lang, `${aExpr}[${keyVar}]`, `${bExpr}[${keyVar}]`, modelA, tA.res, modelB, …`.
      5. Returns ``(${aExpr}.Keys == ${bExpr}.Keys && (forall ${keyVar} :: ${keyVar} in ${aExpr} ==> ${valE…`.
12. **If** `tA.kind === "sum" && tB.kind === "sum"`:
   1. Stores as `fA`: Calls `fieldsA(tA)`.
   2. Sets `fBMap` to `new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]))`.
   3. **If** `fA.length === fBMap.size && fA.every((f) => fBMap.has(f.fieldName))`:
      1. **If** `!taggedA(tA) && !taggedB(tB)`:
         1. Stores as `vA`: Calls `fA.map((f) => f.fieldName as string)`.
         2. **If** `lang === "quint"`:
            1. Returns ``(${vA.map((v) => `(${aExpr} == V1::${v} and ${bExpr} == V2::${v})`).join(orOp)})``.
         3. Returns ``(${vA.map((v) => `(${aExpr}.${escapeDafny(v)}? && ${bExpr}.${escapeDafny(v)}?)`).join(or…`.
      2. **If** `lang === "quint"`:
         1. Stores as `arms`: Calls `fA.map((f) => { const v = f.fieldName as string; const pA = resA(f.fieldType); const pB…`.
         2. Returns ``(match ${aExpr} { ${arms.join(" ")} })``.
      3. Stores as `arms`: Calls `fA.map((f) => { const v = escapeDafny(f.fieldName as string); const pA = resA(f.fieldTy…`.
      4. Returns ``(${arms.join(orOp)})``.
13. **If** `tA.kind === "rec" && tB.kind === "rec"`:
   1. Stores as `fA`: Calls `fieldsA(tA)`.
   2. Sets `fBMap` to `new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]))`.
   3. **If** `fA.length === fBMap.size && fA.every((f) => fBMap.has(f.fieldName))`:
      1. Sets `fld` to `(n: string) => (lang === "dafny" ? escapeDafny(n) : n)`.
      2. Stores as `parts`: Calls `fA.map((f) => buildEquiv(lang, `${aExpr}.${fld(f.fieldName)}`, `${bExpr}.${fld(f.fieldN…`.
      3. Returns `parts.length === 1 ? parts[0] : `(${parts.join(andOp)})``.
14. **Throws** `new Error(`cannot automatically compare state types of V1 and V2; pass --equiv …`.

<details>
<summary>Details & Provenance (`compare.ts:L126-L230`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/compare.ts:126-230` (offsets `5834..11370`, hash `e045216fa0b2`)

</details>

### `paramCompatible` (function)

- **Inputs:** `modelA: Model`, `pA: Param`, `modelB: Model`, `pB: Param`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `pA.name === pB.name && modelA.ir.types.shape(pA.type) === modelB.ir.types.shape(pB.type)`.

<details>
<summary>Details & Provenance (`compare.ts:L232-L234`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/compare.ts:232-234` (offsets `11372..11560`, hash `f387e48421e7`)

</details>

### `quintSampleFor` (function)

- **Inputs:** `model: Model`, `alias: string`, `p: Param`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `sample`: Calls `model.exports.samples.find((s) => s.name === `${p.name}Values`)`.
2. **If** `sample`:
   1. Returns ``${alias}::${sample.name}``.
3. Stores as `t`: Calls `model.ir.types.resolve(p.type)`.
4. **If** `t.kind === "sum" && !model.ir.types.tagged(t)`:
   1. Returns ``Set(${model.ir.types.fields(t).map((f) => `${alias}::${f.fieldName}`).join(", ")})``.
5. Returns `TRIED_QUINT[t.kind] ?? `Set()``.

<details>
<summary>Details & Provenance (`compare.ts:L236-L244`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/compare.ts:236-244` (offsets `11562..12008`, hash `35dace4b6150`)

</details>

### `compileScratchSpecs` (exported function)

- **Inputs:** `scratch: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ specs: ReturnType<typeof readSpecs>; models: Map<string, Model>; memory: Memory; }>`

**Execution sequence:**
1. Sets `memory` to `{ root: scratch, fresh: true, used: new Set() }`.
2. Stores as `specs`: Calls `readSpecs(scratch)`.
3. Sets `staged` to `new Map<string, string>()`.
4. Stores as `irs`: Calls `typecheckAll(memory, specs, scratch, staged)`.
5. Sets `models` to `new Map<string, Model>()`.
6. **Loops (for-of)** over `const s of specs`:
   1. Stores as `ir`: Awaits `irs.get(s.name)`.
   2. Calls `generated(scratch, s, ir, models, staged)`.
7. Returns `{ specs, models, memory }`.

<details>
<summary>Details & Provenance (`compare.ts:L246-L257`, status: explained)</summary>

- Raw return type: `Promise<{ specs: ReturnType<typeof readSpecs>; models: Map<string, Model>; memory: Memory; }>`
- Source span: `packages/vibestack/src/compare.ts:246-257` (offsets `12010..12576`, hash `de52c5b0c275`)

</details>

### `makeArgMapper` (function)

- **Inputs:** `lang: "quint" | "dafny"`, `modelA: Model`, `modelB: Model`, `a: Transition`, `b: Transition`
- **Contract (declared/inferred):** Returns `(name: string) => string`

**Execution sequence:**
1. Stores as `pA`: Calls `a.params.find((p) => p.name === name)`.
2. Stores as `pB`: Calls `b.params.find((p) => p.name === name)`.
3. Stores as `tA`: Calls `modelA.ir.types.resolve(pA.type)`.
4. Stores as `tB`: Calls `modelB.ir.types.resolve(pB.type)`.
5. **If** `tA.kind === "sum" && tB.kind === "sum" && !modelA.ir.types.tagged(tA) && !model…`:
   1. Stores as `vs`: Calls `modelA.ir.types.fields(tA).map((f) => f.fieldName as string)`.
   2. **If** `lang === "quint"`:
      1. Returns ``match ${name} { ${vs.map((v) => `| V1::${v} => V2::${v}`).join(" ")} }``.
   3. Stores as `tBName`: Calls `dafnyTypeInPrefix(modelB, "v2_", pB.type)`.
   4. Returns ``(match ${escapeDafny(name)} { ${vs.map((v) => `case ${escapeDafny(v)} => ${tBName}.${esc…`.
6. Returns `lang === "dafny" ? escapeDafny(name) : name`.

<details>
<summary>Details & Provenance (`compare.ts:L259-L279`, status: explained)</summary>

- Raw return type: `(name: string) => string`
- Source span: `packages/vibestack/src/compare.ts:259-279` (offsets `12578..13584`, hash `137b7b7e1104`)

</details>

### `outputEquivExpr` (function)

- **Inputs:** `lang: "quint" | "dafny"`, `modelA: Model`, `modelB: Model`, `a: Transition`, `b: Transition`, `call1: string`, `call2: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `a.emits && b.emits && modelA.output && modelB.output`:
   1. Returns result of: Calls `buildEquiv(lang, `${call1}.out`, `${call2}.out`, modelA, modelA.output.out, modelB, mod…`.
2. Returns `a.emits !== b.emits ? "false" : "true"`.

<details>
<summary>Details & Provenance (`compare.ts:L281-L294`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/compare.ts:281-294` (offsets `13586..13984`, hash `9c276d7830ed`)

</details>

### `buildProductQuintHarness` (function)

- **Inputs:** `modelA: Model`, `modelB: Model`, `paired: { a: Transition; b: Transition }[]`, `customEquiv?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `sA`: Calls `spellInAlias(modelA, "V1", modelA.stateType!)`.
2. Stores as `sB`: Calls `spellInAlias(modelB, "V2", modelB.stateType!)`.
3. Sets `equivBody` to `customEquiv ?? buildEquiv("quint", "v1", "v2", modelA, modelA.stateType!, modelB, m…`.
4. Sets `depImports` to `[...new Set([...modelA.imports, ...modelB.imports])]`.
5. Sets `actions` to `[]`.
6. **Loops (for-of)** over `const { a, b } of paired`:
   1. Stores as `mapArgB`: Calls `makeArgMapper("quint", modelA, modelB, a, b)`.
   2. Sets `g1` to `a.guard ? `V1::${a.guard}(${["v1", ...a.guardParams].join(", ")})` : "true"`.
   3. Sets `g2` to `b.guard ? `V2::${b.guard}(${["v2", ...b.guardParams.map(mapArgB)].join(", ")})` : "…`.
   4. Sets `call1` to ``V1::${a.name}(${["v1", ...a.params.map((p) => p.name)].join(", ")})``.
   5. Sets `call2` to ``V2::${b.name}(${["v2", ...b.params.map((p) => mapArgB(p.name))].join(", ")})``.
   6. Sets `next1` to `a.emits ? `${call1}.state` : call1`.
   7. Sets `next2` to `b.emits ? `${call2}.state` : call2`.
   8. Stores as `outEq`: Calls `outputEquivExpr("quint", modelA, modelB, a, b, call1, call2)`.
   9. Stores as `picks`: Calls `a.params.map((p) => `nondet ${p.name} = ${quintSampleFor(modelA, "V1", p)}.oneOf() `).j…`.
   10. Sets `guardCond` to `a.guard || b.guard ? `(${g1}) or (${g2}), ` : ""`.
   11. Sets `frame` to ``all { ${guardCond}v1' = ${next1}, v2' = ${next2}, ok' = (ok and ((${g1}) == (${g2}…`.
   12. Calls `actions.push(` action ${a.name} = ${picks ? `{ ${picks}${frame} }` : frame}`)`.
7. Returns result of: Calls `[ `module product_run {`, ` import v1 as V1 from "./v1"`, ` import v2 as V2 from "./v2"…`.

<details>
<summary>Details & Provenance (`compare.ts:L296-L339`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/compare.ts:296-339` (offsets `13986..16155`, hash `c32ef40f66ee`)

</details>

### `buildProductDafny` (function)

- **Inputs:** `models: ReadonlyMap<string, Model>`, `modelA: Model`, `modelB: Model`, `paired: { a: Transition; b: Transition }[]`, `customDafnyEquiv?: string`
- **Contract (declared/inferred):** Returns `{ dfy: string; prelude: Set<string>; }`

**Execution sequence:**
1. Sets `seenDeps` to `new Set<string>()`.
2. Sets `sharedDeps` to `[]`.
3. Sets `collectDeps` to `(m: Model) => { for (const d of m.imports) { if (seenDeps.has(d)) continue; seenDep…`.
4. Calls `collectDeps(modelA)`.
5. Calls `collectDeps(modelB)`.
6. Sets `prelude` to `new Set<string>()`.
7. **Loops (for-of)** over `const h of emitDafnyBundle(sharedDeps, modelA).prelude`:
   1. Calls `prelude.add(h)`.
8. **Loops (for-of)** over `const h of emitDafnyBundle(sharedDeps, modelB).prelude`:
   1. Calls `prelude.add(h)`.
9. Sets `chunks` to `[ ...sharedDeps.map((d) => emitDafnyModule(d.ir, { prefix: `${d.name}_`, includeObl…`.
10. Stores as `sA`: Calls `dafnyTypeInPrefix(modelA, "v1_", modelA.stateType!)`.
11. Stores as `sB`: Calls `dafnyTypeInPrefix(modelB, "v2_", modelB.stateType!)`.
12. Sets `equivExpr` to `customDafnyEquiv ?? buildEquiv("dafny", "v1", "v2", modelA, modelA.stateType!, mode…`.
13. Sets `lemmas` to `[ `function compare_equivState(v1: ${sA}, v2: ${sB}): bool\n{\n ${equivExpr}\n}`, `…`.
14. **Loops (for-of)** over `const { a, b } of paired`:
   1. Sets `paramDecls` to `[`v1: ${sA}`, `v2: ${sB}`, ...a.params.map((p) => `${escapeDafny(p.name)}: ${dafnyT…`.
   2. Stores as `mapArgB`: Calls `makeArgMapper("dafny", modelA, modelB, a, b)`.
   3. Sets `g1` to `a.guard ? `${escapeDafny(`v1_${a.guard}`)}(${["v1", ...a.guardParams.map(escapeDafn…`.
   4. Sets `g2` to `b.guard ? `${escapeDafny(`v2_${b.guard}`)}(${["v2", ...b.guardParams.map(mapArgB)].…`.
   5. Sets `call1` to ``${escapeDafny(`v1_${a.name}`)}(${["v1", ...a.params.map((p) => escapeDafny(p.name)…`.
   6. Sets `call2` to ``${escapeDafny(`v2_${b.name}`)}(${["v2", ...b.params.map((p) => mapArgB(p.name))].j…`.
   7. Sets `next1` to `a.emits ? `${call1}.state` : call1`.
   8. Sets `next2` to `b.emits ? `${call2}.state` : call2`.
   9. Stores as `outEq`: Calls `outputEquivExpr("dafny", modelA, modelB, a, b, call1, call2)`.
   10. Sets `guardPremise` to `a.guard || b.guard ? ` ==> (${g1} || ${g2})` : ""`.
   11. Calls `lemmas.push([ `lemma compare_${escapeDafny(a.name)}_ensures(${paramDecls.join(", ")})`,…`.
15. Returns `{ dfy: `${chunks.join("\n\n")}\n\n${lemmas.join("\n\n")}\n`, prelude }`.

<details>
<summary>Details & Provenance (`compare.ts:L341-L403`, status: explained)</summary>

- Raw return type: `{ dfy: string; prelude: Set<string>; }`
- Source span: `packages/vibestack/src/compare.ts:341-403` (offsets `16157..19144`, hash `2541501e2854`)

</details>

### `resolveEquivPredicate` (function)

- **Inputs:** `equiv: string | undefined`, `cwd: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!equiv`:
   1. Returns `undefined`.
2. Stores as `candidate`: Calls `path.resolve(cwd, equiv)`.
3. **If** `fs.existsSync(candidate) && fs.statSync(candidate).isFile()`:
   1. Returns result of: Calls `fs.readFileSync(candidate, "utf8").trim()`.
4. Returns result of: Calls `equiv.trim()`.

<details>
<summary>Details & Provenance (`compare.ts:L405-L412`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/compare.ts:405-412` (offsets `19146..19468`, hash `63596e2c3446`)

</details>

### `compareSpecs` (exported function)

- **Inputs:** `specAPath: string`, `specBPath: string`, `opts: CompareOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CompareResult>`

**Execution sequence:**
1. Sets `cwd` to `opts.cwd ?? process.cwd()`.
2. Sets `runSim` to `opts.simulate ?? true`.
3. Sets `runProve` to `opts.prove ?? true`.
4. Sets `samples` to `opts.samples ?? 2000`.
5. Sets `steps` to `opts.steps ?? 20`.
6. Stores as `srcA`: Calls `loadSpecSource(specAPath, cwd)`.
7. Stores as `srcB`: Calls `loadSpecSource(specBPath, cwd)`.
8. Stores as `customEquiv`: Calls `resolveEquivPredicate(opts.equiv, cwd)`.
9. Sets `customDafnyEquiv` to `resolveEquivPredicate(opts.dafnyEquiv, cwd) ?? customEquiv`.
10. Stores as `scratch`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-compare-"))`.
11. **Ensures cleanup afterwards** around:
   1. Stores as `specDir`: Calls `path.join(scratch, "spec")`.
   2. Calls `fs.mkdirSync(specDir, { recursive: true })`.
   3. Calls `copyLocalImports(srcA.text, srcA.dir, specDir)`.
   4. Calls `copyLocalImports(srcB.text, srcB.dir, specDir)`.
   5. Calls `fs.writeFileSync(path.join(specDir, "v1.md"), srcA.text)`.
   6. Calls `fs.writeFileSync(path.join(specDir, "v2.md"), srcB.text)`.
   7. Stores as `{ specs, models, memory }`: Awaits `compileScratchSpecs(scratch)`.
   8. Stores as `modelA`: Calls `models.get("v1")`.
   9. Stores as `modelB`: Calls `models.get("v2")`.
   10. **If** `!modelA.stateType || !modelB.stateType`:
      1. **Throws** `new Error("both specs passed to compare must define a state machine (`pure val …`.
   11. Sets `bByName` to `new Map(modelB.transitions.map((t) => [t.name, t]))`.
   12. Sets `paired` to `[]`.
   13. Sets `onlyInA` to `[]`.
   14. **Loops (for-of)** over `const tA of modelA.transitions`:
      1. Stores as `tB`: Calls `bByName.get(tA.name)`.
      2. **If** `tB && tA.params.length === tB.params.length && tA.params.every((p, i) => paramC…`:
         1. Calls `paired.push({ a: tA, b: tB })`.
         **Otherwise:**
            1. Calls `onlyInA.push(tA.name)`.
   15. Sets `pairedNames` to `new Set(paired.map((p) => p.a.name))`.
   16. Stores as `onlyInB`: Calls `modelB.transitions.map((t) => t.name).filter((n) => !pairedNames.has(n))`.
   17. **If** `!paired.length`:
      1. Returns `{ ok: false, equivalent: false, paired: [], onlyInA, onlyInB, summary: `no compatible tra…`.
   18. Sets `simulation` to `undefined`.
   19. **If** `runSim`:
      1. Stores as `harnessText`: Calls `buildProductQuintHarness(modelA, modelB, paired, customEquiv)`.
      2. Sets `files` to `{ ...modules(specs.find((s) => s.name === "v1")!, specs), ...modules(specs.find((s)…`.
      3. Sets `fakeModel` to `{ ...modelA, name: "product", stateType: undefined, evals: [], opaques: [], output:…`.
      4. Stores as `sim`: Awaits `simulate({ memory, model: fakeModel, files, main: "product.run.qnt" }, "inv", 1, sample…`.
      5. **If** `!sim.broken`:
         1. Mutates state: simulation = { ok: true, detail: `no divergence in ${samples} traces` }.
         **Otherwise:**
            1. Mutates state: simulation = { ok: false, detail: `lockstep divergence found in simulati….
   20. Sets `proof` to `undefined`.
   21. **If** `runProve`:
      1. Stores as `{ dfy, prelude }`: Calls `buildProductDafny(models, modelA, modelB, paired, customDafnyEquiv)`.
      2. Sets `unit` to `{ unit: "product.ts", backend: "direct-dafny", dfy, importedDfy: "", prelude, text:…`.
      3. Stores as `lib`: Calls `fs.readFileSync(LIB_FILE, "utf8")`.
      4. Stores as `proved`: Awaits `prove(memory, unit, { lib, axioms: [] })`.
      5. **If** `typeof proved === "object" && "errors" in proved`:
         1. Sets `proofOk` to `proved.errors.length === 0 && proved.unproved.length === 0`.
         2. Mutates state: proof = { ok: proofOk, total: proved.total, unproved: proved.unprov….
         **Otherwise:**
            1. Mutates state: proof = { ok: false, total: 0, unproved: [], errors: ["proof was ab….
   22. Sets `structurallyEqual` to `onlyInA.length === 0 && onlyInB.length === 0`.
   23. Sets `simOk` to `simulation ? simulation.ok : true`.
   24. Sets `proofOk` to `proof ? proof.ok : true`.
   25. Sets `equivalent` to `structurallyEqual && simOk && proofOk`.
   26. Sets `summaryParts` to `[ equivalent ? "equivalent" : "diverged", `${paired.length} paired transition${pair…`.
   27. Returns `{ ok: equivalent, equivalent, paired: paired.map((p) => p.a.name), onlyInA, onlyInB, simu…`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`compare.ts:L414-L538`, status: explained)</summary>

- Raw return type: `Promise<CompareResult>`
- Source span: `packages/vibestack/src/compare.ts:414-538` (offsets `19470..24686`, hash `46e72dcd12c4`)

</details>

### `runCompareCommand` (exported function)

- **Inputs:** `args: string[]`, `cwd: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `json`: Calls `args.includes("--json")`.
2. Stores as `noProve`: Calls `args.includes("--no-prove")`.
3. Stores as `noSim`: Calls `args.includes("--no-sim")`.
4. Sets `equiv` to `undefined`.
5. Sets `dafnyEquiv` to `undefined`.
6. Sets `samples` to `undefined`.
7. Sets `steps` to `undefined`.
8. Sets `positional` to `[]`.
9. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--json" || arg === "--no-prove" || arg === "--no-sim"`:
      1. **[Opaque expression]** `continue;` (`compare.ts:L551`).
   3. **If** `arg === "--equiv" && i + 1 < args.length`:
      1. Mutates state: equiv = args[++i].
      2. **[Opaque expression]** `continue;` (`compare.ts:L552`).
   4. **If** `arg.startsWith("--equiv=")`:
      1. Mutates state: equiv = arg.slice("--equiv=".length).
      2. **[Opaque expression]** `continue;` (`compare.ts:L553`).
   5. **If** `arg === "--dafny-equiv" && i + 1 < args.length`:
      1. Mutates state: dafnyEquiv = args[++i].
      2. **[Opaque expression]** `continue;` (`compare.ts:L554`).
   6. **If** `arg.startsWith("--dafny-equiv=")`:
      1. Mutates state: dafnyEquiv = arg.slice("--dafny-equiv=".length).
      2. **[Opaque expression]** `continue;` (`compare.ts:L555`).
   7. **If** `arg === "--samples" && i + 1 < args.length`:
      1. Mutates state: samples = Number(args[++i]).
      2. **[Opaque expression]** `continue;` (`compare.ts:L556`).
   8. **If** `arg.startsWith("--samples=")`:
      1. Mutates state: samples = Number(arg.slice("--samples=".length)).
      2. **[Opaque expression]** `continue;` (`compare.ts:L557`).
   9. **If** `arg === "--steps" && i + 1 < args.length`:
      1. Mutates state: steps = Number(args[++i]).
      2. **[Opaque expression]** `continue;` (`compare.ts:L558`).
   10. **If** `arg.startsWith("--steps=")`:
      1. Mutates state: steps = Number(arg.slice("--steps=".length)).
      2. **[Opaque expression]** `continue;` (`compare.ts:L559`).
   11. **If** `arg.startsWith("-")`:
      1. **Throws** `new Error(`unknown option for compare: ${arg}`)`.
   12. Calls `positional.push(arg)`.
10. **If** `positional.length !== 2`:
   1. **Throws** `new Error("usage: vibestack compare <specA> <specB> [--equiv <expr|file>] [--da…`.
11. Stores as `res`: Awaits `compareSpecs(positional[0], positional[1], { cwd, equiv, dafnyEquiv, samples, steps, si…`.
12. **If** `json`:
   1. Calls `console.log(JSON.stringify(res, null, 2))`.
   **Otherwise:**
      1. Calls `console.log(`${res.equivalent ? "✓" : "✗"} compare: ${res.summary}`)`.
      2. **If** `res.simulation && !res.simulation.ok`:
         1. Calls `console.log(res.simulation.detail)`.
      3. **If** `res.proof && !res.proof.ok`:
         1. **Loops (for-of)** over `const e of res.proof.errors`:
            1. Calls `console.log(` error: ${e}`)`.
         2. **Loops (for-of)** over `const u of res.proof.unproved`:
            1. Calls `console.log(` unproved: ${u}`)`.
13. Returns `res.equivalent ? 0 : 1`.

<details>
<summary>Details & Provenance (`compare.ts:L540-L586`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/compare.ts:540-586` (offsets `24688..26949`, hash `0edc97296363`)

</details>
