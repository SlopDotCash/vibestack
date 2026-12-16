# Module Specification: `kotlin.ts`

- **Source:** `packages/vibestack/src/targets/kotlin.ts` (TypeScript, rev `ef1109f90c0b`)
- **Coverage:** 31 explained · 0 partial · 0 opaque (31 declarations)

## Behaviors

### `ktIdent` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `clean`: Calls `name.replace(/[^A-Za-z0-9_]/g, "_")`.
2. Sets `safe` to `/^[0-9]/.test(clean) ? `_${clean}` : clean || "_item"`.
3. Returns `KOTLIN_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

<details>
<summary>Details & Provenance (`kotlin.ts:L57-L61`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/kotlin.ts:57-61` (offsets `1534..1758`, hash `3d0e7a1e430f`)

</details>

### `ktTypeStr` (function)

- **Inputs:** `t: NativeType`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Matches** `t.kind`:
   **When** `"bool"`:
      1. Returns `"Boolean"`.
   **When** `"int64"`:
      1. Returns `"Long"`.
   **When** `"string"`:
      1. Returns `"String"`.
   **When** `"list"`:
      1. Returns ``List<${ktTypeStr(t.elem)}>``.
   **When** `"set"`:
      1. Returns ``Set<${ktTypeStr(t.elem)}>``.
   **When** `"map"`:
      1. Returns ``Map<${ktTypeStr(t.key)}, ${ktTypeStr(t.value)}>``.
   **When** `"named"`:
      1. Returns `t.name`.

