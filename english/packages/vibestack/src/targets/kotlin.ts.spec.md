# kotlin.ts

*Source: [packages/vibestack/src/targets/kotlin.ts](../../../../../packages/vibestack/src/targets/kotlin.ts) · TypeScript · rev `ef1109f90c0b`*

## Behavior

### `ktIdent(name)`

*Takes `name: string`; returns `string`.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")` (as `clean`), computes `safe` as `/^[0-9]/.test(clean) ? `_${clean}` : clean || "_item"`, and returns `KOTLIN_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [kotlin.ts:57–61](../../../../../packages/vibestack/src/targets/kotlin.ts#L57-L61)*

### `ktTypeStr(t)`

*Takes `t: NativeType`; returns `string`.*

- **When `t.kind` is `"bool"`**, returns `"Boolean"`.
- **When `t.kind` is `"int64"`**, returns `"Long"`.
- **When `t.kind` is `"string"`**, returns `"String"`.
- **When `t.kind` is `"list"`**, returns ``List<${ktTypeStr(t.elem)}>``.
- **When `t.kind` is `"set"`**, returns ``Set<${ktTypeStr(t.elem)}>``.
- **When `t.kind` is `"map"`**, returns ``Map<${ktTypeStr(t.key)}, ${ktTypeStr(t.value)}>``.
- **When `t.kind` is `"named"`**, returns `t.name`.

