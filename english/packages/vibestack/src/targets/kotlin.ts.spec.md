# kotlin.ts

*Source: [packages/vibestack/src/targets/kotlin.ts](../../../../../packages/vibestack/src/targets/kotlin.ts) · TypeScript · rev `ef1109f90c0b`*

## Overview

```mermaid
flowchart LR
    emitKtRecordJsonHelpers["emitKtRecordJsonHelpers"]
    ktEncodeExpr["ktEncodeExpr"]
    ktIdent["ktIdent"]
    ktDecodeExpr["ktDecodeExpr"]
    emitKtEventEncDec["emitKtEventEncDec"]
    emitKotlinModule["emitKotlinModule"]
    kotlinExprDialect["kotlinExprDialect"]
    ktTypeStr["ktTypeStr"]
    emitKtStdlibJsonCodec["emitKtStdlibJsonCodec"]
    collectKotlinFiles["collectKotlinFiles"]
    isKotlinFile["isKotlinFile"]
    kotlinFastStamps["kotlinFastStamps"]
    kotlinInputFingerprint["kotlinInputFingerprint"]
    fingerprintKotlin["fingerprintKotlin"]
    findGradleExecutable["findGradleExecutable"]
    typecheckKotlinOwner["typecheckKotlinOwner"]
    isKotlinTestPath["isKotlinTestPath"]
    ensureKotlinSerializableStub["ensureKotlinSerializableStub"]
    replayKotlinOwner["replayKotlinOwner"]
    buildKotlinReplayMain["buildKotlinReplayMain"]
    testKotlinOwner["testKotlinOwner"]
    cleanStaleGradleJunitXml["cleanStaleGradleJunitXml"]
    emitKtRecordJsonHelpers --> ktEncodeExpr
    emitKtRecordJsonHelpers --> ktIdent
    emitKtRecordJsonHelpers --> ktDecodeExpr
    emitKtEventEncDec --> ktIdent
    emitKtEventEncDec --> ktDecodeExpr
    emitKotlinModule --> kotlinExprDialect
    emitKotlinModule --> ktTypeStr
    emitKotlinModule --> emitKtStdlibJsonCodec
    emitKotlinModule --> ktIdent
    emitKotlinModule --> ktDecodeExpr
    emitKotlinModule --> emitKtRecordJsonHelpers
    collectKotlinFiles --> isKotlinFile
    kotlinFastStamps --> collectKotlinFiles
    kotlinInputFingerprint --> collectKotlinFiles
    fingerprintKotlin --> findGradleExecutable
    typecheckKotlinOwner --> collectKotlinFiles
    typecheckKotlinOwner --> isKotlinTestPath
    typecheckKotlinOwner --> fingerprintKotlin
    typecheckKotlinOwner --> kotlinInputFingerprint
    typecheckKotlinOwner --> ensureKotlinSerializableStub
    replayKotlinOwner --> ensureKotlinSerializableStub
    replayKotlinOwner --> buildKotlinReplayMain
    testKotlinOwner --> fingerprintKotlin
    testKotlinOwner --> kotlinInputFingerprint
    testKotlinOwner --> cleanStaleGradleJunitXml
    testKotlinOwner --> ensureKotlinSerializableStub
```

## Behavior

### `ktIdent(name)`