<details>
<summary>Details & Provenance (`kotlin.ts:L63-L73`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/kotlin.ts:63-73` (offsets `1760..2146`, hash `ac6668225152`)

</details>

### `kotlinExprDialect` (function)

- **Contract (declared/inferred):** Returns `NativeExprDialect`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `boolLit(v)`:
      1. Returns `v ? "true" : "false"`.
   **Method** `intLit(v)`:
      1. Returns ``${v}L``.
   **Method** `strLit(v)`:
      1. Returns result of: Calls `JSON.stringify(v)`.
   **Method** `enumRef(enumName, variant)`:
      1. Returns ``${enumName}.${toNativePascal(variant)}``.
   **Method** `taggedCtor(unionName, variant, fields)`:
      1. Stores as `v`: Calls `toNativePascal(variant)`.
      2. Returns `fields.length ? `${unionName}.${v}(${fields.map((f) => `${ktIdent(f.name)} = ${f.expr}`).…`.
   **Method** `recordCtor(recordName, fields)`:
      1. Returns ``${recordName}(${fields.map((f) => `${ktIdent(f.name)} = ${f.expr}`).join(", ")})``.
   **Method** `recordUpdate(baseExpr, updates)`:
      1. Returns ``(${baseExpr}).copy(${updates.map((u) => `${ktIdent(u.name)} = ${u.expr}`).join(", ")})``.
   **Method** `fieldAccess(baseExpr, fieldName)`:
      1. Returns ``(${baseExpr}).${ktIdent(fieldName)}``.
   **Method** `listLit(elems)`:
      1. Returns `elems.length ? `listOf(${elems.join(", ")})` : "emptyList()"`.
   **Method** `setLit(elems)`:
      1. Returns `elems.length ? `setOf(${elems.join(", ")})` : "emptySet()"`.
   **Method** `mapLit(entries)`:
      1. Returns `entries.length ? `mapOf(${entries.map(([k, v]) => `(${k}) to (${v})`).join(", ")})` : "em…`.
   **Method** `letExpr(name, valExpr, bodyExpr)`:
      1. Returns ``run { val ${ktIdent(name)} = ${valExpr}; ${bodyExpr} }``.
   **Method** `iteExpr(c, t, f)`:
      1. Returns ``(if (${c}) (${t}) else (${f}))``.
   **Method** `notExpr(a)`:
      1. Returns ``(!(${a}))``.
   **Method** `listAppend(l, item)`:
      1. Returns ``((${l}) + listOf(${item}))``.
   **Method** `listConcat(a, b)`:
      1. Returns ``((${a}) + (${b}))``.
   **Method** `listLength(l)`:
      1. Returns ``(${l}).size.toLong()``.
   **Method** `setSize(s)`:
      1. Returns ``(${s}).size.toLong()``.
   **Method** `contains(coll, item, isMapKeys)`:
      1. Returns `isMapKeys ? `(${coll}).containsKey(${item})` : `(${coll}).contains(${item})``.
   **Method** `mapPut(map, k, v)`:
      1. Returns ``((${map}) + ((${k}) to (${v})))``.
   **Method** `mapGet(map, k)`:
      1. Returns ``(${map}).getValue(${k})``.
   **Method** `mapKeys(map)`:
      1. Returns ``(${map}).keys``.
   **Method** `setUnion(a, b)`:
      1. Returns ``((${a}) union (${b}))``.
   **Method** `setIntersect(a, b)`:
      1. Returns ``((${a}) intersect (${b}))``.
   **Method** `setExclude(a, b)`:
      1. Returns ``((${a}) - (${b}))``.
   **Method** `callHelper(name, args)`:
      1. Returns ``${ktIdent(name)}(${args.join(", ")})``.

<details>
<summary>Details & Provenance (`kotlin.ts:L75-L112`, status: explained)</summary>

- Raw return type: `NativeExprDialect`
- Source span: `packages/vibestack/src/targets/kotlin.ts:75-112` (offsets `2148..4212`, hash `60d86ab5d214`)

</details>

### `ktEncodeExpr` (function)

- **Inputs:** `t: NativeType`, `expr: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Matches** `t.kind`:
   **When** `"bool"`:
      1. Returns ``(${expr}).toString()``.
   **When** `"int64"`:
      1. Returns ``(${expr}).toString()``.
   **When** `"string"`:
      1. Returns ``_jsonStr(${expr})``.
   **When** `"list"`:
   **When** `"set"`:
      1. Returns ``(${expr}).joinToString(",", "[", "]") { _it -> ${ktEncodeExpr(t.elem, "_it")} }``.
   **When** `"map"`:
      1. Returns ``(${expr}).entries.joinToString(",", "{", "}") { (_k, _v) -> "\${_jsonStr(_k.toString())}…`.
   **When** `"named"`:
      1. **If** `t.target === "enum"`:
         1. Returns ``_jsonStr((${expr}).wireName)``.
      2. Returns ``_encode_${t.name}(${expr})``.

<details>
<summary>Details & Provenance (`kotlin.ts:L114-L128`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/kotlin.ts:114-128` (offsets `4214..4863`, hash `0afe28ed0135`)

</details>

### `ktDecodeExpr` (function)

- **Inputs:** `t: NativeType`, `expr: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Matches** `t.kind`:
   **When** `"bool"`:
      1. Returns ``(${expr} as? Boolean ?: return null)``.
   **When** `"int64"`:
      1. Stores as `bounds`: Calls `nativeIntBounds(t.numericKind)`.
      2. **If** `bounds`:
         1. Sets `minLit` to `bounds[0] === -(1n << 63n) ? "Long.MIN_VALUE" : `${bounds[0]}L``.
         2. Sets `maxLit` to `bounds[1] === (1n << 63n) - 1n ? "Long.MAX_VALUE" : `${bounds[1]}L``.
         3. Returns ``(_asLong(${expr})?.takeIf { it in ${minLit}..${maxLit} } ?: return null)``.
      3. Returns ``(_asLong(${expr}) ?: return null)``.
   **When** `"string"`:
      1. Returns ``(${expr} as? String ?: return null)``.
   **When** `"list"`:
      1. Returns ``((${expr} as? List<*>)?.map { _it -> ${ktDecodeExpr(t.elem, "_it")} } ?: return null)``.
   **When** `"set"`:
      1. Returns ``((${expr} as? List<*>)?.map { _it -> ${ktDecodeExpr(t.elem, "_it")} }?.toSet() ?: return…`.
   **When** `"map"`:
      1. Returns ``((${expr} as? Map<*, *>)?.entries?.associate { (_k, _v) -> (${ktDecodeExpr(t.key, "_k")}…`.
   **When** `"named"`:
      1. **If** `t.target === "enum"`:
         1. Returns ``((${expr} as? String)?.let { _s -> ${t.name}.entries.firstOrNull { it.wireName == _s || …`.
      2. Returns ``(_decode_${t.name}(${expr}) ?: return null)``.

<details>
<summary>Details & Provenance (`kotlin.ts:L130-L153`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/kotlin.ts:130-153` (offsets `4865..6171`, hash `c26990530969`)

</details>

### `emitKtRecordJsonHelpers` (function)

- **Inputs:** `r: NativeRecordDef`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `encFields`: Calls `r.fields.map((f) => `${JSON.stringify(f.name)} to ${ktEncodeExpr(f.type, `v.${ktIdent(f…`.
2. Stores as `decFields`: Calls `r.fields.map((f) => ` ${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify…`.
3. Returns `[ ` private fun _encode_${r.name}(v: ${r.name}): String = listOf(${encFields.join(", ")})…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L157-L170`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/kotlin.ts:157-170` (offsets `6264..6937`, hash `b6b89e971af5`)

</details>

### `emitKtStdlibJsonCodec` (function)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ " private fun _jsonStr(s: String): String {", ' val sb = StringBuilder("\\"")', " for (…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L172-L306`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/kotlin.ts:172-306` (offsets `6939..13275`, hash `8ac7911b0faa`)

</details>

### `emitKtEventEncDec` (function)

- **Inputs:** `spec: NativeModuleSpec`, `eventTy: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `lines` to `[ ` fun encodeEvent(event: ${eventTy}): String = when (event) {`, ]`.
2. **Loops (for-of)** over `const t of spec.transitions`:
   1. Sets `vName` to `t.pascalName`.
   2. **If** `t.params.length`:
      1. Sets `pairs` to `[ `"type" to _jsonStr(${JSON.stringify(t.name)})`, ...t.params.map((p) => `${JSON.s…`.
      2. Calls `lines.push(` is ${eventTy}.${vName} -> listOf(${pairs.join(", ")}).${KT_JOIN_PAIR}`)`.
      **Otherwise:**
         1. Calls `lines.push(` ${eventTy}.${vName} -> "{\\"type\\":\${_jsonStr(${JSON.stringify(t.name)})…`.
3. **If** `!spec.transitions.length`:
   1. Calls `lines.push(` ${eventTy}.Noop -> "{\\"type\\":\\"noop\\"}"`)`.
4. Calls `lines.push( " }", "", ` internal fun _decodeEventRaw(raw: Any?): ${eventTy}? {`, " val …`.
5. **Loops (for-of)** over `const t of spec.transitions`:
   1. Sets `vName` to `t.pascalName`.
   2. **If** `t.params.length`:
      1. Stores as `args`: Calls `t.params.map((p: NativeField) => `${ktIdent(p.name)} = ${ktDecodeExpr(p.type, `obj[${JS…`.
      2. Calls `lines.push(` ${JSON.stringify(t.name)} -> ${eventTy}.${vName}(${args})`)`.
      **Otherwise:**
         1. Calls `lines.push(` ${JSON.stringify(t.name)} -> ${eventTy}.${vName}`)`.
6. Calls `lines.push( " else -> null", " }", " }", "", ` fun parseEvent(json: String): ${eventTy}…`.
7. Returns `lines`.

<details>
<summary>Details & Provenance (`kotlin.ts:L308-L353`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/kotlin.ts:308-353` (offsets `13277..15028`, hash `7ad24dd82e3e`)

</details>

### `emitKotlinModule` (exported function)

- **Inputs:** `ir: ModuleIR`
- **Contract (declared/inferred):** Returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`

**Execution sequence:**
1. Stores as `spec`: Calls `extractNativeModuleSpec(ir)`.
2. Stores as `dialect`: Calls `kotlinExprDialect()`.
3. Stores as `{ stateTy, eventTy, errorTy, specTy, br…`: Calls `deriveNativeNames(spec, ktTypeStr, "Long")`.
4. Sets `senderDecl` to `spec.senderType ? `, by: ${ktTypeStr(spec.senderType)}` : ""`.
5. Sets `senderCall` to `spec.senderType ? ", by" : ""`.
6. Sets `lines` to `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", "i…`.
7. **Loops (for-of)** over `const e of spec.enums`:
   1. Calls `lines.push( "@Serializable", `enum class ${e.name}(val wireName: String) {`, ` ${e.vari…`.
8. **Loops (for-of)** over `const u of spec.taggedUnions`:
   1. Calls `lines.push("@Serializable", `sealed interface ${u.name} {`)`.
   2. **Loops (for-of)** over `const v of u.variants`:
      1. Stores as `vn`: Calls `toNativePascal(v.name)`.
      2. **If** `v.fields.length`:
         1. Calls `lines.push(` @Serializable data class ${vn}(${v.fields.map((f) => `val ${ktIdent(f.name…`.
         **Otherwise:**
            1. Calls `lines.push(` @Serializable data object ${vn} : ${u.name}`)`.
   3. Calls `lines.push("}", "")`.
9. **Loops (for-of)** over `const r of spec.records`:
   1. Calls `lines.push( "@Serializable", `data class ${r.name}(${r.fields.map((f) => `val ${ktIdent…`.
10. Calls `lines.push("@Serializable", `sealed interface ${eventTy} {`)`.
11. **If** `!spec.transitions.length`:
   1. Calls `lines.push(` @Serializable data object Noop : ${eventTy}`)`.
   **Otherwise:**
      1. **Loops (for-of)** over `const t of spec.transitions`:
         1. **If** `t.params.length`:
            1. Calls `lines.push(` @Serializable data class ${t.pascalName}(${t.params.map((p) => `val ${ktId…`.
            **Otherwise:**
               1. Calls `lines.push(` @Serializable data object ${t.pascalName} : ${eventTy}`)`.
12. Calls `lines.push("}", "")`.
13. Calls `lines.push(`object ${specTy} {`)`.
14. Calls `lines.push(...emitKtStdlibJsonCodec())`.
15. **Loops (for-of)** over `const u of spec.taggedUnions`:
   1. Calls `lines.push(` private fun _encode_${u.name}(v: ${u.name}): String = when (v) {`)`.
   2. **Loops (for-of)** over `const v of u.variants`:
      1. Stores as `vn`: Calls `toNativePascal(v.name)`.
      2. **If** `v.fields.length`:
         1. Sets `pairs` to `[ `"tag" to _jsonStr(${JSON.stringify(v.name)})`, ...v.fields.map((f) => `${JSON.st…`.
         2. Calls `lines.push(` is ${u.name}.${vn} -> listOf(${pairs.join(", ")}).${KT_JOIN_PAIR}`)`.
         **Otherwise:**
            1. Calls `lines.push(` ${u.name}.${vn} -> "{\\"tag\\":\${_jsonStr(${JSON.stringify(v.name)})}}"`)`.
   3. Calls `lines.push( " }", ` private fun _decode_${u.name}(raw: Any?): ${u.name}? {`, " val obj …`.
   4. **Loops (for-of)** over `const v of u.variants`:
      1. Stores as `vn`: Calls `toNativePascal(v.name)`.
      2. **If** `v.fields.length`:
         1. Stores as `args`: Calls `v.fields.map((f) => `${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify(…`.
         2. Calls `lines.push(` ${JSON.stringify(v.name)} -> ${u.name}.${vn}(${args})`)`.
         **Otherwise:**
            1. Calls `lines.push(` ${JSON.stringify(v.name)} -> ${u.name}.${vn}`)`.
   5. Calls `lines.push(" else -> null", " }", " }", "")`.
16. **Loops (for-of)** over `const r of spec.records`:
   1. Calls `lines.push(...emitKtRecordJsonHelpers(r))`.
17. **Loops (for-of)** over `const h of spec.helpers`:
   1. Sets `locals` to `new Map(h.params.map((p) => [p.name, ktIdent(p.name)]))`.
   2. Stores as `paramsStr`: Calls `h.params.map((p) => `${ktIdent(p.name)}: ${ktTypeStr(p.type)}`).join(", ")`.
   3. Calls `lines.push(` fun ${ktIdent(h.name)}(${paramsStr}): ${ktTypeStr(h.result)} = ${translate…`.
18. **If** `spec.initialExpr`:
   1. Calls `lines.push(` fun initial(): ${stateTy} = ${translateNativeExpr(spec.initialExpr, spec, …`.
19. Stores as `invChecks`: Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)`.
20. Calls `lines.push(` fun inv(state: ${stateTy}): Boolean = ${invChecks.length ? invChecks.join(…`.
21. Stores as `stepInvChecks`: Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)`.
22. Calls `lines.push(` fun stepInv(prev: ${stateTy}, next: ${stateTy}): Boolean = ${stepInvChecks…`.
23. Calls `lines.push(` fun enabled(state: ${stateTy}, event: ${eventTy}${senderDecl}): Boolean = …`.
24. **Loops (for-of)** over `const t of spec.transitions`:
   1. Sets `pattern` to `t.params.length ? `is ${eventTy}.${t.pascalName}` : `${eventTy}.${t.pascalName}``.
   2. **If** `t.guardExpr`:
      1. Sets `locals` to `new Map<string, string>()`.
      2. Mutates state: Stores `t.guardParams[0] ?? t.stateParam` → `"state"` in `locals`.
      3. **Loops (for-of)** over `const p of t.params`:
         1. Mutates state: Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals`.
      4. **If** `t.hasSender`:
         1. Mutates state: Stores `SENDER` → `"by"` in `locals`.
      5. Calls `lines.push(` ${pattern} -> ${translateNativeExpr(t.guardExpr, spec, dialect, locals)}`)`.
      **Otherwise:**
         1. Calls `lines.push(` ${pattern} -> true`)`.
25. **If** `!spec.transitions.length`:
   1. Calls `lines.push(` ${eventTy}.Noop -> false`)`.
26. Calls `lines.push(" }", "")`.
27. Calls `lines.push( ` fun step(state: ${stateTy}, event: ${eventTy}${senderDecl}): ${stepRetTy}…`.
28. **Loops (for-of)** over `const t of spec.transitions`:
   1. Sets `pattern` to `t.params.length ? `is ${eventTy}.${t.pascalName}` : `${eventTy}.${t.pascalName}``.
   2. **If** `t.bodyExpr`:
      1. Sets `locals` to `new Map<string, string>([[t.stateParam, "state"]])`.
      2. **Loops (for-of)** over `const p of t.params`:
         1. Mutates state: Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals`.
      3. **If** `t.hasSender`:
         1. Mutates state: Stores `SENDER` → `"by"` in `locals`.
      4. Calls `lines.push(` ${pattern} -> ${translateNativeExpr(t.bodyExpr, spec, dialect, locals)}`)`.
      **Otherwise:**
         1. Calls `lines.push(` ${pattern} -> ${spec.hasOutput && spec.stepOutTypeName ? `${spec.stepOutTy…`.
29. **If** `!spec.transitions.length`:
   1. Calls `lines.push(` ${eventTy}.Noop -> ${spec.hasOutput && spec.stepOutTypeName ? `${spec.step…`.
30. Calls `lines.push(" }", " }", "")`.
31. Sets `stateTypeNode` to `spec.stateType ?? { kind: "named", name: stateTy, target: "record" }`.
32. Calls `lines.push( ` fun encodeState(state: ${stateTy}): String = ${ktEncodeExpr(stateTypeNode…`.
33. Sets `testLines` to `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", `c…`.
34. Sets `bridgePath` to ``${spec.pascalName}Bridge.kt``.
35. Sets `testPath` to ``test/${spec.pascalName}Test.kt``.
36. Stores as `bridgeContent`: Calls `lines.join("\n")`.
37. Stores as `testContent`: Calls `testLines.join("\n")`.
38. Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L355-L597`, status: explained)</summary>

- Raw return type: `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`
- Source span: `packages/vibestack/src/targets/kotlin.ts:355-597` (offsets `15030..24972`, hash `4663b3048ba0`)

</details>

### `emitKotlinOwner` (exported function)

- **Inputs:** `ctx: EmitContext`
- **Contract (declared/inferred):** Returns `EmitResult`

**Execution sequence:**
1. Returns `{ files: selectEmittableNativeModels(ctx).flatMap(({ model }) => emitKotlinModule(model.i…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L599-L601`, status: explained)</summary>

- Raw return type: `EmitResult`
- Source span: `packages/vibestack/src/targets/kotlin.ts:599-601` (offsets `24974..25150`, hash `3931d8b68d8e`)

</details>

### `isKotlinFile` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith(".kt") || name.endsWith(".kts") || name === "build.gradle" || name === "set…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L609-L614`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/kotlin.ts:609-614` (offsets `25537..25728`, hash `643983113614`)

</details>

### `collectKotlinFiles` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `collectOwnerFiles(dir, KOTLIN_SKIP_DIRS, isKotlinFile)`.

<details>
<summary>Details & Provenance (`kotlin.ts:L616-L618`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/kotlin.ts:616-618` (offsets `25730..25849`, hash `6d219fd788fe`)

</details>

### `findGradleExecutable` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `wrapper`: Calls `path.join(ownerDir, process.platform === "win32" ? "gradlew.bat" : "gradlew")`.
2. **If** `fs.existsSync(wrapper)`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(wrapper, fs.constants.X_OK)`.
      2. Returns `wrapper`.
      **On failure** (`any exception`): handles via `undefined`.
3. Returns result of: Calls `findBinaryIn("gradle")`.

<details>
<summary>Details & Provenance (`kotlin.ts:L620-L631`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/kotlin.ts:620-631` (offsets `25851..26228`, hash `b19fd43d21b8`)

</details>

### `kotlinFastStamps` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFastStamps( root, collectKotlinFiles(ownerDir), clock, [ { name: "gradle", …`.

<details>
<summary>Details & Provenance (`kotlin.ts:L633-L644`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/kotlin.ts:633-644` (offsets `26230..26632`, hash `9c7c55b5aa62`)

</details>

### `kotlinInputFingerprint` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFingerprint(ownerDir, collectKotlinFiles(ownerDir), "kotlin-v1", kind, mode)`.

<details>
<summary>Details & Provenance (`kotlin.ts:L646-L648`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/kotlin.ts:646-648` (offsets `26634..26861`, hash `9ec30bf13e7a`)

</details>

### `fingerprintKotlin` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `cwd` to `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
2. Stores as `gradleExe`: Calls `findGradleExecutable(ownerDir)`.
3. Stores as `[gradleVer, kotlincVer, javaVer]`: **Runs concurrently**: `probeToolVersion(gradleExe, ["--version"], cwd)`, `probeToolVersion(findBinaryIn("kotlinc"), ["-version"], cwd)`, `probeToolVersion(findBinaryIn("java"), ["-version"], cwd)`
4. Sets `extra` to `{}`.
5. **If** `kotlincVer`:
   1. Mutates state: extra.kotlinc = kotlincVer.
6. **If** `javaVer`:
   1. Mutates state: extra.java = javaVer.
7. **Loops (for-of)** over `const m of [...KOTLIN_MANIFESTS, ...KOTLIN_LOCKFILES]`:
   1. Stores as `full`: Calls `path.join(ownerDir, m)`.
   2. **If** `fs.existsSync(full)`:
      1. Mutates state: extra[m] = fileDigestIfExists(full).
8. Returns `{ id: "kotlin", version: kotlincVer ?? gradleVer ?? "unknown", extra }`.

<details>
<summary>Details & Provenance (`kotlin.ts:L650-L666`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/targets/kotlin.ts:650-666` (offsets `26863..27697`, hash `66aac6b580b9`)

</details>

### `ensureKotlinSerializableStub` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `stubFile`: Calls `path.join(cacheDirectory(root), "kotlin-stubs", "Serializable.kt")`.
2. Sets `content` to `"package kotlinx.serialization\n@Target(AnnotationTarget.CLASS)\nannotation class S…`.
3. **If** `!fs.existsSync(stubFile)`:
   1. Calls `writeWhole(stubFile, content)`.
4. Returns `stubFile`.

<details>
<summary>Details & Provenance (`kotlin.ts:L668-L673`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/kotlin.ts:668-673` (offsets `27699..28048`, hash `598ee3e63b34`)

</details>

### `isKotlinTestPath` (function)

- **Inputs:** `relPosixPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/(?:^|\/)(?:test|androidTest)\/.*\.kt$/.test(relPosixPath) || /Test\.kt$/.test(relPosixPa…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L675-L677`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/kotlin.ts:675-677` (offsets `28050..28213`, hash `959ad05bab0f`)

</details>

### `cleanStaleGradleJunitXml` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `dirsToCheck` to `[path.join(ownerDir, "build", "test-results", "test")]`.
2. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const item of fs.readdirSync(ownerDir, { withFileTypes: true })`:
      1. **If** `!item.isDirectory() || item.name.startsWith(".") || item.name === "build"`:
         1. **[Opaque expression]** `continue;` (`kotlin.ts:L683`).
      2. Calls `dirsToCheck.push(path.join(ownerDir, item.name, "build", "test-results", "test"))`.
   **On failure** (`any exception`): handles via `undefined`.
3. **Loops (for-of)** over `const dir of dirsToCheck`:
   1. **If** `!fs.existsSync(dir)`:
      1. **[Opaque expression]** `continue;` (`kotlin.ts:L688`).
   2. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const item of fs.readdirSync(dir, { withFileTypes: true })`:
         1. **If** `item.isFile() && /^TEST-.*\.xml$/.test(item.name)`:
            1. Calls `fs.rmSync(path.join(dir, item.name), { force: true })`.
      **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`kotlin.ts:L679-L697`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/kotlin.ts:679-697` (offsets `28215..28993`, hash `e595567f2222`)

</details>

### `typecheckKotlinOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `hasGradleManifest`: Calls `KOTLIN_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))`.
2. Stores as `genDir`: Calls `path.join(req.ownerDir, "gen")`.
3. Sets `bridgeFiles` to `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.kt"…`.
4. Stores as `allKotlinFiles`: Calls `collectKotlinFiles(req.ownerDir)`.
5. Stores as `userKtFiles`: Calls `collectUserNativeFiles(req.ownerDir, allKotlinFiles, ".kt", isKotlinTestPath)`.
6. **If** `!hasGradleManifest && !bridgeFiles.length && !userKtFiles.length`:
   1. Returns `undefined`.
7. Stores as `policyFailure`: Awaits `policyLintStageFailure(req.ownerDir, "kotlin")`.
8. **If** `policyFailure`:
   1. Returns `policyFailure`.
9. Sets `gradleExe` to `hasGradleManifest ? findGradleExecutable(req.ownerDir) : undefined`.
10. Stores as `kotlincExe`: Calls `findBinaryIn("kotlinc")`.
11. **If** `!gradleExe && !kotlincExe`:
   1. Returns result of: Calls `nativeMissingToolOutcome("Kotlin", "Install Gradle/kotlinc or add an executable ./gradl…`.
12. Stores as `fp`: Awaits `fingerprintKotlin(req.ownerDir)`.
13. Stores as `inputs`: Calls `kotlinInputFingerprint(req.ownerDir, "types", "normal")`.
14. Sets `kept` to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "kotlin-types-v2",…`.
15. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: "Kotlin targets pass policy lint and typecheck (cached)", detail: ""…`.
16. **If** `gradleExe`:
   1. Stores as `res`: Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["compileKotlin"], cwd: req.ownerDir, okSu…`.
   2. **If** `!res.ok`:
      1. Returns `res`.
   **Otherwise:**
      1. **If** `kotlincExe && (bridgeFiles.length || userKtFiles.length)`:
         1. Stores as `stubFile`: Calls `ensureKotlinSerializableStub(req.root)`.
         2. Stores as `outJar`: Calls `path.join(cacheDirectory(req.root), `kotlin-types-${digest(req.ownerDir).slice(0, 8)}.j…`.
         3. Calls `fs.mkdirSync(path.dirname(outJar), { recursive: true })`.
         4. Stores as `res`: Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, ...bridgeFiles, ...userKtFiles…`.
         5. **If** `!res.ok`:
            1. Returns `res`.
17. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
18. Returns `{ ok: true, summary: "Kotlin targets pass policy lint and typecheck", detail: "", cacheab…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L699-L754`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/kotlin.ts:699-754` (offsets `28995..31603`, hash `53d51f084c6a`)

</details>

### `buildKotlinReplayMain` (exported function)

- **Inputs:** `spec: NativeModuleSpec`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `specTy` to ``${spec.pascalName}Spec``.
2. Sets `byCall` to `spec.senderType ? ", by" : ""`.
3. Sets `nextState` to `spec.hasOutput ? "nextRes.state" : "nextRes"`.
4. Returns result of: Calls `[ "package vibestack.gen", "", "import java.io.File", "", "fun main() {", ' val tracePa…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L756-L807`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/kotlin.ts:756-807` (offsets `31605..34537`, hash `7f2e68ea45d0`)

</details>

### `replayKotlinOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `kotlincExe`: Calls `findBinaryIn("kotlinc")`.
2. Stores as `javaExe`: Calls `findBinaryIn("java")`.
3. **If** `!kotlincExe || !javaExe`:
   1. Returns result of: Calls `nativeMissingToolOutcome("Kotlin", "Install kotlinc and Java (JDK 17+) to run Kotlin tr…`.
4. Stores as `prep`: Awaits `prepareNativeReplayContext({ req, langLabel: "Kotlin", cacheTag: "kotlin-replay", bridg…`.
5. **If** `"immediate" in prep`:
   1. Returns `prep.immediate`.
6. Stores as `mainPath`: Calls `path.join(prep.workDir, "ReplayMain.kt")`.
7. Stores as `jarPath`: Calls `path.join(prep.workDir, "replay.jar")`.
8. Stores as `stubFile`: Calls `ensureKotlinSerializableStub(req.root)`.
9. Calls `writeWhole(mainPath, buildKotlinReplayMain(prep.spec))`.
10. Stores as `comp`: Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, prep.bridgeFile, mainPath, "-i…`.
11. **If** `!comp.ok`:
   1. Returns `comp`.
12. Returns result of: Calls `executeNativeReplayBinary({ req, exe: javaExe, args: ["-jar", jarPath], cwd: prep.workD…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L809-L850`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/kotlin.ts:809-850` (offsets `34539..35948`, hash `411d9c01b55a`)

</details>

### `testKotlinOwner` (function)

- **Inputs:** `req: TestRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. **If** `req.owner.testCommand`:
   1. Returns result of: Calls `runOwnerCustomTestCommand(req, "Kotlin")`.
2. Stores as `hasGradleManifest`: Calls `KOTLIN_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))`.
3. Stores as `genTestsDir`: Calls `path.join(req.ownerDir, "gen", "test")`.
4. Sets `genTests` to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
5. **If** `!hasGradleManifest && !genTests.length`:
   1. Returns `undefined`.
6. Sets `gradleExe` to `hasGradleManifest ? findGradleExecutable(req.ownerDir) : undefined`.
7. Stores as `kotlincExe`: Calls `findBinaryIn("kotlinc")`.
8. Stores as `javaExe`: Calls `findBinaryIn("java")`.
9. **If** `!gradleExe && (!kotlincExe || !javaExe)`:
   1. Returns result of: Calls `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.
10. Stores as `fp`: Awaits `fingerprintKotlin(req.ownerDir)`.
11. Stores as `inputs`: Calls `kotlinInputFingerprint(req.ownerDir, "tests", req.mode)`.
12. Sets `kept` to `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "kot…`.
13. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: "Kotlin tests pass (cached)", detail: "", cacheable: true }`.
14. **If** `gradleExe`:
   1. Calls `cleanStaleGradleJunitXml(req.ownerDir)`.
   2. Stores as `res`: Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["test"], cwd: req.ownerDir, okSummary: "K…`.
   3. **If** `res.ok && kept`:
      1. Calls `store(req.memory, kept, true)`.
   4. Returns `res`.
15. **If** `kotlincExe && javaExe && genTests.length`:
   1. Stores as `stubFile`: Calls `ensureKotlinSerializableStub(req.root)`.
   2. Stores as `workDir`: Calls `path.join(cacheDirectory(req.root), `kotlin-selftests-${digest(req.ownerDir).slice(0, 8…`.
   3. Calls `fs.mkdirSync(workDir, { recursive: true })`.
   4. Returns result of: Calls `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
16. Returns result of: Calls `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L852-L923`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/kotlin.ts:852-923` (offsets `35950..39256`, hash `5a2e65a94944`)

</details>

### `kotlinTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Sets `kotlinTarget` to `{ id: "kotlin", label: "Kotlin", mode: "native-core", extensions: KOTLIN_EXTENSIONS…`.

<details>
<summary>Details & Provenance (`kotlin.ts:L925-L941`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/kotlin.ts:925-941` (offsets `39258..39761`, hash `5bce3307a6e3`)

</details>
