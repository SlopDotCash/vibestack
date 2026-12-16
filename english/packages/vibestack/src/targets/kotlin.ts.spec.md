# kotlin.ts

*Source: [packages/vibestack/src/targets/kotlin.ts](../../../../../packages/vibestack/src/targets/kotlin.ts) · TypeScript · rev `ef1109f90c0b`*

## Behavior

### `ktIdent(name)`

*Takes `name` (`string`); returns `string`.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")`, sets the safe to ``_${clean}`` when `/^[0-9]/.test(clean)`, otherwise clean || "_item, and returns `KOTLIN_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [kotlin.ts:57–61](../../../../../packages/vibestack/src/targets/kotlin.ts#L57-L61)*

### `ktTypeStr(t)`

*Takes `t` (`NativeType`); returns `string`.*

- When the t's kind is `"bool"`, returns "Boolean".
- When the t's kind is `"int64"`, returns "Long".
- When the t's kind is `"string"`, returns "String".
- When the t's kind is `"list"`, returns whether ``List<${ktTypeStr(t.elem)}>``.
- When the t's kind is `"set"`, returns whether ``Set<${ktTypeStr(t.elem)}>``.
- When the t's kind is `"map"`, returns whether ``Map<${ktTypeStr(t.key)}, ${ktTypeStr(t.value)}>``.
- When the t's kind is `"named"`, returns the t's name.

*Source: [kotlin.ts:63–73](../../../../../packages/vibestack/src/targets/kotlin.ts#L63-L73)*

### `kotlinExprDialect()`

*Returns `NativeExprDialect`.*

- **`boolLit(v)`** — Returns v ? "true" : "false.
- **`intLit(v)`** — Returns ``${v}L``.
- **`strLit(v)`** — Delegates to `JSON.stringify(v)`.
- **`enumRef(enumName, variant)`** — Returns ``${enumName}.${toNativePascal(variant)}``.
- **`taggedCtor(unionName, variant, fields)`** — Calls `toNativePascal(variant)`, then returns `fields.length ? `${unionName}.${v}(${fields.map((f) => `${ktIdent(f.name)} = ${f.expr}`).…`.
- **`recordCtor(recordName, fields)`** — Returns ``${recordName}(${fields.map((f) => `${ktIdent(f.name)} = ${f.expr}`).join(", ")})``.
- **`recordUpdate(baseExpr, updates)`** — Returns ``(${baseExpr}).copy(${updates.map((u) => `${ktIdent(u.name)} = ${u.expr}`).join(", ")})``.
- **`fieldAccess(baseExpr, fieldName)`** — Returns ``(${baseExpr}).${ktIdent(fieldName)}``.
- **`listLit(elems)`** — Returns elems.length ? `listOf(${elems.join(", ")})` : "emptyList().
- **`setLit(elems)`** — Returns elems.length ? `setOf(${elems.join(", ")})` : "emptySet().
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

*Takes `t` (`NativeType`) and `expr` (`string`); returns `string`.*