*Takes `name` (text); returns text.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")`, sets the safe to ``_${clean}`` when `/^[0-9]/.test(clean)`, otherwise clean || "_item, and returns `KOTLIN_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [kotlin.ts:57–61](../../../../../packages/vibestack/src/targets/kotlin.ts#L57-L61)*

### `ktTypeStr(t)`

*Takes `t` (`NativeType`); returns text.*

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
- **`strLit(v)`** — Serializes `v` to JSON.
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

*Takes `t` (`NativeType`) and `expr` (text); returns text.*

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

*Takes `t` (`NativeType`) and `expr` (text); returns text.*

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

*Takes `r` (`NativeRecordDef`); returns list of text.*

Transforms each item of the r's fields, transforms each item of the r's fields, and returns `[ ` private fun _encode_${r.name}(v: ${r.name}): String = listOf(${encFields.join(", ")})…`.

*Source: [kotlin.ts:157–170](../../../../../packages/vibestack/src/targets/kotlin.ts#L157-L170)*

### `emitKtStdlibJsonCodec()`

*Returns list of text.*

Returns `[ " private fun _jsonStr(s: String): String {", ' val sb = StringBuilder("\\"")', " for (…`.

*Source: [kotlin.ts:172–306](../../../../../packages/vibestack/src/targets/kotlin.ts#L172-L306)*

### `emitKtEventEncDec(spec, eventTy)`

*Takes `spec` (`NativeModuleSpec`) and `eventTy` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["emitKtEventEncDec"])
    s2["Set lines"]
    s1 --> s2
    s3["For each t in spec.transitions"]
    s2 --> s3
    s4{"the spec's transitions length is missing?"}
    s3 --> s4
    s5["Appends ${eventTy}.Noop - {\\type\\:\\noop\…"]
    s4 -- "Yes" --> s5
    s6["Appends } to lines"]
    s4 --> s6
    s7["For each t in spec.transitions"]
    s6 --> s7
    s8["Appends else - null to lines"]
    s7 --> s8
    s9(["Return lines"])
    s8 --> s9
```

- Sets the lines to `[ ` fun encodeEvent(event: ${eventTy}): String = when (event) {`, ]`.
- Walks through each `t` in the spec's transitions:
  - Sets the v name to its pascal name.
  - When `t.params.length`:
    - Sets the pairs to `[ `"type" to _jsonStr(${JSON.stringify(t.name)})`, ...t.params.map((p) => `${JSON.s…`.
    - Appends whether `` is ${eventTy}.${vName} -` exceeds `listOf(${pairs.join(", ")}).${K…` to the lines.
  - Otherwise:
    - Appends whether `` ${eventTy}.${vName} -` exceeds `"{\\"type\\":\${_jsonStr(${JSON.st…` to the lines.
- If the spec's transitions length is missing, appends whether `` ${eventTy}.Noop -` exceeds "{\\"type\\":\\"noop\\"}"` to the lines.
- Appends " }" to the lines.
- Walks through each `t` in the spec's transitions:
  - Sets the v name to its pascal name.
  - When `t.params.length`:
    - Joins `t.params.map((p: NativeField) => `${ktIdent(p.name)} = ${ktDecodeExpr(p.type, `obj[${JSON.stringify(p.name)}]`)}`)` with ", ".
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
- Walks through each `e` in the spec's enums:
  - Appends "@Serializable" to the lines.
- Walks through each `u` in the spec's tagged unions:
  - Appends "@Serializable" to the lines.
  - Walks through each `v` in its variants:
    - Calls `toNativePascal(v.name)`.
    - When `v.fields.length`:
      - Appends `` @Serializable data class ${vn}(${v.fields.map((f) => `val…` to the lines.
    - Otherwise:
      - Appends `` @Serializable data object ${vn} : ${u.name}`` to the lines.
  - Appends "}" to the lines.
- Walks through each `r` in the spec's records:
  - Appends "@Serializable" to the lines.
- Appends "@Serializable" to the lines.
- When the spec's transitions length is missing:
  - Appends `` @Serializable data object Noop : ${eventTy}`` to the lines.
- Otherwise:
  - Walks through each `t` in the spec's transitions:
    - When `t.params.length`:
      - Appends `` @Serializable data class ${t.pascalName}(${t.params.map((…` to the lines.
    - Otherwise:
      - Appends `` @Serializable data object ${t.pascalName} : ${eventTy}`` to the lines.
- Appends "}" to the lines.
- Appends ``object ${specTy} {`` to the lines.
- Appends `...emitKtStdlibJsonCodec()` to the lines.
- Walks through each `u` in the spec's tagged unions:
  - Appends `` private fun _encode_${u.name}(v: ${u.name}): String = whe…` to the lines.
  - Walks through each `v` in its variants:
    - Calls `toNativePascal(v.name)`.
    - When `v.fields.length`:
      - Sets the pairs to `[ `"tag" to _jsonStr(${JSON.stringify(v.name)})`, ...v.fields.map((f) => `${JSON.st…`.
      - Appends whether `` is ${u.name}.${vn} -` exceeds `listOf(${pairs.join(", ")}).${KT_JO…` to the lines.
    - Otherwise:
      - Appends whether `` ${u.name}.${vn} -` exceeds `"{\\"tag\\":\${_jsonStr(${JSON.stringi…` to the lines.
  - Appends " }" to the lines.
  - Walks through each `v` in its variants:
    - Calls `toNativePascal(v.name)`.
    - When `v.fields.length`:
      - Joins `v.fields.map((f) => `${ktIdent(f.name)} = ${ktDecodeExpr(f.type, `obj[${JSON.stringify(f.name)}]`)}`)` with ", ".
      - Appends whether `` ${JSON.stringify(v.name)} -` exceeds `${u.name}.${vn}(${args})`` to the lines.
    - Otherwise:
      - Appends whether `` ${JSON.stringify(v.name)} -` exceeds `${u.name}.${vn}`` to the lines.
  - Appends " else -> null" to the lines.
- Walks through each `r` in the spec's records:
  - Appends `...emitKtRecordJsonHelpers(r)` to the lines.
- Walks through each `h` in the spec's helpers:
  - Sets the locals to `new Map(h.params.map((p) => [p.name, ktIdent(p.name)]))`.
  - Joins `h.params.map((p) => `${ktIdent(p.name)}: ${ktTypeStr(p.type)}`)` with ", ".
  - Appends `` fun ${ktIdent(h.name)}(${paramsStr}): ${ktTypeStr(h.resul…` to the lines.
- If `spec.initialExpr`, appends `` fun initial(): ${stateTy} = ${translateNativeExpr(spec.in…` to the lines.
- Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)`.
- Appends `` fun inv(state: ${stateTy}): Boolean = ${invChecks.length …` to the lines.
- Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)`.
- Appends `` fun stepInv(prev: ${stateTy}, next: ${stateTy}): Boolean …` to the lines.
- Appends `` fun enabled(state: ${stateTy}, event: ${eventTy}${senderD…` to the lines.
- Walks through each `t` in the spec's transitions:
  - Sets the pattern to ``is ${eventTy}.${t.pascalName}`` when `t.params.length`, otherwise ``${eventTy}.${t.pascalName}``.
  - When `t.guardExpr`:
    - Sets the locals to `new Map<string, string>()`.
    - Saves `t.guardParams[0] ?? t.stateParam` in the locals.
    - Walks through each `p` in its parameters:
      - Updates `Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals``.
    - If `t.hasSender`, saves the sender (`SENDER`) in the locals.
    - Appends whether `` ${pattern} -` exceeds `${translateNativeExpr(t.guardExpr, spec, di…` to the lines.
  - Otherwise:
    - Appends whether `` ${pattern} -` exceeds `true`` to the lines.
- If the spec's transitions length is missing, appends whether `` ${eventTy}.Noop -` exceeds `false`` to the lines.
- Appends " }" to the lines.
- Appends `` fun step(state: ${stateTy}, event: ${eventTy}${senderDecl…` to the lines.
- Walks through each `t` in the spec's transitions:
  - Sets the pattern to ``is ${eventTy}.${t.pascalName}`` when `t.params.length`, otherwise ``${eventTy}.${t.pascalName}``.
  - When `t.bodyExpr`:
    - Sets the locals to `new Map<string, string>([[t.stateParam, "state"]])`.
    - Walks through each `p` in its parameters:
      - Updates `Stores `p.name` → ``event.${ktIdent(p.name)}`` in `locals``.
    - If `t.hasSender`, saves the sender (`SENDER`) in the locals.
    - Appends whether `` ${pattern} -` exceeds `${translateNativeExpr(t.bodyExpr, spec, dia…` to the lines.
  - Otherwise:
    - Appends whether `` ${pattern} -` exceeds `${spec.hasOutput && spec.stepOutTypeName ? …` to the lines.
- If the spec's transitions length is missing, appends whether `` ${eventTy}.Noop -` exceeds `${spec.hasOutput && spec.stepOutTypeNa…` to the lines.
- Appends " }" to the lines.
- Sets the state type node to the spec's state type (falling back to a `"named"` record with `name` and `target`).
- Appends `` fun encodeState(state: ${stateTy}): String = ${ktEncodeEx…` to the lines.
- Sets the test lines to `[ `// GENERATED from ${spec.source}; do not edit.`, "package vibestack.gen", "", `c…`.
- Sets the bridge path to ``${spec.pascalName}Bridge.kt``.
- Sets the test path to ``test/${spec.pascalName}Test.kt``.
- Joins `lines` with "\n".
- Joins `testLines` with "\n".
- Returns an object containing `bridgePath`, `testPath`, `files`, `path`, and `content`.

*Source: [kotlin.ts:355–597](../../../../../packages/vibestack/src/targets/kotlin.ts#L355-L597)*

### `emitKotlinOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

Returns an object containing `files` and `model`.

*Source: [kotlin.ts:599–601](../../../../../packages/vibestack/src/targets/kotlin.ts#L599-L601)*

### `isKotlinFile(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name ends with ".kt" or the name ends with ".kts" or the name is "build.gradle" or the name is `"set…`.

*Source: [kotlin.ts:609–614](../../../../../packages/vibestack/src/targets/kotlin.ts#L609-L614)*

### `collectKotlinFiles(dir)`

*Takes `dir` (text); returns list of text.*

Delegates to `collectOwnerFiles(dir, KOTLIN_SKIP_DIRS, isKotlinFile)`.

*Source: [kotlin.ts:616–618](../../../../../packages/vibestack/src/targets/kotlin.ts#L616-L618)*

### `findGradleExecutable(ownerDir)`

*Takes `ownerDir` (text); returns optional text.*

- Builds a temporary path alongside the destination.
- When `fs.existsSync(wrapper)`:
  - Tries the following:
    - Calls `fs.accessSync(wrapper, fs.constants.X_OK)`.
    - Returns the wrapper.
    On failure: handles it with ``.
- Delegates to `findBinaryIn("gradle")`.

*Source: [kotlin.ts:620–631](../../../../../packages/vibestack/src/targets/kotlin.ts#L620-L631)*

### `kotlinFastStamps(root, ownerDir, clock?)`

*Takes `root` (text), `ownerDir` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

Delegates to `computeOwnerFastStamps( root, collectKotlinFiles(ownerDir), clock, [ { name: "gradle", …`.

*Source: [kotlin.ts:633–644](../../../../../packages/vibestack/src/targets/kotlin.ts#L633-L644)*

### `kotlinInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (text), `kind` ("types", "tests", or "driver"), and `mode` (`TestProfile`); returns optional text.*

Delegates to `computeOwnerFingerprint(ownerDir, collectKotlinFiles(ownerDir), "kotlin-v1", kind, mode)`.

*Source: [kotlin.ts:646–648](../../../../../packages/vibestack/src/targets/kotlin.ts#L646-L648)*

### `fingerprintKotlin(ownerDir)`

*Takes `ownerDir` (text); asynchronously returns `TargetFingerprint`.*

```mermaid
flowchart TD
    s1(["fingerprintKotlin"])
    s2["Set working directory"]
    s1 --> s2
    s3["findGradleExecutable(ownerDir)"]
    s2 --> s3
    s4["concurrent"]
    s3 --> s4
    s5["Set extra"]
    s4 --> s5
    s6{"the kotlinc ver exists?"}
    s5 --> s6
    s7["extra.kotlinc = kotlincVer"]
    s6 -- "Yes" --> s7
    s8{"the java ver exists?"}
    s6 --> s8
    s9["extra.java = javaVer"]
    s8 -- "Yes" --> s9
    s10["For each m in [...KOTLIN_MANIFESTS, ...KOTLIN…"]
    s8 --> s10
    s11(["Return { id: kotlin, version: kotlincVer ?…"])
    s10 --> s11
```

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Calls `findGradleExecutable(ownerDir)`.
- Runs `probeToolVersion(gradleExe, ["--version"], cwd)` and `probeToolVersion(findBinaryIn("kotlinc"), ["-version"], cwd)` and `probeToolVersion(findBinaryIn("java"), ["-version"], cwd)` concurrently.
- Sets the extra to an empty object.
- If the kotlinc ver exists, updates `extra.kotlinc = kotlincVer`.
- If the java ver exists, updates `extra.java = javaVer`.
- Walks through each `m` in `[...KOTLIN_MANIFESTS, ...KOTLIN_LOCKFILES]`:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns an object containing `id`, `version`, and `extra`.

*Source: [kotlin.ts:650–666](../../../../../packages/vibestack/src/targets/kotlin.ts#L650-L666)*

### `ensureKotlinSerializableStub(root)`

*Takes `root` (text); returns text.*

Builds a temporary path alongside the destination, sets the content to package kotlinx.serialization\n@Target(AnnotationTarget.CLASS)\nannotation class S…, if `!fs.existsSync(stubFile)`, calls `writeWhole(stubFile, content)`, and returns the stub file.

*Source: [kotlin.ts:668–673](../../../../../packages/vibestack/src/targets/kotlin.ts#L668-L673)*

### `isKotlinTestPath(relPosixPath)`

*Takes `relPosixPath` (text); returns yes/no flag.*

Returns whether `/(?:^|\/)(?:test|androidTest)\/.*\.kt$/.test(relPosixPath)` or `/Test\.kt$/.test(relPosixPa…`.

*Source: [kotlin.ts:675–677](../../../../../packages/vibestack/src/targets/kotlin.ts#L675-L677)*

### `cleanStaleGradleJunitXml(ownerDir)`

*Takes `ownerDir` (text).*

```mermaid
flowchart TD
    s1(["cleanStaleGradleJunitXml"])
    s2["Set dirs to check"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["For each dir in dirsToCheck"]
    s3 --> s4
```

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

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["typecheckKotlinOwner"])
    s2["Checks whether any item in KOTLIN_MANIFESTS m…"]
    s1 --> s2
    s3["Builds path from req.ownerDir / gen"]
    s2 --> s3
    s4["Set bridge files"]
    s3 --> s4
    s5["collectKotlinFiles(req.ownerDir)"]
    s4 --> s5
    s6["collectUserNativeFiles(req.ownerDir, allKotli…"]
    s5 --> s6
    s7{"the has gradle manifest is missing and the …?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["policyLintStageFailure(req.ownerDir, kotlin)"]
    s7 --> s9
    s10{"the policy failure exists?"}
    s9 --> s10
    s11["Return policyFailure"]
    s10 -- "Yes" --> s11
    s12["Set gradle exe"]
    s10 --> s12
    s13["findBinaryIn(kotlinc)"]
    s12 --> s13
    s14{"the gradle exe is missing and the kotlinc e…?"}
    s13 --> s14
    s15["nativeMissingToolOutcome(Kotlin, Install Gr…"]
    s14 -- "Yes" --> s15
    s16["fingerprintKotlin(req.ownerDir)"]
    s14 --> s16
    s17["kotlinInputFingerprint(req.ownerDir, types, n…"]
    s16 --> s17
    s18["Set kept"]
    s17 --> s18
    s19{"the kept exists and recallboolean(req.memor…?"}
    s18 --> s19
    s20["Return { ok: true, summary: Kotlin targets …"]
    s19 -- "Yes" --> s20
    s21{"the gradle exe exists?"}
    s19 --> s21
    s22["runNativeExecOutcome({ exe: gradleExe, args…"]
    s21 -- "Yes" --> s22
    s23{"the kept exists?"}
    s21 --> s23
    s24["store(req.memory, kept, true)"]
    s23 -- "Yes" --> s24
    s25(["Return { ok: true, summary: Kotlin targets…"])
    s23 --> s25
```

- Checks whether any item in the kotlin manifests (`KOTLIN_MANIFESTS`) satisfies `fs.existsSync(path.join(req.ownerDir, m))`.
- Builds a temporary path alongside the destination.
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
- Returns an object containing `ok`, `summary`, and `detail` if the kept exists and `recall<boolean>(req.memory, kept)`.
- When the gradle exe exists:
  - Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["compileKotlin"], cwd: req.ownerDir, okSu…`.
  - Returns the response if the response's ok is missing.
- Otherwise:
  - When the kotlinc exe exists and `bridgeFiles.length` or `userKtFiles.length`:
    - Calls `ensureKotlinSerializableStub(req.root)`.
    - Builds a temporary path alongside the destination.
    - Creates directory `path.dirname(outJar)`.
    - Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, ...bridgeFiles, ...userKtFiles…`.
    - Returns the response if the response's ok is missing.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns an object containing `ok`, `summary`, and `detail`.

*Source: [kotlin.ts:699–754](../../../../../packages/vibestack/src/targets/kotlin.ts#L699-L754)*

### `buildKotlinReplayMain(spec)`

*Takes `spec` (`NativeModuleSpec`); returns text.*

Sets the spec ty to ``${spec.pascalName}Spec``, sets the by call to ", by" when `spec.senderType`, otherwise "", sets the next state to "nextRes.state" when `spec.hasOutput`, otherwise "nextRes", and joins `[
    "package vibestack.gen",
    "",
    "import java.io.File",
    "",
    "fun main() {",
    '    val tracePath = System.getenv("VIBESTACK_REPLAY_TRACES") ?: error("missing VIBESTACK_REPLAY_TRACES")',
    '    val wireRoundtrip = System.getenv("VIBESTACK_WIRE_ROUNDTRIP") == "1"',
    "    val lines = File(tracePath).readLines().filter { it.isNotBlank() }",
    "    for ((lineNo, line) in lines.withIndex()) {",
    `        val obj = ${specTy}._parseJson(line) as? Map<*, *> ?: error("line \${lineNo + 1}: invalid trace JSON")`,
    '        val trace = obj["trace"] as? List<*> ?: error("line ${lineNo + 1}: missing trace array")',
    `        var current = ${specTy}.initial()`,
    `        check(${specTy}.inv(current)) { "line \${lineNo + 1}: initial state violates inv" }`,
    "        for ((idx, rawStep) in trace.withIndex()) {",
    '            val stepObj = rawStep as? Map<*, *> ?: error("step $idx: invalid step object")',
    '            val evObj = stepObj["event"] as? Map<*, *>',
    "            if (evObj != null) {",
    `                val ev = ${specTy}._decodeEventRaw(evObj) ?: error("step $idx: parseEvent failed")`,
    "                if (wireRoundtrip) {",
    `                    val enc = ${specTy}.encodeEvent(ev)`,
    `                    check(${specTy}.parseEvent(enc) == ev) { "step $idx: event wire roundtrip mismatch" }`,
    "                }",
    ...(spec.senderType
      ? [`                val by = ${specTy}._decodeSenderRaw(evObj["by"]) ?: error("step $idx: invalid sender")`]
      : []),
    `                check(${specTy}.enabled(current, ev${byCall})) { "step $idx: Kotlin enabled() returned false" }`,
    "                val before = current",
    `                val nextRes = ${specTy}.step(current, ev${byCall})`,
    `                current = ${nextState}`,
    `                check(${specTy}.inv(current)) { "step $idx: inv violated" }`,
    `                check(${specTy}.stepInv(before, current)) { "step $idx: stepInv violated" }`,
    "            }",
    '            val stRaw = stepObj["state"]',
    "            if (stRaw != null) {",
    `                val expected = ${specTy}._decodeStateRaw(stRaw) ?: error("step $idx: parseState failed")`,
    '                check(current == expected) { "step $idx: state mismatch Kotlin=$current vs Quint=$expected" }',
    "                if (wireRoundtrip) {",
    `                    val enc = ${specTy}.encodeState(current)`,
    `                    check(${specTy}.parseState(enc) == current) { "step $idx: state wire roundtrip mismatch" }`,
    "                }",
    "            }",
    "        }",
    "    }",
    "}",
    "",
  ]` with "\n".

*Source: [kotlin.ts:756–807](../../../../../packages/vibestack/src/targets/kotlin.ts#L756-L807)*

### `replayKotlinOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

```mermaid
flowchart TD
    s1(["replayKotlinOwner"])
    s2["findBinaryIn(kotlinc)"]
    s1 --> s2
    s3["findBinaryIn(java)"]
    s2 --> s3
    s4{"the kotlinc exe is missing or the java exe …?"}
    s3 --> s4
    s5["nativeMissingToolOutcome(Kotlin, Install ko…"]
    s4 -- "Yes" --> s5
    s6["prepareNativeReplayContext({ req, langLabel: …"]
    s4 --> s6
    s7{"immediate in prep?"}
    s6 --> s7
    s8["Return prep.immediate"]
    s7 -- "Yes" --> s8
    s9["Builds path from prep.workDir / ReplayMain.kt"]
    s7 --> s9
    s10["Builds path from prep.workDir / replay.jar"]
    s9 --> s10
    s11["ensureKotlinSerializableStub(req.root)"]
    s10 --> s11
    s12["writeWhole(mainPath, buildKotlinReplayMain(pr…"]
    s11 --> s12
    s13["runNativeExecOutcome({ exe: kotlincExe, args:…"]
    s12 --> s13
    s14{"the comp's ok is missing?"}
    s13 --> s14
    s15["Return comp"]
    s14 -- "Yes" --> s15
    s16["executeNativeReplayBinary({ req, exe: javaExe…"]
    s14 --> s16
```

- Calls `findBinaryIn("kotlinc")`.
- Calls `findBinaryIn("java")`.
- If the kotlinc exe is missing or the java exe is missing, delegates to `nativeMissingToolOutcome("Kotlin", "Install kotlinc and Java (JDK 17+) to run Kotlin tr…`.
- Awaits `prepareNativeReplayContext({ req, langLabel: "Kotlin", cacheTag: "kotlin-replay", bridg…`.
- Returns the prep's immediate if `"immediate" in prep`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Calls `ensureKotlinSerializableStub(req.root)`.
- Calls `writeWhole(mainPath, buildKotlinReplayMain(prep.spec))`.
- Awaits `runNativeExecOutcome({ exe: kotlincExe, args: [stubFile, prep.bridgeFile, mainPath, "-i…`.
- Returns the comp if the comp's ok is missing.
- Delegates to `executeNativeReplayBinary({ req, exe: javaExe, args: ["-jar", jarPath], cwd: prep.workD…`.

*Source: [kotlin.ts:809–850](../../../../../packages/vibestack/src/targets/kotlin.ts#L809-L850)*

### `testKotlinOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["testKotlinOwner"])
    s2{"req.owner.testCommand?"}
    s1 --> s2
    s3["runOwnerCustomTestCommand(req, Kotlin)"]
    s2 -- "Yes" --> s3
    s4["Checks whether any item in KOTLIN_MANIFESTS m…"]
    s2 --> s4
    s5["Builds path from req.ownerDir / gen / test"]
    s4 --> s5
    s6["Set gen tests"]
    s5 --> s6
    s7{"the has gradle manifest is missing and the …?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["Set gradle exe"]
    s7 --> s9
    s10["findBinaryIn(kotlinc)"]
    s9 --> s10
    s11["findBinaryIn(java)"]
    s10 --> s11
    s12{"the gradle exe is missing and the kotlinc e…?"}
    s11 --> s12
    s13["nativeMissingToolOutcome(Kotlin, Install Gr…"]
    s12 -- "Yes" --> s13
    s14["fingerprintKotlin(req.ownerDir)"]
    s12 --> s14
    s15["kotlinInputFingerprint(req.ownerDir, tests, r…"]
    s14 --> s15
    s16["Set kept"]
    s15 --> s16
    s17{"the kept exists and recallboolean(req.memor…?"}
    s16 --> s17
    s18["Return { ok: true, summary: Kotlin tests pa…"]
    s17 -- "Yes" --> s18
    s19{"the gradle exe exists?"}
    s17 --> s19
    s20["cleanStaleGradleJunitXml(req.ownerDir)"]
    s19 -- "Yes" --> s20
    s21{"the kotlinc exe exists and the java exe exi…?"}
    s19 --> s21
    s22["ensureKotlinSerializableStub(req.root)"]
    s21 -- "Yes" --> s22
    s23["nativeMissingToolOutcome(Kotlin, Install Grad…"]
    s21 --> s23
```

- If `req.owner.testCommand`, delegates to `runOwnerCustomTestCommand(req, "Kotlin")`.
- Checks whether any item in the kotlin manifests (`KOTLIN_MANIFESTS`) satisfies `fs.existsSync(path.join(req.ownerDir, m))`.
- Builds a temporary path alongside the destination.
- Sets the gen tests to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns nothing (`undefined`) if the has gradle manifest is missing and the gen tests' length is missing.
- Sets the gradle exe to `findGradleExecutable(req.ownerDir)` when the has gradle manifest exists, otherwise nothing (`undefined`).
- Calls `findBinaryIn("kotlinc")`.
- Calls `findBinaryIn("java")`.
- If the gradle exe is missing and the kotlinc exe is missing or the java exe is missing, delegates to `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.
- Awaits `fingerprintKotlin(req.ownerDir)`.
- Calls `kotlinInputFingerprint(req.ownerDir, "tests", req.mode)`.
- Sets the kept to whether the request's fresh is missing and `inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "kot…`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the kept exists and `recall<boolean>(req.memory, kept)`.
- When the gradle exe exists:
  - Calls `cleanStaleGradleJunitXml(req.ownerDir)`.
  - Awaits `runNativeExecOutcome({ exe: gradleExe, args: ["test"], cwd: req.ownerDir, okSummary: "K…`.
  - If `res.ok` and the kept exists, calls `store(req.memory, kept, true)`.
  - Returns the response.
- When the kotlinc exe exists and the java exe exists and `genTests.length`:
  - Calls `ensureKotlinSerializableStub(req.root)`.
  - Builds a temporary path alongside the destination.
  - Creates directory `workDir`.
  - Delegates to `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
- Delegates to `nativeMissingToolOutcome("Kotlin", "Install Gradle or kotlinc + JDK, or set owner testC…`.

*Source: [kotlin.ts:852–923](../../../../../packages/vibestack/src/targets/kotlin.ts#L852-L923)*

### `kotlinTarget`

| Key | Value |
| :--- | :--- |
| `id` | "kotlin" |
| `label` | "Kotlin" |
| `mode` | "native-core" |
| `extensions` | KOTLIN_EXTENSIONS |
| `manifestFiles` | KOTLIN_MANIFESTS |
| `lockFiles` | KOTLIN_LOCKFILES |
| `ignoreDirs` | KOTLIN_IGNORE_DIRS |
| `emitOwner` | emitKotlinOwner |
| `replay` | replayKotlinOwner |
| `typecheck` | typecheckKotlinOwner |
| `runTests` | testKotlinOwner |
| `fingerprint` | fingerprintKotlin |
| `fastStamps` | kotlinFastStamps |
| `inputFingerprint` | kotlinInputFingerprint |
| `isTestFile` | isKotlinTestPath |

*Source: [kotlin.ts:925–941](../../../../../packages/vibestack/src/targets/kotlin.ts#L925-L941)*
