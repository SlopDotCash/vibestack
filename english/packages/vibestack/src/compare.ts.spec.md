# compare.ts

*Source: [packages/vibestack/src/compare.ts](../../../../packages/vibestack/src/compare.ts) · TypeScript · rev `c5bbbba5d30d`*

## Types & Contracts

- **`CompareOptions`** *(interface)* — `cwd?: string`, `equiv?: string`, `dafnyEquiv?: string`, `simulate?: boolean`, `prove?: boolean`, `samples?: number`, `steps?: number` · [compare.ts:19–33](../../../../packages/vibestack/src/compare.ts#L19-L33)
- **`CompareResult`** *(interface)* — readonly `ok: boolean`, readonly `equivalent: boolean`, readonly `paired: readonly string[]`, readonly `onlyInA: readonly string[]`, readonly `onlyInB: readonly string[]`, readonly `simulation?: { readonly ok: boolean; readonly detail: string }`, readonly `proof?: { readonly ok: boolean; readonly total: number; readonly unproved: read…`, readonly `summary: string` · [compare.ts:35–49](../../../../packages/vibestack/src/compare.ts#L35-L49)

## Behavior

### `loadSpecSource(specRef, cwd)`

*Takes `specRef` (`string`) and `cwd` (`string`); returns `{ text: string; dir?: string; label: string; }`.*

- Calls `path.resolve(cwd, specRef)` (as `resolved`).
- Returns `{ text: fs.readFileSync(resolved, "utf8"), dir: path.dirname(resolved), label: specRef }` if `fs.existsSync(resolved)` and `fs.statSync(resolved).isFile()`.
- Calls `specRef.indexOf(":")` (as `colon`).
- **If** `colon` exceeds `0` and `!path.isAbsolute(specRef)`:
  - Calls `execFileSync("git", ["show", specRef], { cwd, encoding: "utf8", stdio: ["ignore", "pipe…` (as `text`).
  - Calls `path.dirname(specRef.slice(colon + 1))` (as `relDir`).
  - Calls `path.resolve(cwd, relDir)` (as `localDir`).
  - Returns `{ text, dir: fs.existsSync(localDir) ? localDir : undefined, label: specRef }`.
- Throws `Error` (``spec not found: ${specRef}``).

*Source: [compare.ts:54–67](../../../../packages/vibestack/src/compare.ts#L54-L67)*

### `copyLocalImports(specText, srcDir, destFileDir, seen?, specRootBound?)`

*Takes `specText` (`string`), `srcDir` (`string | undefined`), `destFileDir` (`string`), optional `seen` (`Set<string>`), and optional `specRootBound` (`string`).*

- Returns if `srcDir` is missing or false.
- Calls `path.resolve(specRootBound)` (as `resolvedBound`).
- **For each `m` in `specText.matchAll(/\bimport\s+[\w.*]+(?:\s+as\s+\w+)?\s+fro…`:**
  - Sets `target` to `m[1]`.
  - If `isStd(target)` or `target` starts with `"std/"`, skips to the next iteration.
  - Sets `candidates` to `[target]` when `target` ends with `".md"`, otherwise `[`${target}.md`, `${target}/index.md`]`.
  - Finds the matching item in `candidates` ((rel) => { const candidate = path.resolve(srcDir, rel); ret…) (as `matchedRel`).
  - If `matchedRel` is missing or false, skips to the next iteration.
  - Calls `path.resolve(srcDir, matchedRel)` (as `from`).
  - If `seen` already contains `from`, skips to the next iteration.
  - Calls `path.resolve(destFileDir, matchedRel)` (as `dest`).
  - Calls `path.relative(resolvedBound, dest)` (as `relFromBound`).
  - If `relFromBound` starts with `".."` or `path.isAbsolute(relFromBound)`, skips to the next iteration.
  - Calls `seen.add(from)`.
  - Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
  - Calls `fs.readFileSync(from, "utf8")` (as `importedText`).
  - If `!fs.existsSync(dest)`, calls `fs.writeFileSync(dest, importedText)`.
  - Calls `copyLocalImports(importedText, path.dirname(from), path.dirname(dest), seen, resolvedBo…`.

*Source: [compare.ts:69–98](../../../../packages/vibestack/src/compare.ts#L69-L98)*

### `spellInAlias(model, alias, t)`

*Takes `model` (`Model`), `alias` (`string`), and `t` (`Json`); returns `string`.*

Returns the result of `model.ir.types.qType(t).replace(/^M::/g, `${alias}::`).replace(/\bM::/g, `${alias}::`)`.

*Source: [compare.ts:100–102](../../../../packages/vibestack/src/compare.ts#L100-L102)*

### `dafnyTypeInPrefix(model, prefix, t)`

*Takes `model` (`Model`), `prefix` (`string`), and `t` (`Json`); returns `string`.*

- Sets `{ resolve, typedef, named, setElem, key…` to `model.ir.types`.
- Calls `resolve(t)` (as `r`).
- Returns `PRIMITIVE_DAFNY[r.kind]` if `PRIMITIVE_DAFNY[r.kind]`.
- **If** `t.kind` is "const":
  - Calls `typedef(t.name)` (as `d`).
  - Returns the result of `escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`)`.
- Returns ``seq<${dafnyTypeInPrefix(model, prefix, t.elem)}>`` if `t.kind` is "list".
- Returns ``seq<${dafnyTypeInPrefix(model, prefix, setElem(t))}>`` if `t.kind` is "set".
- Returns ``map<${dafnyTypeInPrefix(model, prefix, keyOf(t))}, ${dafnyTypeInPrefix(model, prefix, t.…` if `t.kind` is "fun".
- Calls `named(t)` (as `d`).
- Throws `Error` (``unsupported type in compare: ${t.kind}``) if `d` is missing or false.
- Returns the result of `escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`)`.

*Source: [compare.ts:104–118](../../../../packages/vibestack/src/compare.ts#L104-L118)*

### `sameExternalType(modelA, tA, modelB, tB)`

*Takes `modelA` (`Model`), `tA` (`Json`), `modelB` (`Model`), and `tB` (`Json`); returns `boolean`.*

Sets `dA` to `modelA.ir.types.typedef(tA.name)` when `tA.kind` is "const", otherwise `modelA.ir.types.named(tA)`, sets `dB` to `modelB.ir.types.typedef(tB.name)` when `tB.kind` is "const", otherwise `modelB.ir.types.named(tB)`, and returns `!!dA && !!dB && dA.module !== modelA.name && dB.module !== modelB.name && dA.module === d…`.

*Source: [compare.ts:120–124](../../../../packages/vibestack/src/compare.ts#L120-L124)*

### `buildEquiv(lang, aExpr, bExpr, modelA, tA0, modelB, tB0, depth?)`

*Takes `lang` (`"quint" | "dafny"`), `aExpr` (`string`), `bExpr` (`string`), `modelA` (`Model`), `tA0` (`Json`), `modelB` (`Model`), `tB0` (`Json`), and optional `depth` (`number`); returns `string`.*

- Sets `andOp` to `" and "` when `lang` is "quint", otherwise `" && "`.
- Sets `orOp` to `" or "` when `lang` is "quint", otherwise `" || "`.
- Sets `{ resolve: resA, fields: fieldsA, tagge…` to `modelA.ir.types`.
- Sets `{ resolve: resB, fields: fieldsB, tagge…` to `modelB.ir.types`.
- Calls `resA(tA0)` (as `tA`).
- Calls `resB(tB0)` (as `tB`).
- Returns ``(${aExpr} == ${bExpr})`` if `sameExternalType(modelA, tA0, modelB, tB0)`.
- Returns ``(${aExpr} == ${bExpr})`` if `tA.kind` is `tB.kind` and `["int", "bool", "str"].includes(tA.kind)`.
- **If** `tA.kind` is "set" and `tB.kind` is "set":
  - Returns ``(${aExpr}.subseteq(${bExpr}) and ${bExpr}.subseteq(${aExpr}))`` if `lang` is "quint".
  - Returns ``((forall x :: x in ${aExpr} ==> x in ${bExpr}) && (forall x :: x in ${bExpr} ==> x in ${…`.
- **If** `tA.kind` is "list" and `tB.kind` is "list":
  - Calls `resA(tA.elem)` (as `eA`).
  - Calls `resB(tB.elem)` (as `eB`).
  - Returns ``(${aExpr} == ${bExpr})`` if `eA.kind` is `eB.kind` and `["int", "bool", "str"].includes(eA.kind)` or `sameExternalType(modelA, tA.elem, modelB, tB.elem)`.
  - Sets `idx` to ``_i${depth}``.
  - Calls `buildEquiv(lang, `${aExpr}[${idx}]`, `${bExpr}[${idx}]`, modelA, tA.elem, modelB, tB.el…` (as `elemEq`).
  - Returns ``(${aExpr}.length() == ${bExpr}.length() and (0).to(${aExpr}.length()).forall(${idx} => $…` if `lang` is "quint".
  - Returns ``(|${aExpr}| == |${bExpr}| && (forall ${idx} :: 0 <= ${idx} < |${aExpr}| ==> ${elemEq}))``.
- **If** `tA.kind` is "fun" and `tB.kind` is "fun":
  - Calls `resA(tA.arg)` (as `kA`).
  - Calls `resB(tB.arg)` (as `kB`).
  - Calls `resA(tA.res)` (as `vA`).
  - Calls `resB(tB.res)` (as `vB`).
  - **If** `kA.kind` is `kB.kind` and `["int", "bool", "str"].includes(kA.kind)`:
    - Returns ``(${aExpr} == ${bExpr})`` if `vA.kind` is `vB.kind` and `["int", "bool", "str"].includes(vA.kind)` or `sameExternalType(modelA, tA.res, modelB, tB.res)`.
    - Sets `keyVar` to ``_k${depth}``.
    - **If** `lang` is "quint":
      - Calls `buildEquiv(lang, `${aExpr}.get(${keyVar})`, `${bExpr}.get(${keyVar})`, modelA, tA.res, …` (as `valEq`).
      - Returns ``(${aExpr}.keys() == ${bExpr}.keys() and ${aExpr}.keys().forall(${keyVar} => ${valEq}))``.
    - Calls `buildEquiv(lang, `${aExpr}[${keyVar}]`, `${bExpr}[${keyVar}]`, modelA, tA.res, modelB, …` (as `valEq`).
    - Returns ``(${aExpr}.Keys == ${bExpr}.Keys && (forall ${keyVar} :: ${keyVar} in ${aExpr} ==> ${valE…`.
- **If** `tA.kind` is "sum" and `tB.kind` is "sum":
  - Calls `fieldsA(tA)` (as `fA`).
  - Sets `fBMap` to `new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]))`.
  - **If** `fA.length` is `fBMap.size` and `fA.every((f) => fBMap.has(f.fieldName))`:
    - **If** `!taggedA(tA)` and `!taggedB(tB)`:
      - Calls `fA.map((f) => f.fieldName as string)` (as `vA`).
      - Returns ``(${vA.map((v) => `(${aExpr} == V1::${v} and ${bExpr} == V2::${v})`).join(orOp)})`` if `lang` is "quint".
      - Returns ``(${vA.map((v) => `(${aExpr}.${escapeDafny(v)}? && ${bExpr}.${escapeDafny(v)}?)`).join(or…`.
    - **If** `lang` is "quint":
      - Calls `fA.map((f) => { const v = f.fieldName as string; const pA = resA(f.fieldType); const pB…` (as `arms`).
      - Returns ``(match ${aExpr} { ${arms.join(" ")} })``.
    - Calls `fA.map((f) => { const v = escapeDafny(f.fieldName as string); const pA = resA(f.fieldTy…` (as `arms`).
    - Returns ``(${arms.join(orOp)})``.
- **If** `tA.kind` is "rec" and `tB.kind` is "rec":
  - Calls `fieldsA(tA)` (as `fA`).
  - Sets `fBMap` to `new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]))`.
  - **If** `fA.length` is `fBMap.size` and `fA.every((f) => fBMap.has(f.fieldName))`:
    - Sets `fld` to `(n: string) => (lang === "dafny" ? escapeDafny(n) : n)`.
    - Calls `fA.map((f) => buildEquiv(lang, `${aExpr}.${fld(f.fieldName)}`, `${bExpr}.${fld(f.fieldN…` (as `parts`).
    - Returns `parts.length === 1 ? parts[0] : `(${parts.join(andOp)})``.
- Throws `Error`.

*Source: [compare.ts:126–230](../../../../packages/vibestack/src/compare.ts#L126-L230)*

### `paramCompatible(modelA, pA, modelB, pB)`

*Takes `modelA` (`Model`), `pA` (`Param`), `modelB` (`Model`), and `pB` (`Param`); returns `boolean`.*

Returns `pA.name === pB.name && modelA.ir.types.shape(pA.type) === modelB.ir.types.shape(pB.type)`.

*Source: [compare.ts:232–234](../../../../packages/vibestack/src/compare.ts#L232-L234)*

### `quintSampleFor(model, alias, p)`

*Takes `model` (`Model`), `alias` (`string`), and `p` (`Param`); returns `string`.*

- Finds the matching item in `model.exports.samples` ((s) => s.name === `${p.name}Values`) (as `sample`).
- Returns ``${alias}::${sample.name}`` if `sample`.
- Calls `model.ir.types.resolve(p.type)` (as `t`).
- Returns ``Set(${model.ir.types.fields(t).map((f) => `${alias}::${f.fieldName}`).join(", ")})`` if `t.kind` is "sum" and `!model.ir.types.tagged(t)`.
- Returns `TRIED_QUINT[t.kind] ?? `Set()``.

*Source: [compare.ts:236–244](../../../../packages/vibestack/src/compare.ts#L236-L244)*

### `compileScratchSpecs(scratch)`

*Takes `scratch` (`string`); asynchronously returns `Promise<{ specs: ReturnType<typeof readSpecs>; models: Map<string, Model>; memory: Memory; }>`.*

- Sets `memory` to `{ root: scratch, fresh: true, used: new Set() }`.
- Calls `readSpecs(scratch)` (as `specs`).
- Sets `staged` to `new Map<string, string>()`.
- Calls `typecheckAll(memory, specs, scratch, staged)` (as `irs`).
- Sets `models` to `new Map<string, Model>()`.
- **For each `s` in `specs`:**
  - Awaits `irs.get(s.name)` (as `ir`).
  - Calls `generated(scratch, s, ir, models, staged)`.
- Returns `{ specs, models, memory }`.

*Source: [compare.ts:246–257](../../../../packages/vibestack/src/compare.ts#L246-L257)*

### `makeArgMapper(lang, modelA, modelB, a, b)`

*Takes `lang` (`"quint" | "dafny"`), `modelA` (`Model`), `modelB` (`Model`), `a` (`Transition`), and `b` (`Transition`); returns `(name: string) => string`.*

- Finds the matching item in `a.params` ((p) => p.name === name) (as `pA`).
- Finds the matching item in `b.params` ((p) => p.name === name) (as `pB`).
- Calls `modelA.ir.types.resolve(pA.type)` (as `tA`).
- Calls `modelB.ir.types.resolve(pB.type)` (as `tB`).
- **If** `tA.kind` is "sum" and `tB.kind` is "sum" and `!modelA.ir.types.tagged(tA)` and `!modelB.ir.types.tagged(tB)` and `!sameExternalType(modelA, pA.type, …`:
  - Calls `modelA.ir.types.fields(tA).map((f) => f.fieldName as string)` (as `vs`).
  - Returns ``match ${name} { ${vs.map((v) => `| V1::${v} => V2::${v}`).join(" ")} }`` if `lang` is "quint".
  - Calls `dafnyTypeInPrefix(modelB, "v2_", pB.type)` (as `tBName`).
  - Returns ``(match ${escapeDafny(name)} { ${vs.map((v) => `case ${escapeDafny(v)} => ${tBName}.${esc…`.
- Returns `lang === "dafny" ? escapeDafny(name) : name`.

*Source: [compare.ts:259–279](../../../../packages/vibestack/src/compare.ts#L259-L279)*

### `outputEquivExpr(lang, modelA, modelB, a, b, call1, call2)`

*Takes `lang` (`"quint" | "dafny"`), `modelA` (`Model`), `modelB` (`Model`), `a` (`Transition`), `b` (`Transition`), `call1` (`string`), and `call2` (`string`); returns `string`.*

If `a.emits` and `b.emits` and `modelA.output` and `modelB.output`, returns the result of `buildEquiv(lang, `${call1}.out`, `${call2}.out`, modelA, modelA.output.out, modelB, mod…`, then returns `a.emits !== b.emits ? "false" : "true"`.

*Source: [compare.ts:281–294](../../../../packages/vibestack/src/compare.ts#L281-L294)*

### `buildProductQuintHarness(modelA, modelB, paired, customEquiv?)`

*Takes `modelA` (`Model`), `modelB` (`Model`), `paired` (`{ a: Transition; b: Transition }[]`), and optional `customEquiv` (`string`); returns `string`.*

- Calls `spellInAlias(modelA, "V1", modelA.stateType!)` (as `sA`).
- Calls `spellInAlias(modelB, "V2", modelB.stateType!)` (as `sB`).
- Sets `equivBody` to `customEquiv ?? buildEquiv("quint", "v1", "v2", modelA, modelA.stateType!, modelB, m…`.
- Sets `depImports` to `[...new Set([...modelA.imports, ...modelB.imports])]`.
- Sets `actions` to `[]`.
- **For each `{ a, b }` in `paired`:**
  - Calls `makeArgMapper("quint", modelA, modelB, a, b)` (as `mapArgB`).
  - Sets `g1` to ``V1::${a.guard}(${["v1", ...a.guardParams].join(", ")})`` when `a.guard`, otherwise `"true"`.
  - Sets `g2` to ``V2::${b.guard}(${["v2", ...b.guardParams.map(mapArgB)].join(", ")})`` when `b.guard`, otherwise `"…`.
  - Sets `call1` to ``V1::${a.name}(${["v1", ...a.params.map((p) => p.name)].join(", ")})``.
  - Sets `call2` to ``V2::${b.name}(${["v2", ...b.params.map((p) => mapArgB(p.name))].join(", ")})``.
  - Sets `next1` to ``${call1}.state`` when `a.emits`, otherwise `call1`.
  - Sets `next2` to ``${call2}.state`` when `b.emits`, otherwise `call2`.
  - Calls `outputEquivExpr("quint", modelA, modelB, a, b, call1, call2)` (as `outEq`).
  - Calls `a.params.map((p) => `nondet ${p.name} = ${quintSampleFor(modelA, "V1", p)}.oneOf() `).j…` (as `picks`).
  - Sets `guardCond` to ``(${g1}) or (${g2}), `` when `a.guard` or `b.guard`, otherwise `""`.
  - Sets `frame` to ``all { ${guardCond}v1' = ${next1}, v2' = ${next2}, ok' = (ok and ((${g1}) == (${g2}…`.
  - Appends `` action ${a.name} = ${picks ? `{ ${picks}${frame} }` : fra…` to `actions`.
- Returns the result of `[ `module product_run {`, ` import v1 as V1 from "./v1"`, ` import v2 as V2 from "./v2"…`.

*Source: [compare.ts:296–339](../../../../packages/vibestack/src/compare.ts#L296-L339)*

### `buildProductDafny(models, modelA, modelB, paired, customDafnyEquiv?)`

*Takes `models` (`ReadonlyMap<string, Model>`), `modelA` (`Model`), `modelB` (`Model`), `paired` (`{ a: Transition; b: Transition }[]`), and optional `customDafnyEquiv` (`string`); returns `{ dfy: string; prelude: Set<string>; }`.*

- Sets `seenDeps` to `new Set<string>()`.
- Sets `sharedDeps` to `[]`.
- Sets `collectDeps` to `(m: Model) => { for (const d of m.imports) { if (seenDeps.has(d)) continue; seenDep…`.
- Calls `collectDeps(modelA)`.
- Calls `collectDeps(modelB)`.
- Sets `prelude` to `new Set<string>()`.
- **For each `h` in `emitDafnyBundle(sharedDeps, modelA).prelude`:**
  - Calls `prelude.add(h)`.
- **For each `h` in `emitDafnyBundle(sharedDeps, modelB).prelude`:**
  - Calls `prelude.add(h)`.
- Sets `chunks` to `[ ...sharedDeps.map((d) => emitDafnyModule(d.ir, { prefix: `${d.name}_`, includeObl…`.
- Calls `dafnyTypeInPrefix(modelA, "v1_", modelA.stateType!)` (as `sA`).
- Calls `dafnyTypeInPrefix(modelB, "v2_", modelB.stateType!)` (as `sB`).
- Sets `equivExpr` to `customDafnyEquiv ?? buildEquiv("dafny", "v1", "v2", modelA, modelA.stateType!, mode…`.
- Sets `lemmas` to `[ `function compare_equivState(v1: ${sA}, v2: ${sB}): bool\n{\n ${equivExpr}\n}`, `…`.
- **For each `{ a, b }` in `paired`:**
  - Sets `paramDecls` to `[`v1: ${sA}`, `v2: ${sB}`, ...a.params.map((p) => `${escapeDafny(p.name)}: ${dafnyT…`.
  - Calls `makeArgMapper("dafny", modelA, modelB, a, b)` (as `mapArgB`).
  - Sets `g1` to `a.guard ? `${escapeDafny(`v1_${a.guard}`)}(${["v1", ...a.guardParams.map(escapeDafn…`.
  - Sets `g2` to `b.guard ? `${escapeDafny(`v2_${b.guard}`)}(${["v2", ...b.guardParams.map(mapArgB)].…`.
  - Sets `call1` to ``${escapeDafny(`v1_${a.name}`)}(${["v1", ...a.params.map((p) => escapeDafny(p.name)…`.
  - Sets `call2` to ``${escapeDafny(`v2_${b.name}`)}(${["v2", ...b.params.map((p) => mapArgB(p.name))].j…`.
  - Sets `next1` to ``${call1}.state`` when `a.emits`, otherwise `call1`.
  - Sets `next2` to ``${call2}.state`` when `b.emits`, otherwise `call2`.
  - Calls `outputEquivExpr("dafny", modelA, modelB, a, b, call1, call2)` (as `outEq`).
  - Sets `guardPremise` to `` ==> (${g1} || ${g2})`` when `a.guard` or `b.guard`, otherwise `""`.
  - Appends `[ `lemma compare_${escapeDafny(a.name)}_ensures(${paramDecl…` to `lemmas`.
- Returns `{ dfy: `${chunks.join("\n\n")}\n\n${lemmas.join("\n\n")}\n`, prelude }`.

*Source: [compare.ts:341–403](../../../../packages/vibestack/src/compare.ts#L341-L403)*

### `resolveEquivPredicate(equiv, cwd)`

*Takes `equiv` (`string | undefined`) and `cwd` (`string`); returns `string | undefined`.*

Returns `undefined` if `equiv` is missing or false, calls `path.resolve(cwd, equiv)` (as `candidate`), if `fs.existsSync(candidate)` and `fs.statSync(candidate).isFile()`, returns the result of `fs.readFileSync(candidate, "utf8").trim()`, and returns the result of `equiv.trim()`.

*Source: [compare.ts:405–412](../../../../packages/vibestack/src/compare.ts#L405-L412)*

### `compareSpecs(specAPath, specBPath, opts?)`

*Takes `specAPath` (`string`), `specBPath` (`string`), and optional `opts` (`CompareOptions`); asynchronously returns `Promise<CompareResult>`.*

- Sets `cwd` to `opts.cwd ?? process.cwd()`.
- Sets `runSim` to `opts.simulate ?? true`.
- Sets `runProve` to `opts.prove ?? true`.
- Sets `samples` to `opts.samples ?? 2000`.
- Sets `steps` to `opts.steps ?? 20`.
- Calls `loadSpecSource(specAPath, cwd)` (as `srcA`).
- Calls `loadSpecSource(specBPath, cwd)` (as `srcB`).
- Calls `resolveEquivPredicate(opts.equiv, cwd)` (as `customEquiv`).
- Sets `customDafnyEquiv` to `resolveEquivPredicate(opts.dafnyEquiv, cwd) ?? customEquiv`.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-compare-"))` (as `scratch`).
- **Runs with guaranteed cleanup:**
  - Calls `path.join(scratch, "spec")` (as `specDir`).
  - Calls `fs.mkdirSync(specDir, { recursive: true })`.
  - Calls `copyLocalImports(srcA.text, srcA.dir, specDir)`.
  - Calls `copyLocalImports(srcB.text, srcB.dir, specDir)`.
  - Calls `fs.writeFileSync(path.join(specDir, "v1.md"), srcA.text)`.
  - Calls `fs.writeFileSync(path.join(specDir, "v2.md"), srcB.text)`.
  - Awaits `compileScratchSpecs(scratch)` (as `{ specs, models, memory }`).
  - Calls `models.get("v1")` (as `modelA`).
  - Calls `models.get("v2")` (as `modelB`).
  - Throws `Error` if `modelA.stateType` is missing or false or `modelB.stateType` is missing or false.
  - Sets `bByName` to `new Map(modelB.transitions.map((t) => [t.name, t]))`.
  - Sets `paired` to `[]`.
  - Sets `onlyInA` to `[]`.
  - **For each `tA` in `modelA.transitions`:**
    - Calls `bByName.get(tA.name)` (as `tB`).
    - **If** `tB` and `tA.params.length` is `tB.params.length` and `tA.params.every((p, i) => paramCompatible(modelA, p, modelB, tB.params[i]))`:
      - Appends `{ a: tA, b: tB }` to `paired`.
    - **Otherwise:**
      - Appends `tA.name` to `onlyInA`.
  - Sets `pairedNames` to `new Set(paired.map((p) => p.a.name))`.
  - Calls `modelB.transitions.map((t) => t.name).filter((n) => !pairedNames.has(n))` (as `onlyInB`).
  - Returns `{ ok: false, equivalent: false, paired: [], onlyInA, onlyInB, summary: `no compatible tra…` if `paired.length` is missing or false.
  - Sets `simulation` to `undefined`.
  - **If** `runSim`:
    - Calls `buildProductQuintHarness(modelA, modelB, paired, customEquiv)` (as `harnessText`).
    - Sets `files` to `{ ...modules(specs.find((s) => s.name === "v1")!, specs), ...modules(specs.find((s)…`.
    - Sets `fakeModel` to `{ ...modelA, name: "product", stateType: undefined, evals: [], opaques: [], output:…`.
    - Awaits `simulate({ memory, model: fakeModel, files, main: "product.run.qnt" }, "inv", 1, sample…` (as `sim`).
    - **If** `sim.broken` is missing or false:
      - Updates `simulation = { ok: true, detail: `no divergence in ${samples} traces` }`.
    - **Otherwise:**
      - Updates `simulation = { ok: false, detail: `lockstep divergence found in simulati…`.
  - Sets `proof` to `undefined`.
  - **If** `runProve`:
    - Calls `buildProductDafny(models, modelA, modelB, paired, customDafnyEquiv)` (as `{ dfy, prelude }`).
    - Sets `unit` to `{ unit: "product.ts", backend: "direct-dafny", dfy, importedDfy: "", prelude, text:…`.
    - Calls `fs.readFileSync(LIB_FILE, "utf8")` (as `lib`).
    - Awaits `prove(memory, unit, { lib, axioms: [] })` (as `proved`).
    - **If** `proved` is an object and `"errors" in proved`:
      - Sets `proofOk` to `proved.errors.length === 0 && proved.unproved.length === 0`.
      - Updates `proof = { ok: proofOk, total: proved.total, unproved: proved.unprov…`.
    - **Otherwise:**
      - Updates `proof = { ok: false, total: 0, unproved: [], errors: ["proof was ab…`.
  - Sets `structurallyEqual` to `onlyInA.length === 0 && onlyInB.length === 0`.
  - Sets `simOk` to `simulation.ok` when `simulation`, otherwise `true`.
  - Sets `proofOk` to `proof.ok` when `proof`, otherwise `true`.
  - Sets `equivalent` to `structurallyEqual && simOk && proofOk`.
  - Sets `summaryParts` to `[ equivalent ? "equivalent" : "diverged", `${paired.length} paired transition${pair…`.
  - Returns `{ ok: equivalent, equivalent, paired: paired.map((p) => p.a.name), onlyInA, onlyInB, simu…`.
  **Always afterwards:** calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [compare.ts:414–538](../../../../packages/vibestack/src/compare.ts#L414-L538)*

### `runCompareCommand(args, cwd?)`

*Takes `args` (`string[]`) and optional `cwd`; asynchronously returns `Promise<number>`.*

- Calls `args.includes("--json")` (as `json`).
- Calls `args.includes("--no-prove")` (as `noProve`).
- Calls `args.includes("--no-sim")` (as `noSim`).
- Sets `equiv` to `undefined`.
- Sets `dafnyEquiv` to `undefined`.
- Sets `samples` to `undefined`.
- Sets `steps` to `undefined`.
- Sets `positional` to `[]`.
- **For let i = 0; i < args.length; i++:**
  - Sets `arg` to `args[i]`.
  - If `arg` is "--json" or `arg` is "--no-prove" or `arg` is "--no-sim", skips to the next iteration.
  - **If** `arg` is "--equiv" and `i + 1` is below `args.length`:
    - Updates `equiv = args[++i]`.
    - Skips to the next iteration.
  - **If** `arg` starts with `"--equiv="`:
    - Updates `equiv = arg.slice("--equiv=".length)`.
    - Skips to the next iteration.
  - **If** `arg` is "--dafny-equiv" and `i + 1` is below `args.length`:
    - Updates `dafnyEquiv = args[++i]`.
    - Skips to the next iteration.
  - **If** `arg` starts with `"--dafny-equiv="`:
    - Updates `dafnyEquiv = arg.slice("--dafny-equiv=".length)`.
    - Skips to the next iteration.
  - **If** `arg` is "--samples" and `i + 1` is below `args.length`:
    - Updates `samples = Number(args[++i])`.
    - Skips to the next iteration.
  - **If** `arg` starts with `"--samples="`:
    - Updates `samples = Number(arg.slice("--samples=".length))`.
    - Skips to the next iteration.
  - **If** `arg` is "--steps" and `i + 1` is below `args.length`:
    - Updates `steps = Number(args[++i])`.
    - Skips to the next iteration.
  - **If** `arg` starts with `"--steps="`:
    - Updates `steps = Number(arg.slice("--steps=".length))`.
    - Skips to the next iteration.
  - Throws `Error` (``unknown option for compare: ${arg}``) if `arg` starts with `"-"`.
  - Appends `arg` to `positional`.
- Throws `Error` if `positional.length` is not `2`.
- Awaits `compareSpecs(positional[0], positional[1], { cwd, equiv, dafnyEquiv, samples, steps, si…` (as `res`).
- **If** `json`:
  - Calls `console.log(JSON.stringify(res, null, 2))`.
- **Otherwise:**
  - Calls `console.log(`${res.equivalent ? "✓" : "✗"} compare: ${res.summary}`)`.
  - If `res.simulation` and `res.simulation.ok` is missing or false, calls `console.log(res.simulation.detail)`.
  - **If** `res.proof` and `res.proof.ok` is missing or false:
    - **For each `e` in `res.proof.errors`:**
      - Calls `console.log(` error: ${e}`)`.
    - **For each `u` in `res.proof.unproved`:**
      - Calls `console.log(` unproved: ${u}`)`.
- Returns `res.equivalent ? 0 : 1`.

*Source: [compare.ts:540–586](../../../../packages/vibestack/src/compare.ts#L540-L586)*