*Source: [kotlin.ts:63–73](../../../../../packages/vibestack/src/targets/kotlin.ts#L63-L73)*

### `kotlinExprDialect()`

*Returns `NativeExprDialect`.*

- **`boolLit(v)`** — Returns `v ? "true" : "false"`.
- **`intLit(v)`** — Returns ``${v}L``.
- **`strLit(v)`** — Returns the result of `JSON.stringify(v)`.
- **`enumRef(enumName, variant)`** — Returns ``${enumName}.${toNativePascal(variant)}``.
- **`taggedCtor(unionName, variant, fields)`** — Calls `toNativePascal(variant)` (as `v`), then returns `fields.length ? `${unionName}.${v}(${fields.map((f) => `${ktIdent(f.name)} = ${f.expr}`).…`.
- **`recordCtor(recordName, fields)`** — Returns ``${recordName}(${fields.map((f) => `${ktIdent(f.name)} = ${f.expr}`).join(", ")})``.
- **`recordUpdate(baseExpr, updates)`** — Returns ``(${baseExpr}).copy(${updates.map((u) => `${ktIdent(u.name)} = ${u.expr}`).join(", ")})``.
- **`fieldAccess(baseExpr, fieldName)`** — Returns ``(${baseExpr}).${ktIdent(fieldName)}``.
- **`listLit(elems)`** — Returns `elems.length ? `listOf(${elems.join(", ")})` : "emptyList()"`.
- **`setLit(elems)`** — Returns `elems.length ? `setOf(${elems.join(", ")})` : "emptySet()"`.
- **`mapLit(entries)`** — Returns `entries.length ? `mapOf(${entries.map(([k, v]) => `(${k}) to (${v})`).join(", ")})` : "em…`.
- **`letExpr(name, valExpr, bodyExpr)`** — Returns ``run { val ${ktIdent(name)} = ${valExpr}; ${bodyExpr} }``.
- **`iteExpr(c, t, f)`** — Returns ``(if (${c}) (${t}) else (${f}))``.
- **`notExpr(a)`** — Returns ``(!(${a}))``.
- **`listAppend(l, item)`** — Returns ``((${l}) + listOf(${item}))``.
- **`listConcat(a, b)`** — Returns ``((${a}) + (${b}))``.
- **`listLength(l)`** — Returns ``(${l}).size.toLong()``.
- **`setSize(s)`** — Returns ``(${s}).size.toLong()``.
- **`contains(coll, item, isMapKeys)`** — Returns `isMapKeys ? `(${coll}).containsKey(${item})` : `(${coll}).contains(${item})``.
- **`mapPut(map, k, v)`** — Returns ``((${map}) + ((${k}) to (${v})))``.
- **`mapGet(map, k)`** — Returns ``(${map}).getValue(${k})``.
- **`mapKeys(map)`** — Returns ``(${map}).keys``.
- **`setUnion(a, b)`** — Returns ``((${a}) union (${b}))``.
- **`setIntersect(a, b)`** — Returns ``((${a}) intersect (${b}))``.
- **`setExclude(a, b)`** — Returns ``((${a}) - (${b}))``.
- **`callHelper(name, args)`** — Returns ``${ktIdent(name)}(${args.join(", ")})``.

*Source: [kotlin.ts:75–112](../../../../../packages/vibestack/src/targets/kotlin.ts#L75-L112)*

### `ktEncodeExpr(t, expr)`

*Takes `t: NativeType`, `expr: string`; returns `string`.*

- **Branches on `t.kind`:**
  **When `"bool"`:**
    - Returns ``(${expr}).toString()``.
  **When `"int64"`:**
    - Returns ``(${expr}).toString()``.
  **When `"string"`:**
    - Returns ``_jsonStr(${expr})``.
  **When `"list"`:**
  **When `"set"`:**
    - Returns ``(${expr}).joinToString(",", "[", "]") { _it -> ${ktEncodeExpr(t.elem, "_it")} }``.
  **When `"map"`:**
    - Returns ``(${expr}).entries.joinToString(",", "{", "}") { (_k, _v) -> "\${_jsonStr(_k.toString())}…`.
  **When `"named"`:**
    - Returns ``_jsonStr((${expr}).wireName)`` if `t.target` is "enum".
    - Returns ``_encode_${t.name}(${expr})``.

*Source: [kotlin.ts:114–128](../../../../../packages/vibestack/src/targets/kotlin.ts#L114-L128)*

### `ktDecodeExpr(t, expr)`

*Takes `t: NativeType`, `expr: string`; returns `string`.*

- **Branches on `t.kind`:**
  **When `"bool"`:**
    - Returns ``(${expr} as? Boolean ?: return null)``.
  **When `"int64"`:**
    - Calls `nativeIntBounds(t.numericKind)` (as `bounds`).
    - **If** `bounds`:
      - Computes `minLit` as `bounds[0] === -(1n << 63n) ? "Long.MIN_VALUE" : `${bounds[0]}L``.
      - Computes `maxLit` as `bounds[1] === (1n << 63n) - 1n ? "Long.MAX_VALUE" : `${bounds[1]}L``.
      - Returns ``(_asLong(${expr})?.takeIf { it in ${minLit}..${maxLit} } ?: return null)``.
    - Returns ``(_asLong(${expr}) ?: return null)``.
  **When `"string"`:**
    - Returns ``(${expr} as? String ?: return null)``.
  **When `"list"`:**
    - Returns ``((${expr} as? List<*>)?.map { _it -> ${ktDecodeExpr(t.elem, "_it")} } ?: return null)``.
  **When `"set"`:**
    - Returns ``((${expr} as? List<*>)?.map { _it -> ${ktDecodeExpr(t.elem, "_it")} }?.toSet() ?: return…`.
  **When `"map"`:**
    - Returns ``((${expr} as? Map<*, *>)?.entries?.associate { (_k, _v) -> (${ktDecodeExpr(t.key, "_k")}…`.
  **When `"named"`:**
    - Returns ``((${expr} as? String)?.let { _s -> ${t.name}.entries.firstOrNull { it.wireName == _s || …` if `t.target` is "enum".
    - Returns ``(_decode_${t.name}(${expr}) ?: return null)``.

*Source: [kotlin.ts:130–153](../../../../../packages/vibestack/src/targets/kotlin.ts#L130-L153)*

### `emitKtRecordJsonHelpers(r)`

*Takes `r: NativeRecordDef`; returns `string[]`.*

Calls `r.fields.map((f) => `${JSON.stringify(f.name)} to ${ktEncodeExpr(f.type, `v.${ktIdent(f…` (as `encFields`), calls `r.fields.map((f) => ` ${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify…` (as `decFields`), and returns `[ ` private fun _encode_${r.name}(v: ${r.name}): String = listOf(${encFields.join(", ")})…`.

*Source: [kotlin.ts:157–170](../../../../../packages/vibestack/src/targets/kotlin.ts#L157-L170)*

### `emitKtStdlibJsonCodec()`

*Returns `string[]`.*

Returns `[ " private fun _jsonStr(s: String): String {", ' val sb = StringBuilder("\\"")', " for (…`.

*Source: [kotlin.ts:172–306](../../../../../packages/vibestack/src/targets/kotlin.ts#L172-L306)*

### `emitKtEventEncDec(spec, eventTy)`

*Takes `spec: NativeModuleSpec`, `eventTy: string`; returns `string[]`.*

- Computes `lines` as `[ ` fun encodeEvent(event: ${eventTy}): String = when (event) {`, ]`.
- **For const t of spec.transitions:**
  - Computes `vName` as `t.pascalName`.
  - **If** `t.params.length`:
    - Computes `pairs` as `[ `"type" to _jsonStr(${JSON.stringify(t.name)})`, ...t.params.map((p) => `${JSON.s…`.
    - Calls `lines.push(` is ${eventTy}.${vName} -> listOf(${pairs.join(", ")}).${KT_JOIN_PAIR}`)`.
  - **Otherwise:**
    - Calls `lines.push(` ${eventTy}.${vName} -> "{\\"type\\":\${_jsonStr(${JSON.stringify(t.name)})…`.
- If `spec.transitions.length` is missing or false, calls `lines.push(` ${eventTy}.Noop -> "{\\"type\\":\\"noop\\"}"`)`.
- Calls `lines.push( " }", "", ` internal fun _decodeEventRaw(raw: Any?): ${eventTy}? {`, " val …`.
- **For const t of spec.transitions:**
  - Computes `vName` as `t.pascalName`.
  - **If** `t.params.length`:
    - Calls `t.params.map((p: NativeField) => `${ktIdent(p.name)} = ${ktDecodeExpr(p.type, `obj[${JS…` (as `args`).
    - Calls `lines.push(` ${JSON.stringify(t.name)} -> ${eventTy}.${vName}(${args})`)`.
  - **Otherwise:**
    - Calls `lines.push(` ${JSON.stringify(t.name)} -> ${eventTy}.${vName}`)`.
- Calls `lines.push( " else -> null", " }", " }", "", ` fun parseEvent(json: String): ${eventTy}…`.
- Returns `lines`.

*Source: [kotlin.ts:308–353](../../../../../packages/vibestack/src/targets/kotlin.ts#L308-L353)*

### `emitKotlinModule(ir)`

*Takes `ir: ModuleIR`; returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`.*

- Calls `extractNativeModuleSpec(ir)` (as `spec`).
- Calls `kotlinExprDialect()` (as `dialect`).
- Calls `deriveNativeNames(spec, ktTypeStr, "Long")` (as `{ stateTy, eventTy, errorTy, specTy, br…`).
- Computes `senderDecl` as `spec.senderType ? `, by: ${ktTypeStr(spec.senderType)}` : ""`.
- Computes `senderCall` as `spec.senderType ? ", by" : ""`.
- Computes `lines` as `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", "i…`.
- **For const e of spec.enums:**
  - Calls `lines.push( "@Serializable", `enum class ${e.name}(val wireName: String) {`, ` ${e.vari…`.
- **For const u of spec.taggedUnions:**
  - Calls `lines.push("@Serializable", `sealed interface ${u.name} {`)`.
  - **For const v of u.variants:**
    - Calls `toNativePascal(v.name)` (as `vn`).
    - **If** `v.fields.length`:
      - Calls `lines.push(` @Serializable data class ${vn}(${v.fields.map((f) => `val ${ktIdent(f.name…`.
    - **Otherwise:**
      - Calls `lines.push(` @Serializable data object ${vn} : ${u.name}`)`.
  - Calls `lines.push("}", "")`.
- **For const r of spec.records:**
  - Calls `lines.push( "@Serializable", `data class ${r.name}(${r.fields.map((f) => `val ${ktIdent…`.
- Calls `lines.push("@Serializable", `sealed interface ${eventTy} {`)`.
- **If** `spec.transitions.length` is missing or false:
  - Calls `lines.push(` @Serializable data object Noop : ${eventTy}`)`.
- **Otherwise:**
  - **For const t of spec.transitions:**
    - **If** `t.params.length`:
      - Calls `lines.push(` @Serializable data class ${t.pascalName}(${t.params.map((p) => `val ${ktId…`.
    - **Otherwise:**
      - Calls `lines.push(` @Serializable data object ${t.pascalName} : ${eventTy}`)`.
- Calls `lines.push("}", "")`.
- Calls `lines.push(`object ${specTy} {`)`.
- Calls `lines.push(...emitKtStdlibJsonCodec())`.
- **For const u of spec.taggedUnions:**
  - Calls `lines.push(` private fun _encode_${u.name}(v: ${u.name}): String = when (v) {`)`.
  - **For const v of u.variants:**
    - Calls `toNativePascal(v.name)` (as `vn`).
    - **If** `v.fields.length`:
      - Computes `pairs` as `[ `"tag" to _jsonStr(${JSON.stringify(v.name)})`, ...v.fields.map((f) => `${JSON.st…`.
      - Calls `lines.push(` is ${u.name}.${vn} -> listOf(${pairs.join(", ")}).${KT_JOIN_PAIR}`)`.
    - **Otherwise:**
      - Calls `lines.push(` ${u.name}.${vn} -> "{\\"tag\\":\${_jsonStr(${JSON.stringify(v.name)})}}"`)`.
  - Calls `lines.push( " }", ` private fun _decode_${u.name}(raw: Any?): ${u.name}? {`, " val obj …`.
  - **For const v of u.variants:**
    - Calls `toNativePascal(v.name)` (as `vn`).
    - **If** `v.fields.length`:
      - Calls `v.fields.map((f) => `${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify(…` (as `args`).
      - Calls `lines.push(` ${JSON.stringify(v.name)} -> ${u.name}.${vn}(${args})`)`.
    - **Otherwise:**
      - Calls `lines.push(` ${JSON.stringify(v.name)} -> ${u.name}.${vn}`)`.
  - Calls `lines.push(" else -> null", " }", " }", "")`.
- **For const r of spec.records:**
  - Calls `lines.push(...emitKtRecordJsonHelpers(r))`.
- **For const h of spec.helpers:**
  - Computes `locals` as `new Map(h.params.map((p) => [p.name, ktIdent(p.name)]))`.
  - Calls `h.params.map((p) => `${ktIdent(p.name)}: ${ktTypeStr(p.type)}`).join(", ")` (as `paramsStr`).
  - Calls `lines.push(` fun ${ktIdent(h.name)}(${paramsStr}): ${ktTypeStr(h.result)} = ${translate…`.
- If `spec.initialExpr`, calls `lines.push(` fun initial(): ${stateTy} = ${translateNativeExpr(spec.initialExpr, spec, …`.
- Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)` (as `invChecks`).
- Calls `lines.push(` fun inv(state: ${stateTy}): Boolean = ${invChecks.length ? invChecks.join(…`.
- Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)` (as `stepInvChecks`).
- Calls `lines.push(` fun stepInv(prev: ${stateTy}, next: ${stateTy}): Boolean = ${stepInvChecks…`.
- Calls `lines.push(` fun enabled(state: ${stateTy}, event: ${eventTy}${senderDecl}): Boolean = …`.
- **For const t of spec.transitions:**
  - Computes `pattern` as `t.params.length ? `is ${eventTy}.${t.pascalName}` : `${eventTy}.${t.pascalName}``.
  - **If** `t.guardExpr`:
    - Computes `locals` as `new Map<string, string>()`.
    - Saves `t.guardParams[0] ?? t.stateParam` in `locals`.
    - **For const p of t.params:**
      - Updates `Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals``.
    - If `t.hasSender`, saves `SENDER` in `locals`.
    - Calls `lines.push(` ${pattern} -> ${translateNativeExpr(t.guardExpr, spec, dialect, locals)}`)`.
  - **Otherwise:**
    - Calls `lines.push(` ${pattern} -> true`)`.
- If `spec.transitions.length` is missing or false, calls `lines.push(` ${eventTy}.Noop -> false`)`.
- Calls `lines.push(" }", "")`.
- Calls `lines.push( ` fun step(state: ${stateTy}, event: ${eventTy}${senderDecl}): ${stepRetTy}…`.
- **For const t of spec.transitions:**
  - Computes `pattern` as `t.params.length ? `is ${eventTy}.${t.pascalName}` : `${eventTy}.${t.pascalName}``.
  - **If** `t.bodyExpr`:
    - Computes `locals` as `new Map<string, string>([[t.stateParam, "state"]])`.
    - **For const p of t.params:**
      - Updates `Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals``.
    - If `t.hasSender`, saves `SENDER` in `locals`.
    - Calls `lines.push(` ${pattern} -> ${translateNativeExpr(t.bodyExpr, spec, dialect, locals)}`)`.
  - **Otherwise:**
    - Calls `lines.push(` ${pattern} -> ${spec.hasOutput && spec.stepOutTypeName ? `${spec.stepOutTy…`.
- If `spec.transitions.length` is missing or false, calls `lines.push(` ${eventTy}.Noop -> ${spec.hasOutput && spec.stepOutTypeName ? `${spec.step…`.
- Calls `lines.push(" }", " }", "")`.
- Computes `stateTypeNode` as `spec.stateType ?? { kind: "named", name: stateTy, target: "record" }`.
- Calls `lines.push( ` fun encodeState(state: ${stateTy}): String = ${ktEncodeExpr(stateTypeNode…`.
- Computes `testLines` as `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", `c…`.
- Computes `bridgePath` as ``${spec.pascalName}Bridge.kt``.
- Computes `testPath` as ``test/${spec.pascalName}Test.kt``.
- Calls `lines.join("\n")` (as `bridgeContent`).
- Calls `testLines.join("\n")` (as `testContent`).
- Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

*Source: [kotlin.ts:355–597](../../../../../packages/vibestack/src/targets/kotlin.ts#L355-L597)*

### `emitKotlinOwner(ctx)`

*Takes `ctx: EmitContext`; returns `EmitResult`.*

Returns `{ files: selectEmittableNativeModels(ctx).flatMap(({ model }) => emitKotlinModule(model.i…`.

*Source: [kotlin.ts:599–601](../../../../../packages/vibestack/src/targets/kotlin.ts#L599-L601)*

### `isKotlinFile(name)`

*Takes `name: string`; returns `boolean`.*

Returns `name.endsWith(".kt") || name.endsWith(".kts") || name === "build.gradle" || name === "set…`.

*Source: [kotlin.ts:609–614](../../../../../packages/vibestack/src/targets/kotlin.ts#L609-L614)*

### `collectKotlinFiles(dir)`

*Takes `dir: string`; returns `string[]`.*

Returns the result of `collectOwnerFiles(dir, KOTLIN_SKIP_DIRS, isKotlinFile)`.

*Source: [kotlin.ts:616–618](../../../../../packages/vibestack/src/targets/kotlin.ts#L616-L618)*

### `findGradleExecutable(ownerDir)`

*Takes `ownerDir: string`; returns `string | undefined`.*

- Calls `path.join(ownerDir, process.platform === "win32" ? "gradlew.bat" : "gradlew")` (as `wrapper`).
- **If** `fs.existsSync(wrapper)`:
  - **Tries the following:**
    - Calls `fs.accessSync(wrapper, fs.constants.X_OK)`.
    - Returns `wrapper`.
    **On failure:** handles it with ``.
- Returns the result of `findBinaryIn("gradle")`.

*Source: [kotlin.ts:620–631](../../../../../packages/vibestack/src/targets/kotlin.ts#L620-L631)*

### `kotlinFastStamps(root, ownerDir, clock?)`

*Takes `root: string`, `ownerDir: string`, `clock: { maxCtimeMs: number }`; returns `readonly [string, string][]`.*

Returns the result of `computeOwnerFastStamps( root, collectKotlinFiles(ownerDir), clock, [ { name: "gradle", …`.

*Source: [kotlin.ts:633–644](../../../../../packages/vibestack/src/targets/kotlin.ts#L633-L644)*

### `kotlinInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`; returns `string | undefined`.*

Returns the result of `computeOwnerFingerprint(ownerDir, collectKotlinFiles(ownerDir), "kotlin-v1", kind, mode)`.

*Source: [kotlin.ts:646–648](../../../../../packages/vibestack/src/targets/kotlin.ts#L646-L648)*

### `fingerprintKotlin(ownerDir)`

*Takes `ownerDir: string`; asynchronously returns `Promise<TargetFingerprint>`.*

- Computes `cwd` as `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
- Calls `findGradleExecutable(ownerDir)` (as `gradleExe`).
- Runs `probeToolVersion(gradleExe, ["--version"], cwd)` and `probeToolVersion(findBinaryIn("kotlinc"), ["-version"], cwd)` and `probeToolVersion(findBinaryIn("java"), ["-version"], cwd)` concurrently (as `[gradleVer, kotlincVer, javaVer]`).
- Computes `extra` as `{}`.
- If `kotlincVer`, updates `extra.kotlinc = kotlincVer`.
- If `javaVer`, updates `extra.java = javaVer`.
- **For const m of [...KOTLIN_MANIFESTS, ...KOTLIN_LOCKFILES]:**
  - Calls `path.join(ownerDir, m)` (as `full`).
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns `{ id: "kotlin", version: kotlincVer ?? gradleVer ?? "unknown", extra }`.

*Source: [kotlin.ts:650–666](../../../../../packages/vibestack/src/targets/kotlin.ts#L650-L666)*

### `ensureKotlinSerializableStub(root)`

*Takes `root: string`; returns `string`.*

Calls `path.join(cacheDirectory(root), "kotlin-stubs", "Serializable.kt")` (as `stubFile`), computes `content` as `"package kotlinx.serialization\n@Target(AnnotationTarget.CLASS)\nannotation class S…`, if `!fs.existsSync(stubFile)`, calls `writeWhole(stubFile, content)`, and returns `stubFile`.

*Source: [kotlin.ts:668–673](../../../../../packages/vibestack/src/targets/kotlin.ts#L668-L673)*

### `isKotlinTestPath(relPosixPath)`

*Takes `relPosixPath: string`; returns `boolean`.*

Returns `/(?:^|\/)(?:test|androidTest)\/.*\.kt$/.test(relPosixPath) || /Test\.kt$/.test(relPosixPa…`.

*Source: [kotlin.ts:675–677](../../../../../packages/vibestack/src/targets/kotlin.ts#L675-L677)*

### `cleanStaleGradleJunitXml(ownerDir)`

*Takes `ownerDir: string`.*

- Computes `dirsToCheck` as `[path.join(ownerDir, "build", "test-results", "test")]`.
- **Tries the following:**
  - **For const item of fs.readdirSync(ownerDir, { withFileTypes: true }):**
    - If `!item.isDirectory()` or `item.name.startsWith(".")` or `item.name` is "build", reads `continue;`.
    - Calls `dirsToCheck.push(path.join(ownerDir, item.name, "build", "test-results", "test"))`.
  **On failure:** handles it with ``.
- **For const dir of dirsToCheck:**
  - If `!fs.existsSync(dir)`, reads `continue;`.
  - **Tries the following:**
    - **For const item of fs.readdirSync(dir, { withFileTypes: true }):**
      - If `item.isFile()` and `/^TEST-.*\.xml$/.test(item.name)`, calls `fs.rmSync(path.join(dir, item.name), { force: true })`.
    **On failure:** handles it with ``.

*Source: [kotlin.ts:679–697](../../../../../packages/vibestack/src/targets/kotlin.ts#L679-L697)*

### `typecheckKotlinOwner(req)`

*Takes `req: TypecheckRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `KOTLIN_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))` (as `hasGradleManifest`).
- Calls `path.join(req.ownerDir, "gen")` (as `genDir`).
- Computes `bridgeFiles` as `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.kt"…`.
- Calls `collectKotlinFiles(req.ownerDir)` (as `allKotlinFiles`).
- Calls `collectUserNativeFiles(req.ownerDir, allKotlinFiles, ".kt", isKotlinTestPath)` (as `userKtFiles`).
- Returns `undefined` if `hasGradleManifest` is missing or false and `bridgeFiles.length` is missing or false and `userKtFiles.length` is missing or false.
- Awaits `policyLintStageFailure(req.ownerDir, "kotlin")` (as `policyFailure`).
- Returns `policyFailure` if `policyFailure`.
- Computes `gradleExe` as `hasGradleManifest ? findGradleExecutable(req.ownerDir) : undefined`.
- Calls `findBinaryIn("kotlinc")` (as `kotlincExe`).
- If `gradleExe` is missing or false and `kotlincExe` is missing or false, returns the result of `nativeMissingToolOutcome("Kotlin", "Install Gradle/kotlinc or add an executable ./gradl…`.
- Awaits `fingerprintKotlin(req.ownerDir)` (as `fp`).
- Calls `kotlinInputFingerprint(req.ownerDir, "types", "normal")` (as `inputs`).
- Computes `kept` as `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "kotlin-types-v2",…`.
- Returns `{ ok: true, summary: "Kotlin targets pass policy lint and typecheck (cached)", detail: ""…` if `kept` and `recall<boolean>(req.memory, kept)`.
- **If** `gradleExe`:
  - Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["compileKotlin"], cwd: req.ownerDir, okSu…` (as `res`).
  - Returns `res` if `res.ok` is missing or false.
- **Otherwise:**
  - **If** `kotlincExe` and `bridgeFiles.length` or `userKtFiles.length`:
    - Calls `ensureKotlinSerializableStub(req.root)` (as `stubFile`).
    - Calls `path.join(cacheDirectory(req.root), `kotlin-types-${digest(req.ownerDir).slice(0, 8)}.j…` (as `outJar`).
    - Calls `fs.mkdirSync(path.dirname(outJar), { recursive: true })`.
    - Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, ...bridgeFiles, ...userKtFiles…` (as `res`).
    - Returns `res` if `res.ok` is missing or false.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Kotlin targets pass policy lint and typecheck", detail: "", cacheab…`.

*Source: [kotlin.ts:699–754](../../../../../packages/vibestack/src/targets/kotlin.ts#L699-L754)*

### `buildKotlinReplayMain(spec)`

*Takes `spec: NativeModuleSpec`; returns `string`.*

Computes `specTy` as ``${spec.pascalName}Spec``, computes `byCall` as `spec.senderType ? ", by" : ""`, computes `nextState` as `spec.hasOutput ? "nextRes.state" : "nextRes"`, and returns the result of `[ "package vibestack.gen", "", "import java.io.File", "", "fun main() {", ' val tracePa…`.

*Source: [kotlin.ts:756–807](../../../../../packages/vibestack/src/targets/kotlin.ts#L756-L807)*

### `replayKotlinOwner(req)`

*Takes `req: ReplayRequest`; asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinaryIn("kotlinc")` (as `kotlincExe`).
- Calls `findBinaryIn("java")` (as `javaExe`).
- If `kotlincExe` is missing or false or `javaExe` is missing or false, returns the result of `nativeMissingToolOutcome("Kotlin", "Install kotlinc and Java (JDK 17+) to run Kotlin tr…`.
- Awaits `prepareNativeReplayContext({ req, langLabel: "Kotlin", cacheTag: "kotlin-replay", bridg…` (as `prep`).
- Returns `prep.immediate` if `"immediate" in prep`.
- Calls `path.join(prep.workDir, "ReplayMain.kt")` (as `mainPath`).
- Calls `path.join(prep.workDir, "replay.jar")` (as `jarPath`).
- Calls `ensureKotlinSerializableStub(req.root)` (as `stubFile`).
- Calls `writeWhole(mainPath, buildKotlinReplayMain(prep.spec))`.
- Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, prep.bridgeFile, mainPath, "-i…` (as `comp`).
- Returns `comp` if `comp.ok` is missing or false.
- Returns the result of `executeNativeReplayBinary({ req, exe: javaExe, args: ["-jar", jarPath], cwd: prep.workD…`.

*Source: [kotlin.ts:809–850](../../../../../packages/vibestack/src/targets/kotlin.ts#L809-L850)*

### `testKotlinOwner(req)`

*Takes `req: TestRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `req.owner.testCommand`, returns the result of `runOwnerCustomTestCommand(req, "Kotlin")`.
- Calls `KOTLIN_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))` (as `hasGradleManifest`).
- Calls `path.join(req.ownerDir, "gen", "test")` (as `genTestsDir`).
- Computes `genTests` as `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns `undefined` if `hasGradleManifest` is missing or false and `genTests.length` is missing or false.
- Computes `gradleExe` as `hasGradleManifest ? findGradleExecutable(req.ownerDir) : undefined`.
- Calls `findBinaryIn("kotlinc")` (as `kotlincExe`).
- Calls `findBinaryIn("java")` (as `javaExe`).
- If `gradleExe` is missing or false and `kotlincExe` is missing or false or `javaExe` is missing or false, returns the result of `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.
- Awaits `fingerprintKotlin(req.ownerDir)` (as `fp`).
- Calls `kotlinInputFingerprint(req.ownerDir, "tests", req.mode)` (as `inputs`).
- Computes `kept` as `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "kot…`.
- Returns `{ ok: true, summary: "Kotlin tests pass (cached)", detail: "", cacheable: true }` if `kept` and `recall<boolean>(req.memory, kept)`.
- **If** `gradleExe`:
  - Calls `cleanStaleGradleJunitXml(req.ownerDir)`.
  - Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["test"], cwd: req.ownerDir, okSummary: "K…` (as `res`).
  - If `res.ok` and `kept`, calls `store(req.memory, kept, true)`.
  - Returns `res`.
- **If** `kotlincExe` and `javaExe` and `genTests.length`:
  - Calls `ensureKotlinSerializableStub(req.root)` (as `stubFile`).
  - Calls `path.join(cacheDirectory(req.root), `kotlin-selftests-${digest(req.ownerDir).slice(0, 8…` (as `workDir`).
  - Calls `fs.mkdirSync(workDir, { recursive: true })`.
  - Returns the result of `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
- Returns the result of `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.

*Source: [kotlin.ts:852–923](../../../../../packages/vibestack/src/targets/kotlin.ts#L852-L923)*

### `kotlinTarget`

*Returns `TargetBackend`.*

Computes `kotlinTarget` as `{ id: "kotlin", label: "Kotlin", mode: "native-core", extensions: KOTLIN_EXTENSIONS…`.

*Source: [kotlin.ts:925–941](../../../../../packages/vibestack/src/targets/kotlin.ts#L925-L941)*