- Branches on the t's kind:
  When `"bool"`:
    - Returns ``(${expr}).toString()``.
  When `"int64"`:
    - Returns ``(${expr}).toString()``.
  When `"string"`:
    - Returns ``_jsonStr(${expr})``.
  When `"list"`:
  When `"set"`:
    - Returns whether ``(${expr}).joinToString(",", "[", "]") { _it -` exceeds `${ktEncodeExpr(t.elem, "_it")} }``.
  When `"map"`:
    - Returns whether ``(${expr}).entries.joinToString(",", "{", "}") { (_k, _v) -` exceeds `"\${_jsonStr(_k.toString())}…`.
  When `"named"`:
    - Returns ``_jsonStr((${expr}).wireName)`` when the t's target is "enum", otherwise returns ``_encode_${t.name}(${expr})``.

*Source: [kotlin.ts:114–128](../../../../../packages/vibestack/src/targets/kotlin.ts#L114-L128)*

### `ktDecodeExpr(t, expr)`

*Takes `t` (`NativeType`) and `expr` (`string`); returns `string`.*

- Branches on the t's kind:
  When `"bool"`:
    - Returns ``(${expr} as? Boolean ?: return null)``.
  When `"int64"`:
    - Calls `nativeIntBounds(t.numericKind)`.
    - When the bounds exists:
      - Sets the minimum lit to "Long.MIN_VALUE" when `bounds[0] === -(1n << 63n)`, otherwise ``${bounds[0]}L``.
      - Sets the maximum lit to "Long.MAX_VALUE" when `bounds[1] === (1n << 63n) - 1n`, otherwise ``${bounds[1]}L``.
      - Returns ``(_asLong(${expr})?.takeIf { it in ${minLit}..${maxLit} } ?: return null)``.
    - Returns ``(_asLong(${expr}) ?: return null)``.
  When `"string"`:
    - Returns ``(${expr} as? String ?: return null)``.
  When `"list"`:
    - Returns whether ``((${expr} as? List<*>)?.map { _it -> ${ktDecodeExpr(t.elem, "_it")} } ?: return null)``.
  When `"set"`:
    - Returns whether ``((${expr} as? List<*>)?.map { _it -> ${ktDecodeExpr(t.elem, "_it")} }?.toSet() ?: return…`.
  When `"map"`:
    - Returns whether ``((${expr} as? Map<*, *>)?.entries?.associate { (_k, _v) -> (${ktDecodeExpr(t.key, "_k")}…`.
  When `"named"`:
    - Returns whether ``((${expr} as? String)?.let { _s -> ${t.name}.entries.firstOrNull { it.wireName == _s || …` when the t's target is "enum", otherwise returns ``(_decode_${t.name}(${expr}) ?: return null)``.

*Source: [kotlin.ts:130–153](../../../../../packages/vibestack/src/targets/kotlin.ts#L130-L153)*

### `emitKtRecordJsonHelpers(r)`

*Takes `r` (`NativeRecordDef`); returns `string[]`.*

Calls `r.fields.map((f) => `${JSON.stringify(f.name)} to ${ktEncodeExpr(f.type, `v.${ktIdent(f…`, calls `r.fields.map((f) => ` ${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify…`, and returns `[ ` private fun _encode_${r.name}(v: ${r.name}): String = listOf(${encFields.join(", ")})…`.

*Source: [kotlin.ts:157–170](../../../../../packages/vibestack/src/targets/kotlin.ts#L157-L170)*

### `emitKtStdlibJsonCodec()`

*Returns `string[]`.*

Returns `[ " private fun _jsonStr(s: String): String {", ' val sb = StringBuilder("\\"")', " for (…`.

*Source: [kotlin.ts:172–306](../../../../../packages/vibestack/src/targets/kotlin.ts#L172-L306)*

### `emitKtEventEncDec(spec, eventTy)`

*Takes `spec` (`NativeModuleSpec`) and `eventTy` (`string`); returns `string[]`.*

- Sets the lines to `[ ` fun encodeEvent(event: ${eventTy}): String = when (event) {`, ]`.
- Walks through each t in the spec's transitions:
  - Sets the v name to its pascal name.
  - When `t.params.length`:
    - Sets the pairs to `[ `"type" to _jsonStr(${JSON.stringify(t.name)})`, ...t.params.map((p) => `${JSON.s…`.
    - Appends whether `` is ${eventTy}.${vName} -` exceeds `listOf(${pairs.join(", ")}).${K…` to the lines.
  - Otherwise:
    - Appends whether `` ${eventTy}.${vName} -` exceeds `"{\\"type\\":\${_jsonStr(${JSON.st…` to the lines.
- If the spec's transitions length is missing, appends whether `` ${eventTy}.Noop -` exceeds "{\\"type\\":\\"noop\\"}"` to the lines.
- Appends " }" to the lines.
- Walks through each t in the spec's transitions:
  - Sets the v name to its pascal name.
  - When `t.params.length`:
    - Calls `t.params.map((p: NativeField) => `${ktIdent(p.name)} = ${ktDecodeExpr(p.type, `obj[${JS…`.
    - Appends whether `` ${JSON.stringify(t.name)} -` exceeds `${eventTy}.${vName}(${args})`` to the lines.
  - Otherwise:
    - Appends whether `` ${JSON.stringify(t.name)} -` exceeds `${eventTy}.${vName}`` to the lines.
- Appends " else -> null" to the lines.
- Returns the lines.

*Source: [kotlin.ts:308–353](../../../../../packages/vibestack/src/targets/kotlin.ts#L308-L353)*

### `emitKotlinModule(ir)`

*Takes `ir` (`ModuleIR`); returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`.*

- Calls `extractNativeModuleSpec(ir)`.
- Calls `kotlinExprDialect()`.
- Calls `deriveNativeNames(spec, ktTypeStr, "Long")`.
- Sets the sender decl to ``, by: ${ktTypeStr(spec.senderType)}`` when `spec.senderType`, otherwise "".
- Sets the sender call to ", by" when `spec.senderType`, otherwise "".
- Sets the lines to `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", "i…`.
- Walks through each e in the spec's enums:
  - Appends "@Serializable" to the lines.
- Walks through each u in the spec's tagged unions:
  - Appends "@Serializable" to the lines.
  - Walks through each v in its variants:
    - Calls `toNativePascal(v.name)`.
    - When `v.fields.length`:
      - Appends `` @Serializable data class ${vn}(${v.fields.map((f) => `val…` to the lines.
    - Otherwise:
      - Appends `` @Serializable data object ${vn} : ${u.name}`` to the lines.
  - Appends "}" to the lines.
- Walks through each r in the spec's records:
  - Appends "@Serializable" to the lines.
- Appends "@Serializable" to the lines.
- When the spec's transitions length is missing:
  - Appends `` @Serializable data object Noop : ${eventTy}`` to the lines.
- Otherwise:
  - Walks through each t in the spec's transitions:
    - When `t.params.length`:
      - Appends `` @Serializable data class ${t.pascalName}(${t.params.map((…` to the lines.
    - Otherwise:
      - Appends `` @Serializable data object ${t.pascalName} : ${eventTy}`` to the lines.
- Appends "}" to the lines.
- Appends ``object ${specTy} {`` to the lines.
- Appends `...emitKtStdlibJsonCodec()` to the lines.
- Walks through each u in the spec's tagged unions:
  - Appends `` private fun _encode_${u.name}(v: ${u.name}): String = whe…` to the lines.
  - Walks through each v in its variants:
    - Calls `toNativePascal(v.name)`.
    - When `v.fields.length`:
      - Sets the pairs to `[ `"tag" to _jsonStr(${JSON.stringify(v.name)})`, ...v.fields.map((f) => `${JSON.st…`.
      - Appends whether `` is ${u.name}.${vn} -` exceeds `listOf(${pairs.join(", ")}).${KT_JO…` to the lines.
    - Otherwise:
      - Appends whether `` ${u.name}.${vn} -` exceeds `"{\\"tag\\":\${_jsonStr(${JSON.stringi…` to the lines.
  - Appends " }" to the lines.
  - Walks through each v in its variants:
    - Calls `toNativePascal(v.name)`.
    - When `v.fields.length`:
      - Calls `v.fields.map((f) => `${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify(…`.
      - Appends whether `` ${JSON.stringify(v.name)} -` exceeds `${u.name}.${vn}(${args})`` to the lines.
    - Otherwise:
      - Appends whether `` ${JSON.stringify(v.name)} -` exceeds `${u.name}.${vn}`` to the lines.
  - Appends " else -> null" to the lines.
- Walks through each r in the spec's records:
  - Appends `...emitKtRecordJsonHelpers(r)` to the lines.
- Walks through each h in the spec's helpers:
  - Sets the locals to `new Map(h.params.map((p) => [p.name, ktIdent(p.name)]))`.
  - Calls `h.params.map((p) => `${ktIdent(p.name)}: ${ktTypeStr(p.type)}`).join(", ")`.
  - Appends `` fun ${ktIdent(h.name)}(${paramsStr}): ${ktTypeStr(h.resul…` to the lines.
- If `spec.initialExpr`, appends `` fun initial(): ${stateTy} = ${translateNativeExpr(spec.in…` to the lines.
- Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)`.
- Appends `` fun inv(state: ${stateTy}): Boolean = ${invChecks.length …` to the lines.
- Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)`.
- Appends `` fun stepInv(prev: ${stateTy}, next: ${stateTy}): Boolean …` to the lines.
- Appends `` fun enabled(state: ${stateTy}, event: ${eventTy}${senderD…` to the lines.
- Walks through each t in the spec's transitions:
  - Sets the pattern to ``is ${eventTy}.${t.pascalName}`` when `t.params.length`, otherwise ``${eventTy}.${t.pascalName}``.
  - When `t.guardExpr`:
    - Sets the locals to whether `new Map<string, string>()`.
    - Saves `t.guardParams[0] ?? t.stateParam` in the locals.
    - Walks through each p in its parameters:
      - Updates `Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals``.
    - If `t.hasSender`, saves the sender (`SENDER`) in the locals.
    - Appends whether `` ${pattern} -` exceeds `${translateNativeExpr(t.guardExpr, spec, di…` to the lines.
  - Otherwise:
    - Appends whether `` ${pattern} -` exceeds `true`` to the lines.
- If the spec's transitions length is missing, appends whether `` ${eventTy}.Noop -` exceeds `false`` to the lines.
- Appends " }" to the lines.
- Appends `` fun step(state: ${stateTy}, event: ${eventTy}${senderDecl…` to the lines.
- Walks through each t in the spec's transitions:
  - Sets the pattern to ``is ${eventTy}.${t.pascalName}`` when `t.params.length`, otherwise ``${eventTy}.${t.pascalName}``.
  - When `t.bodyExpr`:
    - Sets the locals to whether `new Map<string, string>([[t.stateParam, "state"]])`.
    - Walks through each p in its parameters:
      - Updates `Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals``.
    - If `t.hasSender`, saves the sender (`SENDER`) in the locals.
    - Appends whether `` ${pattern} -` exceeds `${translateNativeExpr(t.bodyExpr, spec, dia…` to the lines.
  - Otherwise:
    - Appends whether `` ${pattern} -` exceeds `${spec.hasOutput && spec.stepOutTypeName ? …` to the lines.
- If the spec's transitions length is missing, appends whether `` ${eventTy}.Noop -` exceeds `${spec.hasOutput && spec.stepOutTypeNa…` to the lines.
- Appends " }" to the lines.
- Sets the state type node to `spec.stateType ?? { kind: "named", name: stateTy, target: "record" }`.
- Appends `` fun encodeState(state: ${stateTy}): String = ${ktEncodeEx…` to the lines.
- Sets the test lines to `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", `c…`.
- Sets the bridge path to ``${spec.pascalName}Bridge.kt``.
- Sets the test path to ``test/${spec.pascalName}Test.kt``.
- Calls `lines.join("\n")`.
- Calls `testLines.join("\n")`.
- Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

*Source: [kotlin.ts:355–597](../../../../../packages/vibestack/src/targets/kotlin.ts#L355-L597)*

### `emitKotlinOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

Returns `{ files: selectEmittableNativeModels(ctx).flatMap(({ model }) => emitKotlinModule(model.i…`.

*Source: [kotlin.ts:599–601](../../../../../packages/vibestack/src/targets/kotlin.ts#L599-L601)*

### `isKotlinFile(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the name ends with ".kt" or the name ends with ".kts" or the name is "build.gradle" or the name is `"set…`.

*Source: [kotlin.ts:609–614](../../../../../packages/vibestack/src/targets/kotlin.ts#L609-L614)*

### `collectKotlinFiles(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Delegates to `collectOwnerFiles(dir, KOTLIN_SKIP_DIRS, isKotlinFile)`.

*Source: [kotlin.ts:616–618](../../../../../packages/vibestack/src/targets/kotlin.ts#L616-L618)*

### `findGradleExecutable(ownerDir)`

*Takes `ownerDir` (`string`); returns `string | undefined`.*

- Calls `path.join(ownerDir, process.platform === "win32" ? "gradlew.bat" : "gradlew")`.
- When `fs.existsSync(wrapper)`:
  - Tries the following:
    - Calls `fs.accessSync(wrapper, fs.constants.X_OK)`.
    - Returns the wrapper.
    On failure: handles it with ``.
- Delegates to `findBinaryIn("gradle")`.

*Source: [kotlin.ts:620–631](../../../../../packages/vibestack/src/targets/kotlin.ts#L620-L631)*

### `kotlinFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

Delegates to `computeOwnerFastStamps( root, collectKotlinFiles(ownerDir), clock, [ { name: "gradle", …`.

*Source: [kotlin.ts:633–644](../../../../../packages/vibestack/src/targets/kotlin.ts#L633-L644)*

### `kotlinInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

Delegates to `computeOwnerFingerprint(ownerDir, collectKotlinFiles(ownerDir), "kotlin-v1", kind, mode)`.

*Source: [kotlin.ts:646–648](../../../../../packages/vibestack/src/targets/kotlin.ts#L646-L648)*

### `fingerprintKotlin(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Calls `findGradleExecutable(ownerDir)`.
- Runs `probeToolVersion(gradleExe, ["--version"], cwd)` and `probeToolVersion(findBinaryIn("kotlinc"), ["-version"], cwd)` and `probeToolVersion(findBinaryIn("java"), ["-version"], cwd)` concurrently.
- Sets the extra to an empty object.
- If the kotlinc ver exists, updates `extra.kotlinc = kotlincVer`.
- If the java ver exists, updates `extra.java = javaVer`.
- Walks through each m in `[...KOTLIN_MANIFESTS, ...KOTLIN_LOCKFILES]`:
  - Calls `path.join(ownerDir, m)`.
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns `{ id: "kotlin", version: kotlincVer ?? gradleVer ?? "unknown", extra }`.

*Source: [kotlin.ts:650–666](../../../../../packages/vibestack/src/targets/kotlin.ts#L650-L666)*

### `ensureKotlinSerializableStub(root)`

*Takes `root` (`string`); returns `string`.*

Calls `path.join(cacheDirectory(root), "kotlin-stubs", "Serializable.kt")`, sets the content to package kotlinx.serialization\n@Target(AnnotationTarget.CLASS)\nannotation class S…, if `!fs.existsSync(stubFile)`, calls `writeWhole(stubFile, content)`, and returns the stub file.

*Source: [kotlin.ts:668–673](../../../../../packages/vibestack/src/targets/kotlin.ts#L668-L673)*

### `isKotlinTestPath(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns whether `/(?:^|\/)(?:test|androidTest)\/.*\.kt$/.test(relPosixPath)` or `/Test\.kt$/.test(relPosixPa…`.

*Source: [kotlin.ts:675–677](../../../../../packages/vibestack/src/targets/kotlin.ts#L675-L677)*

### `cleanStaleGradleJunitXml(ownerDir)`

*Takes `ownerDir` (`string`).*

- Sets the dirs to check to `[path.join(ownerDir, "build", "test-results", "test")]`.
- Tries the following:
  - Walks through each item in `fs.readdirSync(ownerDir, { withFileTypes: true })`:
    - If `item.isDirectory()` or its name starts with "." or its name is "build", appends `path.join(ownerDir, item.name, "build", "test-results", "te…` to the dirs to check.
  On failure: handles it with ``.
- Walks through each directory in the dirs to check:
  - When `fs.existsSync(dir)`:
    - Tries the following:
      - Walks through each item in `fs.readdirSync(dir, { withFileTypes: true })`:
        - If `item.isFile()` and `/^TEST-.*\.xml$/.test(item.name)`, calls `fs.rmSync(path.join(dir, item.name), { force: true })`.
      On failure: handles it with ``.

*Source: [kotlin.ts:679–697](../../../../../packages/vibestack/src/targets/kotlin.ts#L679-L697)*

### `typecheckKotlinOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `KOTLIN_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))`.
- Calls `path.join(req.ownerDir, "gen")`.
- Sets the bridge files to `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.kt"…`.
- Calls `collectKotlinFiles(req.ownerDir)`.
- Calls `collectUserNativeFiles(req.ownerDir, allKotlinFiles, ".kt", isKotlinTestPath)`.
- Returns nothing (`undefined`) if the has gradle manifest is missing and the bridge files' length is missing and the user kt files' length is missing.
- Awaits `policyLintStageFailure(req.ownerDir, "kotlin")`.
- Returns the policy failure if the policy failure exists.
- Sets the gradle exe to `findGradleExecutable(req.ownerDir)` when the has gradle manifest exists, otherwise nothing (`undefined`).
- Calls `findBinaryIn("kotlinc")`.
- If the gradle exe is missing and the kotlinc exe is missing, delegates to `nativeMissingToolOutcome("Kotlin", "Install Gradle/kotlinc or add an executable ./gradl…`.
- Awaits `fingerprintKotlin(req.ownerDir)`.
- Calls `kotlinInputFingerprint(req.ownerDir, "types", "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "kotlin-types-v2",…`.
- Returns `{ ok: true, summary: "Kotlin targets pass policy lint and typecheck (cached)", detail: ""…` if the kept exists and `recall<boolean>(req.memory, kept)`.
- When the gradle exe exists:
  - Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["compileKotlin"], cwd: req.ownerDir, okSu…`.
  - Returns the response if the response's ok is missing.
- Otherwise:
  - When the kotlinc exe exists and `bridgeFiles.length` or `userKtFiles.length`:
    - Calls `ensureKotlinSerializableStub(req.root)`.
    - Calls `path.join(cacheDirectory(req.root), `kotlin-types-${digest(req.ownerDir).slice(0, 8)}.j…`.
    - Calls `fs.mkdirSync(path.dirname(outJar), { recursive: true })`.
    - Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, ...bridgeFiles, ...userKtFiles…`.
    - Returns the response if the response's ok is missing.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Kotlin targets pass policy lint and typecheck", detail: "", cacheab…`.

*Source: [kotlin.ts:699–754](../../../../../packages/vibestack/src/targets/kotlin.ts#L699-L754)*

### `buildKotlinReplayMain(spec)`

*Takes `spec` (`NativeModuleSpec`); returns `string`.*

Sets the spec ty to ``${spec.pascalName}Spec``, sets the by call to ", by" when `spec.senderType`, otherwise "", sets the next state to "nextRes.state" when `spec.hasOutput`, otherwise "nextRes", and delegates to `[ "package vibestack.gen", "", "import java.io.File", "", "fun main() {", ' val tracePa…`.

*Source: [kotlin.ts:756–807](../../../../../packages/vibestack/src/targets/kotlin.ts#L756-L807)*

### `replayKotlinOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinaryIn("kotlinc")`.
- Calls `findBinaryIn("java")`.
- If the kotlinc exe is missing or the java exe is missing, delegates to `nativeMissingToolOutcome("Kotlin", "Install kotlinc and Java (JDK 17+) to run Kotlin tr…`.
- Awaits `prepareNativeReplayContext({ req, langLabel: "Kotlin", cacheTag: "kotlin-replay", bridg…`.
- Returns the prep's immediate if `"immediate" in prep`.
- Calls `path.join(prep.workDir, "ReplayMain.kt")`.
- Calls `path.join(prep.workDir, "replay.jar")`.
- Calls `ensureKotlinSerializableStub(req.root)`.
- Calls `writeWhole(mainPath, buildKotlinReplayMain(prep.spec))`.
- Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, prep.bridgeFile, mainPath, "-i…`.
- Returns the comp if the comp's ok is missing.
- Delegates to `executeNativeReplayBinary({ req, exe: javaExe, args: ["-jar", jarPath], cwd: prep.workD…`.

*Source: [kotlin.ts:809–850](../../../../../packages/vibestack/src/targets/kotlin.ts#L809-L850)*

### `testKotlinOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `req.owner.testCommand`, delegates to `runOwnerCustomTestCommand(req, "Kotlin")`.
- Calls `KOTLIN_MANIFESTS.some((m) => fs.existsSync(path.join(req.ownerDir, m)))`.
- Calls `path.join(req.ownerDir, "gen", "test")`.
- Sets the gen tests to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns nothing (`undefined`) if the has gradle manifest is missing and the gen tests' length is missing.
- Sets the gradle exe to `findGradleExecutable(req.ownerDir)` when the has gradle manifest exists, otherwise nothing (`undefined`).
- Calls `findBinaryIn("kotlinc")`.
- Calls `findBinaryIn("java")`.
- If the gradle exe is missing and the kotlinc exe is missing or the java exe is missing, delegates to `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.
- Awaits `fingerprintKotlin(req.ownerDir)`.
- Calls `kotlinInputFingerprint(req.ownerDir, "tests", req.mode)`.
- Sets the kept to whether the request's fresh is missing and `inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "kot…`.
- Returns `{ ok: true, summary: "Kotlin tests pass (cached)", detail: "", cacheable: true }` if the kept exists and `recall<boolean>(req.memory, kept)`.
- When the gradle exe exists:
  - Calls `cleanStaleGradleJunitXml(req.ownerDir)`.
  - Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["test"], cwd: req.ownerDir, okSummary: "K…`.
  - If `res.ok` and the kept exists, calls `store(req.memory, kept, true)`.
  - Returns the response.
- When the kotlinc exe exists and the java exe exists and `genTests.length`:
  - Calls `ensureKotlinSerializableStub(req.root)`.
  - Calls `path.join(cacheDirectory(req.root), `kotlin-selftests-${digest(req.ownerDir).slice(0, 8…`.
  - Calls `fs.mkdirSync(workDir, { recursive: true })`.
  - Delegates to `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
- Delegates to `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.

*Source: [kotlin.ts:852–923](../../../../../packages/vibestack/src/targets/kotlin.ts#L852-L923)*

### `kotlinTarget`

*Returns `TargetBackend`.*

Sets the kotlin target to `{ id: "kotlin", label: "Kotlin", mode: "native-core", extensions: KOTLIN_EXTENSIONS…`.

*Source: [kotlin.ts:925–941](../../../../../packages/vibestack/src/targets/kotlin.ts#L925-L941)*
