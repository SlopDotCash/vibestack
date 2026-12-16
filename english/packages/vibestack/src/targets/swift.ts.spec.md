# swift.ts

*Source: [packages/vibestack/src/targets/swift.ts](../../../../../packages/vibestack/src/targets/swift.ts) · TypeScript · rev `3a52175cc217`*

## Types & Contracts

- **`NativeType`** *(type)* — | { readonly kind: "bool" } | { readonly kind: "int64"; readonly numericKind?: string } | { readonly kind: "string" } |… · [swift.ts:32–39](../../../../../packages/vibestack/src/targets/swift.ts#L32-L39)
- **`NativeField`** *(interface)* — readonly `name: string`, readonly `type: NativeType` · [swift.ts:63–66](../../../../../packages/vibestack/src/targets/swift.ts#L63-L66)
- **`NativeEnumDef`** *(interface)* — readonly `name: string`, readonly `variants: readonly string[]` · [swift.ts:68–71](../../../../../packages/vibestack/src/targets/swift.ts#L68-L71)
- **`NativeTaggedVariant`** *(interface)* — readonly `name: string`, readonly `fields: readonly NativeField[]` · [swift.ts:73–76](../../../../../packages/vibestack/src/targets/swift.ts#L73-L76)
- **`NativeTaggedUnionDef`** *(interface)* — readonly `name: string`, readonly `variants: readonly NativeTaggedVariant[]` · [swift.ts:78–81](../../../../../packages/vibestack/src/targets/swift.ts#L78-L81)
- **`NativeRecordDef`** *(interface)* — readonly `name: string`, readonly `fields: readonly NativeField[]` · [swift.ts:83–86](../../../../../packages/vibestack/src/targets/swift.ts#L83-L86)
- **`NativeTransitionSpec`** *(interface)* — readonly `name: string`, readonly `pascalName: string`, readonly `camelName: string`, readonly `stateParam: string`, readonly `params: readonly NativeField[]`, readonly `hasSender: boolean`, readonly `guardName?: string`, readonly `guardExpr?: Json`, readonly `guardParams: readonly string[]`, readonly `bodyExpr?: Json`, readonly `originRule?: string` · [swift.ts:88–100](../../../../../packages/vibestack/src/targets/swift.ts#L88-L100)
- **`NativeRuleSpec`** *(interface)* — readonly `name: string`, readonly `params: readonly string[]`, readonly `expr: Json`, readonly `citation: string` · [swift.ts:102–107](../../../../../packages/vibestack/src/targets/swift.ts#L102-L107)
- **`NativeHelperSpec`** *(interface)* — readonly `name: string`, readonly `params: readonly NativeField[]`, readonly `result: NativeType`, readonly `expr: Json` · [swift.ts:109–114](../../../../../packages/vibestack/src/targets/swift.ts#L109-L114)
- **`NativeModuleSpec`** *(interface)* — readonly `moduleName: string`, readonly `pascalName: string`, readonly `source: string`, readonly `enums: readonly NativeEnumDef[]`, readonly `taggedUnions: readonly NativeTaggedUnionDef[]`, readonly `records: readonly NativeRecordDef[]`, readonly `variantToEnum: ReadonlyMap<string, { readonly enumName: string; readonly variant: stri…`, readonly `recordsByFieldKey: ReadonlyMap<string, NativeRecordDef>`, readonly `stateTypeName?: string`, readonly `stateType?: NativeType`, readonly `initialExpr?: Json`, readonly `senderType?: NativeType`, readonly `hasOutput: boolean`, readonly `stepOutTypeName?: string`, readonly `outputElemType?: NativeType`, readonly `transitions: readonly NativeTransitionSpec[]`, readonly `invariants: readonly NativeRuleSpec[]`, readonly `stepInvariants: readonly NativeRuleSpec[]`, readonly `helpers: readonly NativeHelperSpec[]` · [swift.ts:116–136](../../../../../packages/vibestack/src/targets/swift.ts#L116-L136)
- **`NativeExprDialect`** *(interface)* — readonly `boolLit: (v: boolean) => string`, readonly `intLit: (v: string) => string`, readonly `strLit: (v: string) => string`, readonly `ident: (name: string) => string`, readonly `enumRef: (enumName: string, variant: string) => string`, readonly `taggedCtor: (unionName: string, variant: string, fields: readonly { readonly name: …`, readonly `recordCtor: (recordName: string, fields: readonly { readonly name: string; readonly…`, readonly `recordUpdate: (baseExpr: string, updates: readonly { readonly name: string; readonly …`, readonly `fieldAccess: (baseExpr: string, fieldName: string) => string`, readonly `listLit: (elems: readonly string[]) => string`, readonly `setLit: (elems: readonly string[]) => string`, readonly `mapLit: (entries: readonly [string, string][]) => string`, readonly `letExpr: (name: string, valExpr: string, bodyExpr: string) => string`, readonly `iteExpr: (cond: string, thenExpr: string, elseExpr: string) => string`, readonly `notExpr: (a: string) => string`, readonly `listAppend: (list: string, item: string) => string`, readonly `listConcat: (a: string, b: string) => string`, readonly `listLength: (list: string) => string`, readonly `setSize: (s: string) => string`, readonly `contains: (coll: string, item: string, isMapKeys: boolean) => string`, readonly `mapPut: (map: string, key: string, val: string) => string`, readonly `mapGet: (map: string, key: string) => string`, readonly `mapKeys: (map: string) => string`, readonly `setUnion: (a: string, b: string) => string`, readonly `setIntersect: (a: string, b: string) => string`, readonly `setExclude: (a: string, b: string) => string`, readonly `callHelper: (name: string, args: readonly string[]) => string` · [swift.ts:138–166](../../../../../packages/vibestack/src/targets/swift.ts#L138-L166)

## Behavior

### `NATIVE_INT_BOUNDS`

*Returns `Readonly<Record<string, readonly [bigint, bigint]>>`.*

Computes `NATIVE_INT_BOUNDS` as `{ U8: [0n, 255n], I8: [-128n, 127n], U16: [0n, 65_535n], I16: [-32_768n, 32_767n], …`.

*Source: [swift.ts:44–57](../../../../../packages/vibestack/src/targets/swift.ts#L44-L57)*

### `nativeIntBounds(numericKind?)`

*Takes `numericKind: string`; returns `readonly [bigint, bigint] | undefined`.*

Returns `numericKind ? NATIVE_INT_BOUNDS[numericKind] : undefined`.

*Source: [swift.ts:59–61](../../../../../packages/vibestack/src/targets/swift.ts#L59-L61)*

### `toNativePascal(name)`

*Takes `name: string`; returns `string`.*

Calls `name.split(/[^A-Za-z0-9]+/).filter(Boolean)` (as `parts`), returns `parts[0]` if `parts.length` is `1` and `/^[A-Z]/.test(parts[0]!)`, and returns `parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") || "Model"`.

*Source: [swift.ts:168–172](../../../../../packages/vibestack/src/targets/swift.ts#L168-L172)*

### `toNativeCamel(name)`

*Takes `name: string`; returns `string`.*

- Computes `stripped` as `name.startsWith("step_") ? name.slice(5) : name`.
- Calls `stripped.split(/[^A-Za-z0-9]+/).filter(Boolean)` (as `parts`).
- Returns `"action"` if `parts.length` is missing or false.
- Computes `head` as `parts[0]!.charAt(0).toLowerCase() + parts[0]!.slice(1)`.
- Calls `parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("")` (as `tail`).
- Returns `head + tail`.

*Source: [swift.ts:174–181](../../../../../packages/vibestack/src/targets/swift.ts#L174-L181)*

### `selectEmittableNativeModels(ctx)`

*Takes `ctx: EmitContext`; returns `{ name: string; spec: NonNullable<Spec | undefined>; model: NonNullable<Model | undefined>; }[]`.*

Computes `specsByName` as `new Map(ctx.specs.map((s) => [s.name, s]))`, then returns the result of `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…`.

*Source: [swift.ts:183–189](../../../../../packages/vibestack/src/targets/swift.ts#L183-L189)*

### `nativeMissingToolOutcome(label, installHint)`

*Takes `label: string`, `installHint: string`; returns `StageOutcome`.*

Calls `Boolean(process.env.CI)` (as `strict`), then returns `{ ok: !strict, summary: strict ? `${label} toolchain is not installed (required in CI)` :…`.

*Source: [swift.ts:191–201](../../../../../packages/vibestack/src/targets/swift.ts#L191-L201)*

### `deriveNativeNames(spec, typeStr, fallbackScalar)`

*Takes `spec: NativeModuleSpec`, `typeStr: (t: NativeType) => string`, `fallbackScalar: string`; returns `{ stateTy: string; eventTy: string; errorTy: string; specTy: string; bridgeTy: string; stepRetTy: string; }`.*

Computes `stateTy` as `spec.stateTypeName ?? (spec.stateType ? typeStr(spec.stateType) : fallbackScalar)`, then returns `{ stateTy, eventTy: `${spec.pascalName}Event`, errorTy: `${spec.pascalName}CoreError`, sp…`.

*Source: [swift.ts:203–213](../../../../../packages/vibestack/src/targets/swift.ts#L203-L213)*

### `formatRuleChecks(rules, paramBindings, spec, dialect)`

*Takes `rules: readonly NativeRuleSpec[]`, `paramBindings: readonly string[]`, `spec: NativeModuleSpec`, `dialect: NativeExprDialect`; returns `string[]`.*

Returns the result of `rules.map((rule) => { const pairs: [string, string][] = paramBindings.map((binding, idx…`.

*Source: [swift.ts:215–225](../../../../../packages/vibestack/src/targets/swift.ts#L215-L225)*

### `runNativeExecOutcome(opts)`

*Takes `opts: { readonly exe: string; readonly args: string[]…`; asynchronously returns `Promise<StageOutcome>`.*

Awaits `exec(opts.exe, opts.args, opts.cwd, opts.env ?? process.env, undefined, opts.signal)` (as `r`), computes `ok` as `r.status === 0 && !r.stopped`, calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`), and returns `{ ok, summary: ok ? opts.okSummary : opts.failSummary, detail: ok ? "" : (r.stopped ? `${…`.

*Source: [swift.ts:227–245](../../../../../packages/vibestack/src/targets/swift.ts#L227-L245)*

### `serializeExactJson(value, where)`

*Takes `where: string`; returns `string`.*

- **If** `value` is a bigint:
  - Throws `Error` if `value` is below `INT64_MIN` or `value` exceeds `INT64_MAX`.
  - Returns the result of `value.toString()`.
- **If** `value` is a number:
  - Throws `Error` (``${where}: non-finite number ${value}``) if `value` is not finite.
  - Returns the result of `String(value)`.
- If `value` is null or `value` is a boolean or `value` is a string, returns the result of `JSON.stringify(value)`.
- Returns ``[${value.map((item, idx) => serializeExactJson(item, `${where}[${idx}]`)).join(",")}]`` if `Array.isArray(value)`.
- **If** `value` is an object:
  - Computes `parts` as `[]`.
  - **For const [k, v] of Object.entries(value as Record<string, unknown>):**
    - If `v` is missing, reads `continue;`.
    - Calls `parts.push(`${JSON.stringify(k)}:${serializeExactJson(v, `${where}.${k}`)}`)`.
  - Returns ``{${parts.join(",")}}``.
- Returns `"null"`.

*Source: [swift.ts:247–273](../../../../../packages/vibestack/src/targets/swift.ts#L247-L273)*

### `parseExactNativeInt(raw, where)`

*Takes `where: string`; returns `bigint`.*

Returns `raw` if `raw` is a bigint, computes `text` as `typeof raw === "number" ? (Number.isInteger(raw) ? String(raw) : "") : (typeof raw …`, if `/^-?\d+$/.test(text)`, returns the result of `BigInt(text)`, and throws `Error`.

*Source: [swift.ts:275–282](../../../../../packages/vibestack/src/targets/swift.ts#L275-L282)*

### `validateNativeValueBounds(t, raw, spec, where)`

*Takes `t: NativeType`, `spec: NativeModuleSpec`, `where: string`.*

- Returns if `raw` is missing or `raw` is null.
- **If** `t.kind` is "int64":
  - Calls `parseExactNativeInt(raw, where)` (as `bi`).
  - Computes `bounds` as `nativeIntBounds(t.numericKind) ?? [INT64_MIN, INT64_MAX]`.
  - Throws `Error` if `bi` is below `bounds[0]` or `bi` exceeds `bounds[1]`.
  - Returns.
- **If** `t.kind` is "list" or `t.kind` is "set" and `Array.isArray(raw)`:
  - **For let i = 0; i < raw.length; i += 1:**
    - Calls `validateNativeValueBounds(t.elem, raw[i], spec, `${where}[${i}]`)`.
  - Returns.
- **If** `t.kind` is "map" and `raw` is an object and `!Array.isArray(raw)`:
  - **For const [k, v] of Object.entries(raw as Record<string, unknown>):**
    - Calls `validateNativeValueBounds(t.value, v, spec, `${where}[${k}]`)`.
  - Returns.
- **If** `t.kind` is "named" and `raw` is an object and `!Array.isArray(raw)`:
  - Computes `obj` as `raw`.
  - **If** `t.target` is "record":
    - Calls `spec.records.find((r) => r.name === t.name)` (as `rec`).
    - **If** `rec`:
      - **For const f of rec.fields:**
        - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${f.name}`)`.
  - **Otherwise:**
    - **If** `t.target` is "tagged":
      - Calls `spec.taggedUnions.find((u) => u.name === t.name)` (as `union`).
      - Computes `tag` as `typeof obj.tag === "string" ? obj.tag : undefined`.
      - Calls `union?.variants.find((v) => v.name === tag)` (as `variant`).
      - **If** `variant`:
        - **For const f of variant.fields:**
          - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${variant.name}.${f.name…`.

*Source: [swift.ts:284–331](../../../../../packages/vibestack/src/targets/swift.ts#L284-L331)*

### `validateNativeReplayTraces(spec, traces)`

*Takes `spec: NativeModuleSpec`, `traces: ReplayRequest["traces"]`.*

- Computes `transitionByName` as `new Map(spec.transitions.map((t) => [t.name, t]))`.
- **For let ti = 0; ti < traces.length; ti += 1:**
  - Computes `trace` as `traces[ti] ?? []`.
  - **For let si = 0; si < trace.length; si += 1:**
    - Computes `step` as `trace[si]`.
    - If `step.state` is present and `spec.stateType`, calls `validateNativeValueBounds(spec.stateType, step.state, spec, `trace[${ti}][${si}].state`)`.
    - Computes `ev` as `step.event`.
    - **If** `ev` and `ev.type` is a string:
      - Calls `transitionByName.get(ev.type)` (as `tr`).
      - **If** `tr`:
        - **For const p of tr.params:**
          - Calls `validateNativeValueBounds(p.type, ev[p.name], spec, `trace[${ti}][${si}].event.${p.name…`.

*Source: [swift.ts:333–353](../../../../../packages/vibestack/src/targets/swift.ts#L333-L353)*

### `prepareNativeReplayContext(opts)`

*Takes `opts: { readonly req: ReplayRequest; readonly langLab…`; asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | { readonly spec: NativeModuleSpec; readonly bridgeFile: string; readonly traceContent: string; readonly workDir: string; readonly t…`.*

- Computes `{ req, langLabel, cacheTag, bridgeExt, …` as `opts`.
- Calls `extractNativeModuleSpec(req.model.ir)` (as `spec`).
- Calls `path.join(req.ownerDir, "gen", `${spec.pascalName}Bridge.${bridgeExt}`)` (as `bridgeFile`).
- Returns `{ immediate: { ok: false, summary: `missing generated ${langLabel} bridge at ${bridgeFile…` if `!fs.existsSync(bridgeFile)`.
- Computes `traceContent` as `undefined`.
- **Tries the following:**
  - Calls `validateNativeReplayTraces(spec, req.traces)`.
  - Updates `traceContent = `${req.traces.map((trace, idx) => serializeExactJson({ modu…`.
  **If `error (error)` occurs:**
    - Returns `{ immediate: { ok: false, summary: `${langLabel} replay trace validation failed for ${req…`.
- Awaits `fingerprint(req.ownerDir)` (as `fp`).
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Awaits `entry(req.root, "action", `${cacheTag}:${relOwner}:${req.spec.name}`, { format: `${cach…` (as `kept`).
- Computes `okSummary` as ``generated ${langLabel} agrees with Quint on ${req.traces.length} traces${req.wireR…`.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }` if `recall<boolean>(req.memory, kept)`.
- Calls `path.join(cacheDirectory(req.root), `${cacheTag}-${spec.pascalName}-${digest(req.ownerD…` (as `workDir`).
- Calls `fs.mkdirSync(workDir, { recursive: true })`.
- Calls `path.join(workDir, "traces.jsonl")` (as `tracePath`).
- Calls `writeWhole(tracePath, traceContent)`.
- Returns `{ spec, bridgeFile, traceContent, workDir, tracePath, kept, okSummary }`.

*Source: [swift.ts:355–411](../../../../../packages/vibestack/src/targets/swift.ts#L355-L411)*

### `executeNativeReplayBinary(opts)`

*Takes `opts: { readonly req: ReplayRequest; readonly exe: st…`; asynchronously returns `Promise<StageOutcome>`.*

Awaits `runNativeExecOutcome({ exe: opts.exe, args: opts.args, cwd: opts.cwd, okSummary: opts.o…` (as `run`), if `run.ok`, calls `store(opts.req.memory, opts.kept, true)`, and returns `run`.

*Source: [swift.ts:413–438](../../../../../packages/vibestack/src/targets/swift.ts#L413-L438)*

### `runOwnerCustomTestCommand(req, label)`

*Takes `req: TestRequest`, `label: string`; asynchronously returns `Promise<StageOutcome>`.*

- Computes `cmd` as `req.owner.testCommand`.
- Computes `shell` as `process.platform === "win32" ? "cmd" : "/bin/sh"`.
- Computes `shellArgs` as `process.platform === "win32" ? ["/c", cmd] : ["-c", cmd]`.
- Awaits `exec(shell, shellArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)` (as `r`).
- Computes `ok` as `r.status === 0 && !r.stopped`.
- Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
- Returns `{ ok, summary: ok ? `${label} custom tests pass (${cmd})` : `${label} custom tests failed…`.

*Source: [swift.ts:440–456](../../../../../packages/vibestack/src/targets/swift.ts#L440-L456)*

### `fieldSignatureKey(fieldNames)`

*Takes `fieldNames: readonly string[]`; returns `string`.*

Returns the result of `[...fieldNames].sort().join("\0")`.

*Source: [swift.ts:458–460](../../../../../packages/vibestack/src/targets/swift.ts#L458-L460)*

### `resolveNativeNumericKind(ir, t0)`

*Takes `ir: ModuleIR`, `t0: Json`; returns `string | undefined`.*

- Returns `undefined` if `t0` is missing or false or `t0` is not an object.
- **If** `t0.kind` is "const":
  - Calls `ir.typedefs.find((d) => d.name === t0.name || d.base === t0.name)` (as `def`).
  - Calls `(def?.base ?? String(t0.name)).split("::").pop()` (as `label`).
  - Returns `label` if `label` and `NATIVE_INT_BOUNDS[label]`.
  - If `def`, returns the result of `resolveNativeNumericKind(ir, def.type)`.
- Calls `ir.types.numericKind(t0)` (as `nk`).
- Returns `nk && NATIVE_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [swift.ts:462–472](../../../../../packages/vibestack/src/targets/swift.ts#L462-L472)*

### `resolveNativeType(ir, t0, targetKinds)`

*Takes `ir: ModuleIR`, `t0: Json`, `targetKinds: ReadonlyMap<string, "enum" | "tagged" | "record…`; returns `NativeType`.*

- Returns `{ kind: "int64" }` if `t0` is missing or false or `t0` is not an object.
- Calls `resolveNativeNumericKind(ir, t0)` (as `boundedKind`).
- Returns `{ kind: "int64", numericKind: boundedKind }` if `boundedKind`.
- Returns `{ kind: "int64" }` if `ir.types.numericKind(t0)`.
- Calls `ir.types.resolve(t0)` (as `resolved`).
- Returns `{ kind: "bool" }` if `resolved.kind` is "bool".
- Returns `{ kind: "int64" }` if `resolved.kind` is "int".
- Returns `{ kind: "string" }` if `resolved.kind` is "str".
- Returns `{ kind: "list", elem: resolveNativeType(ir, resolved.elem, targetKinds) }` if `resolved.kind` is "list".
- Returns `{ kind: "set", elem: resolveNativeType(ir, ir.types.setElem(resolved), targetKinds) }` if `resolved.kind` is "set".
- Returns `{ kind: "map", key: resolveNativeType(ir, resolved.arg, targetKinds), value: resolveNativ…` if `resolved.kind` is "fun".
- **If** `t0.kind` is "const":
  - Calls `ir.types.typedef(t0.name)` (as `def`).
  - Calls `toNativePascal(def.base ?? def.name)` (as `name`).
  - Calls `targetKinds.get(name)` (as `target`).
  - Returns `{ kind: "named", name, target }` if `target`.
  - Returns the result of `resolveNativeType(ir, def.type, targetKinds)`.
- Calls `ir.types.named(t0)` (as `named`).
- **If** `named`:
  - Calls `toNativePascal(named.base ?? named.name)` (as `name`).
  - Calls `targetKinds.get(name)` (as `target`).
  - Returns `{ kind: "named", name, target }` if `target`.
- Returns `{ kind: "string" }`.

*Source: [swift.ts:474–510](../../../../../packages/vibestack/src/targets/swift.ts#L474-L510)*

### `extractNativeModuleSpec(ir)`

*Takes `ir: ModuleIR`; returns `NativeModuleSpec`.*

- Calls `toNativePascal(ir.name)` (as `pascalName`).
- Computes `targetKinds` as `new Map<string, "enum" | "tagged" | "record">()`.
- Computes `enums` as `[]`.
- Computes `taggedUnions` as `[]`.
- Computes `records` as `[]`.
- Computes `variantToEnum` as `new Map<string, { readonly enumName: string; readonly variant: string; readonly tag…`.
- Computes `recordsByFieldKey` as `new Map<string, NativeRecordDef>()`.
- **For const def of ir.localTypedefs:**
  - Computes `base` as `def.base ?? def.name`.
  - Calls `toNativePascal(base)` (as `name`).
  - Calls `ir.types.resolve(def.type)` (as `resolved`).
  - **If** `resolved.kind` is "sum":
    - Saves `name` in `targetKinds`.
  - **Otherwise:**
    - If `resolved.kind` is "rec", saves `name` in `targetKinds`.
- Computes `stateTypeName` as `undefined`.
- **If** `ir.roles.stateType`:
  - Computes `decl` as `ir.roles.stateType.kind === "const" ? ir.types.typedef(ir.roles.stateType.name) : i…`.
  - **If** `decl`:
    - Updates `stateTypeName = toNativePascal(decl.base ?? decl.name)`.
  - **Otherwise:**
    - **If** `ir.types.resolve(ir.roles.stateType).kind` is "rec":
      - Updates `stateTypeName = `${pascalName}State``.
      - Saves `stateTypeName` in `targetKinds`.
- Computes `stepOutTypeName` as `undefined`.
- Computes `outputElemType` as `undefined`.
- **If** `ir.roles.output`:
  - Calls `ir.types.named(ir.roles.output.type, "rec")` (as `decl`).
  - Updates `stepOutTypeName = decl ? toNativePascal(decl.base ?? decl.name) : `${pascalNa…`.
  - Saves `stepOutTypeName` in `targetKinds`.
  - Calls `ir.types.resolve(ir.roles.output.out)` (as `outList`).
  - If `outList.kind` is "list", updates `outputElemType = resolveNativeType(ir, outList.elem, targetKinds)`.
- Computes `emittedNames` as `new Set<string>()`.
- Computes `registerRecord` as `(recName: string, resolvedRec: Json) => { emittedNames.add(recName); const fields: …`.
- **For const def of ir.localTypedefs:**
  - Computes `base` as `def.base ?? def.name`.
  - Calls `toNativePascal(base)` (as `name`).
  - If `emittedNames` already contains `name`, reads `continue;`.
  - Calls `ir.types.resolve(def.type)` (as `resolved`).
  - **If** `resolved.kind` is "sum" and `!ir.types.tagged(resolved)`:
    - Calls `emittedNames.add(name)`.
    - Calls `ir.types.fields(resolved).map((f) => f.fieldName)` (as `variants`).
    - Calls `enums.push({ name, variants })`.
    - **For const v of variants:**
      - Saves `v` in `variantToEnum`.
  - **Otherwise:**
    - **If** `ir.types.tagged(resolved)`:
      - Calls `emittedNames.add(name)`.
      - Calls `ir.types.fields(resolved).map((v) => { const carried = ir.types.payload(v); const field…` (as `variants`).
      - Calls `taggedUnions.push({ name, variants })`.
    - **Otherwise:**
      - If `resolved.kind` is "rec", calls `registerRecord(name, resolved)`.
- **For const extra of [ { name: stateTypeName, raw: ir.roles.stateType …:**
  - **If** `extra.name` and `emittedNames` does not contain `extra.name` and `extra.raw`:
    - Calls `ir.types.resolve(extra.raw)` (as `resolved`).
    - If `resolved.kind` is "rec", calls `registerRecord(extra.name, resolved)`.
- Computes `funByName` as `new Map(ir.funs.map((f) => [String(f.name), f]))`.
- Computes `valByName` as `new Map(ir.vals.map((v) => [String(v.name), v]))`.
- Computes `initialVal` as `valByName.get("initial") ?? funByName.get("initial")`.
- Computes `initialExpr` as `initialVal?.expr`.
- Computes `roleDefNames` as `new Set<string>(["initial", ...ir.roles.always, ...ir.roles.steps.map((s) => s.name…`.
- Calls `ir.roles.transitions.map((t) => { roleDefNames.add(t.name); if (t.guard) roleDefNames.a…` (as `transitions`).
- Computes `invariants` as `[]`.
- **For const rule of ir.roles.always:**
  - Calls `funByName.get(rule)` (as `fn`).
  - If `!fn?.expr` or `fn.expr.kind` is not "lambda" or `!Array.isArray(fn.expr.params)`, reads `continue;`.
  - Calls `ir.origin(rule)` (as `origin`).
  - Calls `invariants.push({ name: rule, params: fn.expr.params.map((p: Json) => String(p.name)), …`.
- Computes `stepInvariants` as `[]`.
- **For const stepRule of ir.roles.steps:**
  - If `stepRule.via` or `stepRule.out`, reads `continue;`.
  - Calls `funByName.get(stepRule.name)` (as `fn`).
  - If `!fn?.expr` or `fn.expr.kind` is not "lambda" or `!Array.isArray(fn.expr.params)` or `fn.expr.params.length` is below `2`, reads `continue;`.
  - Calls `ir.origin(stepRule.name)` (as `origin`).
  - Calls `stepInvariants.push({ name: stepRule.name, params: fn.expr.params.map((p: Json) => Stri…`.
- Computes `helpers` as `[]`.
- **For const fn of ir.funs:**
  - Calls `String(fn.name)` (as `name`).
  - If `roleDefNames` already contains `name` or `ir.simulatorOnly` already contains `name`, reads `continue;`.
  - If `fn.expr?.kind` is not "lambda" or `!Array.isArray(fn.expr.params)`, reads `continue;`.
  - Calls `ir.sig(fn)` (as `sig`).
  - Calls `helpers.push({ name, params: sig.params.map((p) => ({ name: p.name, type: resolveNative…`.
- Computes `stateType` as `ir.roles.stateType ? resolveNativeType(ir, ir.roles.stateType, targetKinds) : undef…`.
- Computes `senderType` as `ir.roles.sender ? resolveNativeType(ir, ir.roles.sender, targetKinds) : undefined`.
- Returns `{ moduleName: ir.name, pascalName, source: ir.source, enums, taggedUnions, records, varia…`.

*Source: [swift.ts:512–704](../../../../../packages/vibestack/src/targets/swift.ts#L512-L704)*

### `collectRecordFieldsFromApp(args)`

*Takes `args: readonly Json[]`; returns `{ readonly name: string; readonly expr: Json; }[]`.*

- Computes `out` as `[]`.
- **For let i = 0; i + 1 < args.length; i += 2:**
  - Computes `keyNode` as `args[i]`.
  - Computes `valNode` as `args[i + 1]`.
  - If `keyNode?.kind` is "str" and `valNode`, calls `out.push({ name: String(keyNode.value), expr: valNode })`.
- Returns `out`.

*Source: [swift.ts:706–716](../../../../../packages/vibestack/src/targets/swift.ts#L706-L716)*

### `translateNativeExpr(expr, spec, dialect, locals)`

*Takes `expr: Json`, `spec: NativeModuleSpec`, `dialect: NativeExprDialect`, `locals: ReadonlyMap<string, string>`; returns `string`.*

- If `expr` is missing or false or `expr` is not an object, returns the result of `dialect.intLit("0")`.
- Computes `rec` as `(node: Json, env: ReadonlyMap<string, string> = locals) => translateNativeExpr(node…`.
- **Branches on `expr.kind`:**
  **When `"bool"`:**
    - Returns the result of `dialect.boolLit(Boolean(expr.value))`.
  **When `"int"`:**
    - Returns the result of `dialect.intLit(String(expr.value))`.
  **When `"str"`:**
    - Returns the result of `dialect.strLit(String(expr.value))`.
  **When `"name"`:**
    - Calls `String(expr.name)` (as `name`).
    - If `locals` already contains `name`, returns the result of `locals.get(name)`.
    - Calls `spec.variantToEnum.get(name)` (as `ev`).
    - Returns `ev.tagged ? dialect.taggedCtor(ev.enumName, ev.variant, []) : dialect.enumRef(ev.enumName…` if `ev`.
    - Returns the result of `dialect.ident(name)`.
  **When `"let"`:**
    - Computes `opdef` as `expr.opdef`.
    - If `opdef` is missing or false, returns the result of `rec(expr.expr)`.
    - Calls `String(opdef.name)` (as `varName`).
    - Calls `rec(opdef.expr)` (as `valStr`).
    - Computes `next` as `new Map(locals)`.
    - Saves `varName` in `next`.
    - Returns the result of `dialect.letExpr(varName, valStr, rec(expr.expr, next))`.
  **When `"app"`:**
    - Calls `String(expr.opcode)` (as `op`).
    - Computes `args` as `Array.isArray(expr.args) ? expr.args : []`.
    - **If** `op` is "variant" and `args.length` is at least `1` and `args[0]?.kind` is "str":
      - Calls `String(args[0].value)` (as `vName`).
      - Calls `spec.variantToEnum.get(vName)` (as `ev`).
      - **If** `ev`:
        - If `ev.tagged` is missing or false, returns the result of `dialect.enumRef(ev.enumName, ev.variant)`.
        - Computes `payloadNode` as `args[1]`.
        - Computes `fields` as `payloadNode?.kind === "app" && payloadNode.opcode === "Rec" ? collectRecordFieldsFr…`.
        - Returns the result of `dialect.taggedCtor(ev.enumName, ev.variant, fields)`.
    - **If** `op` is "Rec":
      - Calls `collectRecordFieldsFromApp(args)` (as `rawFields`).
      - Calls `spec.recordsByFieldKey.get(fieldSignatureKey(rawFields.map((f) => f.name)))` (as `recDef`).
      - Computes `ordered` as `recDef ? recDef.fields.map((f) => { const match = rawFields.find((rf) => rf.name ==…`.
      - Returns the result of `dialect.recordCtor(recDef?.name ?? spec.stateTypeName ?? "State", ordered)`.
    - **If** `op` is "with":
      - Computes `updates` as `[]`.
      - Computes `cur` as `expr`.
      - **For cur?.kind === "app" && cur.opcode === "with" && Array.isArr…:**
        - If `cur.args[1]?.kind` is "str", calls `updates.unshift({ name: String(cur.args[1].value), expr: rec(cur.args[2]) })`.
        - Updates `cur = cur.args[0]`.
      - Returns the result of `dialect.recordUpdate(rec(cur), updates)`.
    - If `op` is "field" and `args.length` is `2` and `args[1]?.kind` is "str", returns the result of `dialect.fieldAccess(rec(args[0]), String(args[1].value))`.
    - If `op` is "List", returns the result of `dialect.listLit(args.map((a) => rec(a)))`.
    - If `op` is "Set", returns the result of `dialect.setLit(args.map((a) => rec(a)))`.
    - **If** `op` is "Map":
      - Computes `entries` as `[]`.
      - **For const a of args:**
        - If `a?.kind` is "app" and `a.opcode` is "Tup" and `Array.isArray(a.args)` and `a.args.length` is `2`, calls `entries.push([rec(a.args[0]), rec(a.args[1])])`.
      - Returns the result of `dialect.mapLit(entries)`.
    - If `op` is "append" and `args.length` is `2`, returns the result of `dialect.listAppend(rec(args[0]), rec(args[1]))`.
    - If `op` is "concat" and `args.length` is `2`, returns the result of `dialect.listConcat(rec(args[0]), rec(args[1]))`.
    - If `op` is "length" and `args.length` is `1`, returns the result of `dialect.listLength(rec(args[0]))`.
    - If `op` is "size" and `args.length` is `1`, returns the result of `dialect.setSize(rec(args[0]))`.
    - If `op` is "keys" and `args.length` is `1`, returns the result of `dialect.mapKeys(rec(args[0]))`.
    - **If** `op` is "contains" or `op` is "in" and `args.length` is `2`:
      - Computes `isIn` as `op === "in"`.
      - Computes `coll` as `isIn ? args[1] : args[0]`.
      - Computes `item` as `isIn ? args[0] : args[1]`.
      - If `coll?.kind` is "app" and `coll.opcode` is "keys" and `Array.isArray(coll.args)` and `coll.args.length` is `1`, returns the result of `dialect.contains(rec(coll.args[0]), rec(item), true)`.
      - Returns the result of `dialect.contains(rec(coll), rec(item), false)`.
    - If `op` is "put" or `op` is "set" and `args.length` is `3`, returns the result of `dialect.mapPut(rec(args[0]), rec(args[1]), rec(args[2]))`.
    - If `op` is "get" and `args.length` is `2`, returns the result of `dialect.mapGet(rec(args[0]), rec(args[1]))`.
    - If `op` is "union" and `args.length` is `2`, returns the result of `dialect.setUnion(rec(args[0]), rec(args[1]))`.
    - If `op` is "intersect" and `args.length` is `2`, returns the result of `dialect.setIntersect(rec(args[0]), rec(args[1]))`.
    - If `op` is "exclude" and `args.length` is `2`, returns the result of `dialect.setExclude(rec(args[0]), rec(args[1]))`.
    - If `op` is "not" and `args.length` is `1`, returns the result of `dialect.notExpr(rec(args[0]))`.
    - Returns ``(-(${rec(args[0])}))`` if `op` is "iuminus" and `args.length` is `1`.
    - If `op` is "ite" and `args.length` is `3`, returns the result of `dialect.iteExpr(rec(args[0]), rec(args[1]), rec(args[2]))`.
    - Returns ``(${args.map((a) => `(${rec(a)})`).join(" && ")})`` if `op` is "and" and `args.length` is at least `1`.
    - Returns ``(${args.map((a) => `(${rec(a)})`).join(" || ")})`` if `op` is "or" and `args.length` is at least `1`.
    - Returns ``(${dialect.notExpr(rec(args[0]))} || (${rec(args[1])}))`` if `op` is "implies" and `args.length` is `2`.
    - Computes `binOps` as `{ eq: "==", neq: "!=", iff: "==", ilt: "<", ilte: "<=", igt: ">", igte: ">=", iadd:…`.
    - Returns ``((${rec(args[0])}) ${binOps[op]} (${rec(args[1])}))`` if `op in binOps` and `args.length` is `2`.
    - Returns the result of `dialect.callHelper(op, args.map((a) => rec(a)))`.
  **Default:**
    - Returns the result of `dialect.intLit("0")`.

*Source: [swift.ts:718–850](../../../../../packages/vibestack/src/targets/swift.ts#L718-L850)*

### `swiftIdent(name)`

*Takes `name: string`; returns `string`.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")` (as `clean`), computes `safe` as `/^[0-9]/.test(clean) ? `_${clean}` : clean || "_item"`, and returns `SWIFT_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [swift.ts:861–865](../../../../../packages/vibestack/src/targets/swift.ts#L861-L865)*

### `swiftTypeStr(t)`

*Takes `t: NativeType`; returns `string`.*

- **When `t.kind` is `"bool"`**, returns `"Bool"`.
- **When `t.kind` is `"int64"`**, returns `"Int64"`.
- **When `t.kind` is `"string"`**, returns `"String"`.
- **When `t.kind` is `"list"`**, returns ``[${swiftTypeStr(t.elem)}]``.
- **When `t.kind` is `"set"`**, returns ``Set<${swiftTypeStr(t.elem)}>``.
- **When `t.kind` is `"map"`**, returns ``[${swiftTypeStr(t.key)}: ${swiftTypeStr(t.value)}]``.
- **When `t.kind` is `"named"`**, returns `t.name`.

*Source: [swift.ts:867–877](../../../../../packages/vibestack/src/targets/swift.ts#L867-L877)*

### `swiftExprDialect()`

*Returns `NativeExprDialect`.*

- **`boolLit(v)`** — Returns `v ? "true" : "false"`.
- **`intLit(v)`** — Returns ``Int64(${v})``.
- **`strLit(v)`** — Returns the result of `JSON.stringify(v)`.
- **`enumRef(enumName, variant)`** — Returns ``${enumName}.${swiftIdent(toNativeCamel(variant))}``.
- **`taggedCtor(unionName, variant, fields)`** — Calls `swiftIdent(toNativeCamel(variant))` (as `c`), then returns `fields.length ? `${unionName}.${c}(${fields.map((f) => `${swiftIdent(f.name)}: ${f.expr}`…`.
- **`recordCtor(recordName, fields)`** — Returns ``${recordName}(${fields.map((f) => `${swiftIdent(f.name)}: ${f.expr}`).join(", ")})``.
- **`recordUpdate(baseExpr, updates)`** — Returns ``({ var _r = ${baseExpr}; ${updates.map((u) => `_r.${swiftIdent(u.name)} = ${u.expr}`).jo…`.
- **`fieldAccess(baseExpr, fieldName)`** — Returns ``(${baseExpr}).${swiftIdent(fieldName)}``.
- **`listLit(elems)`** — Returns ``[${elems.join(", ")}]``.
- **`setLit(elems)`** — Returns ``Set([${elems.join(", ")}])``.
- **`mapLit(entries)`** — Returns `entries.length ? `[${entries.map(([k, v]) => `${k}: ${v}`).join(", ")}]` : "[:]"`.
- **`letExpr(name, valExpr, bodyExpr)`** — Returns ``({ let ${swiftIdent(name)} = ${valExpr}; return ${bodyExpr} }())``.
- **`iteExpr(c, t, f)`** — Returns ``((${c}) ? (${t}) : (${f}))``.
- **`notExpr(a)`** — Returns ``(!(${a}))``.
- **`listAppend(l, item)`** — Returns ``((${l}) + [${item}])``.
- **`listConcat(a, b)`** — Returns ``((${a}) + (${b}))``.
- **`listLength(l)`** — Returns ``Int64((${l}).count)``.
- **`setSize(s)`** — Returns ``Int64((${s}).count)``.
- **`contains(coll, item, isMapKeys)`** — Returns `isMapKeys ? `((${coll})[${item}] != nil)` : `(${coll}).contains(${item})``.
- **`mapPut(map, k, v)`** — Returns ``({ var _m = ${map}; _m[${k}] = ${v}; return _m }())``.
- **`mapGet(map, k)`** — Returns ``(${map})[${k}]!``.
- **`mapKeys(map)`** — Returns ``Set((${map}).keys)``.
- **`setUnion(a, b)`** — Returns ``(${a}).union(${b})``.
- **`setIntersect(a, b)`** — Returns ``(${a}).intersection(${b})``.
- **`setExclude(a, b)`** — Returns ``(${a}).subtracting(${b})``.
- **`callHelper(name, args)`** — Returns ``${swiftIdent(name)}(${args.join(", ")})``.

*Source: [swift.ts:879–916](../../../../../packages/vibestack/src/targets/swift.ts#L879-L916)*

### `emitSwiftTaggedUnion(u)`

*Takes `u: NativeTaggedUnionDef`; returns `string[]`.*

- Computes `lines` as `[ `public enum ${u.name}: Codable, Equatable, Hashable, Sendable {`, ]`.
- **For const v of u.variants:**
  - Calls `swiftIdent(toNativeCamel(v.name))` (as `c`).
  - **If** `v.fields.length`:
    - Calls `lines.push(` case ${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: ${swiftTypeStr(f.t…`.
  - **Otherwise:**
    - Calls `lines.push(` case ${c}`)`.
- Calls `lines.push( "", " public init(from decoder: Decoder) throws {", " let container = try d…`.
- **For const v of u.variants:**
  - Calls `swiftIdent(toNativeCamel(v.name))` (as `c`).
  - Calls `lines.push(` case ${JSON.stringify(v.name)}:`)`.
  - **If** `v.fields.length`:
    - **For const f of v.fields:**
      - Calls `lines.push(` let ${swiftIdent(f.name)} = try container.decode(${swiftTypeStr(f.type)}.s…`.
    - Calls `lines.push(` self = .${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: ${swiftIdent(f.…`.
  - **Otherwise:**
    - Calls `lines.push(` self = .${c}`)`.
- Calls `lines.push( ' default: throw DecodingError.dataCorrupted(.init(codingPath: decoder.codi…`.
- **For const v of u.variants:**
  - Calls `swiftIdent(toNativeCamel(v.name))` (as `c`).
  - **If** `v.fields.length`:
    - Calls `lines.push(` case let .${c}(${v.fields.map((f) => swiftIdent(f.name)).join(", ")}):`)`.
    - Calls `lines.push(` try container.encode(${JSON.stringify(v.name)}, forKey: _WireKey("tag"))`)`.
    - **For const f of v.fields:**
      - Calls `lines.push(` try container.encode(${swiftIdent(f.name)}, forKey: _WireKey(${JSON.string…`.
  - **Otherwise:**
    - Calls `lines.push(` case .${c}:`)`.
    - Calls `lines.push(` try container.encode(${JSON.stringify(v.name)}, forKey: _WireKey("tag"))`)`.
- Calls `lines.push(" }", " }", "}", "")`.
- Returns `lines`.

*Source: [swift.ts:918–973](../../../../../packages/vibestack/src/targets/swift.ts#L918-L973)*

### `emitSwiftEventEnum(spec)`

*Takes `spec: NativeModuleSpec`; returns `string[]`.*

- Computes `name` as ``${spec.pascalName}Event``.
- Computes `lines` as `[`public enum ${name}: Codable, Equatable, Hashable, Sendable {`]`.
- **If** `spec.transitions.length` is missing or false:
  - Calls `lines.push(" case noop", "}", "")`.
  - Returns `lines`.
- **For const t of spec.transitions:**
  - Calls `swiftIdent(t.camelName)` (as `c`).
  - **If** `t.params.length`:
    - Calls `lines.push(` case ${c}(${t.params.map((p) => `${swiftIdent(p.name)}: ${swiftTypeStr(p.t…`.
  - **Otherwise:**
    - Calls `lines.push(` case ${c}`)`.
- Calls `lines.push( "", " public init(from decoder: Decoder) throws {", " let container = try d…`.
- **For const t of spec.transitions:**
  - Calls `swiftIdent(t.camelName)` (as `c`).
  - Calls `lines.push(` case ${JSON.stringify(t.name)}:`)`.
  - **If** `t.params.length`:
    - **For const p of t.params:**
      - Calls `lines.push(` let ${swiftIdent(p.name)} = try container.decode(${swiftTypeStr(p.type)}.s…`.
    - Calls `lines.push(` self = .${c}(${t.params.map((p) => `${swiftIdent(p.name)}: ${swiftIdent(p.…`.
  - **Otherwise:**
    - Calls `lines.push(` self = .${c}`)`.
- Calls `lines.push( ' default: throw DecodingError.dataCorrupted(.init(codingPath: decoder.codi…`.
- **For const t of spec.transitions:**
  - Calls `swiftIdent(t.camelName)` (as `c`).
  - **If** `t.params.length`:
    - Calls `lines.push(` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")}):`)`.
    - Calls `lines.push(` try container.encode(${JSON.stringify(t.name)}, forKey: _WireKey("type"))`)`.
    - **For const p of t.params:**
      - Calls `lines.push(` try container.encode(${swiftIdent(p.name)}, forKey: _WireKey(${JSON.string…`.
  - **Otherwise:**
    - Calls `lines.push(` case .${c}:`)`.
    - Calls `lines.push(` try container.encode(${JSON.stringify(t.name)}, forKey: _WireKey("type"))`)`.
- Calls `lines.push(" }", " }", "}", "")`.
- Returns `lines`.

*Source: [swift.ts:975–1033](../../../../../packages/vibestack/src/targets/swift.ts#L975-L1033)*

### `swiftCaseHeader(t)`

*Takes `t: NativeTransitionSpec`; returns `string`.*

Calls `swiftIdent(t.camelName)` (as `c`), then returns `t.params.length ? ` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")})…`.

*Source: [swift.ts:1035–1040](../../../../../packages/vibestack/src/targets/swift.ts#L1035-L1040)*

### `swiftTransitionLocals(t, stateBinding)`

*Takes `t: NativeTransitionSpec`, `stateBinding: string`; returns `Map<string, string>`.*

- Computes `locals` as `new Map<string, string>([[stateBinding, "state"]])`.
- **For const p of t.params:**
  - Saves `p.name` in `locals`.
- If `t.hasSender`, saves `SENDER` in `locals`.
- Returns `locals`.

*Source: [swift.ts:1042–1047](../../../../../packages/vibestack/src/targets/swift.ts#L1042-L1047)*

### `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`

*Takes `spec: NativeModuleSpec`, `specTy: string`, `errorTy: string`, `bridgeTy: string`; returns `string`.*

Returns the result of `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", `public en…`.

*Source: [swift.ts:1049–1080](../../../../../packages/vibestack/src/targets/swift.ts#L1049-L1080)*

### `swiftBoundsExpr(t, expr, spec)`

*Takes `t: NativeType`, `expr: string`, `spec: NativeModuleSpec`; returns `string | undefined`.*

- **If** `t.kind` is "int64":
  - Calls `nativeIntBounds(t.numericKind)` (as `bounds`).
  - Returns `undefined` if `bounds` is missing or false.
  - Computes `minLit` as `bounds[0] === INT64_MIN ? "Int64.min" : `Int64(${bounds[0]})``.
  - Computes `maxLit` as `bounds[1] === INT64_MAX ? "Int64.max" : `Int64(${bounds[1]})``.
  - Returns ``((${expr}) >= ${minLit} && (${expr}) <= ${maxLit})``.
- **If** `t.kind` is "list" or `t.kind` is "set":
  - Calls `swiftBoundsExpr(t.elem, "$0", spec)` (as `inner`).
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- **If** `t.kind` is "map":
  - Calls `swiftBoundsExpr(t.value, "$0.value", spec)` (as `inner`).
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- **If** `t.kind` is "named" and `t.target` is "record":
  - Calls `spec.records.find((r) => r.name === t.name)` (as `rec`).
  - Returns `undefined` if `rec` is missing or false.
  - Calls `rec.fields .map((f) => swiftBoundsExpr(f.type, `(${expr}).${swiftIdent(f.name)}`, spec)…` (as `checks`).
  - Returns `checks.length ? `(${checks.join(" && ")})` : undefined`.
- Returns `undefined`.

*Source: [swift.ts:1082–1107](../../../../../packages/vibestack/src/targets/swift.ts#L1082-L1107)*

### `emitSwiftModule(ir)`

*Takes `ir: ModuleIR`; returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`.*

- Calls `extractNativeModuleSpec(ir)` (as `spec`).
- Calls `swiftExprDialect()` (as `dialect`).
- Calls `deriveNativeNames(spec, swiftTypeStr, "Int64")` (as `{ stateTy, eventTy, errorTy, specTy, br…`).
- Computes `senderDecl` as `spec.senderType ? `, by: ${swiftTypeStr(spec.senderType)}` : ""`.
- Computes `senderCall` as `spec.senderType ? ", by: by" : ""`.
- Computes `noopReturn` as `spec.hasOutput && spec.stepOutTypeName ? `${spec.stepOutTypeName}(state: state, out…`.
- Computes `lines` as `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", "priva…`.
- **For const e of spec.enums:**
  - Calls `lines.push(`public enum ${e.name}: String, Codable, Equatable, Hashable, Sendable {`)`.
  - **For const v of e.variants:**
    - Calls `lines.push(` case ${swiftIdent(toNativeCamel(v))} = ${JSON.stringify(v)}`)`.
  - Calls `lines.push("}", "")`.
- **For const u of spec.taggedUnions:**
  - Calls `lines.push(...emitSwiftTaggedUnion(u))`.
- **For const r of spec.records:**
  - Calls `lines.push(`public struct ${r.name}: Codable, Equatable, Hashable, Sendable {`)`.
  - **For const f of r.fields:**
    - Calls `lines.push(` public var ${swiftIdent(f.name)}: ${swiftTypeStr(f.type)}`)`.
  - Calls `lines.push( ` public init(${r.fields.map((f) => `${swiftIdent(f.name)}: ${swiftTypeStr(…`.
- Calls `lines.push(...emitSwiftEventEnum(spec))`.
- Calls `lines.push(`public enum ${specTy} {`)`.
- **For const h of spec.helpers:**
  - Computes `locals` as `new Map(h.params.map((p) => [p.name, swiftIdent(p.name)]))`.
  - Calls `h.params.map((p) => `_ ${swiftIdent(p.name)}: ${swiftTypeStr(p.type)}`).join(", ")` (as `paramsStr`).
  - Calls `lines.push( ` public static func ${swiftIdent(h.name)}(${paramsStr}) -> ${swiftTypeStr(…`.
- If `spec.initialExpr`, calls `lines.push( ` public static func initial() -> ${stateTy} {`, ` return ${translateNative…`.
- Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)` (as `invChecks`).
- Calls `lines.push( ` public static func inv(_ state: ${stateTy}) -> Bool {`, ...(invChecks.len…`.
- Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)` (as `stepInvChecks`).
- Calls `lines.push( ` public static func stepInv(_ prev: ${stateTy}, _ next: ${stateTy}) -> Boo…`.
- Calls `lines.push(` public static func enabled(_ state: ${stateTy}, _ event: ${eventTy}${sende…`.
- **If** `spec.transitions.length` is missing or false:
  - Calls `lines.push(" _ = (state, event)", " return false")`.
- **Otherwise:**
  - Calls `lines.push(" switch event {")`.
  - **For const t of spec.transitions:**
    - Calls `lines.push(swiftCaseHeader(t))`.
    - Computes `expr` as `t.guardExpr ? translateNativeExpr(t.guardExpr, spec, dialect, swiftTransitionLocals…`.
    - Calls `lines.push(` return ${expr}`)`.
  - Calls `lines.push(" }")`.
- Calls `lines.push(" }", "")`.
- Calls `lines.push(` public static func step(_ state: ${stateTy}, _ event: ${eventTy}${senderDe…`.
- **If** `spec.transitions.length` is missing or false:
  - Calls `lines.push(` return ${noopReturn}`)`.
- **Otherwise:**
  - Calls `lines.push( ` guard enabled(state, event${senderCall}) else { return ${noopReturn} }`, …`.
  - **For const t of spec.transitions:**
    - Calls `lines.push(swiftCaseHeader(t))`.
    - Computes `expr` as `t.bodyExpr ? translateNativeExpr(t.bodyExpr, spec, dialect, swiftTransitionLocals(t…`.
    - Calls `lines.push(` return ${expr}`)`.
  - Calls `lines.push(" }")`.
- Computes `stateBoundsCheck` as `spec.stateType ? swiftBoundsExpr(spec.stateType, "decoded", spec) : undefined`.
- Calls `lines.push( " }", "", ` public static func parseState(_ data: Data) -> ${stateTy}? {`, …`.
- Computes `bridgePath` as ``${spec.pascalName}Bridge.swift``.
- Computes `testPath` as ``Tests/${spec.pascalName}Tests.swift``.
- Calls `lines.join("\n")` (as `bridgeContent`).
- Calls `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)` (as `testContent`).
- Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

*Source: [swift.ts:1109–1291](../../../../../packages/vibestack/src/targets/swift.ts#L1109-L1291)*

### `emitSwiftOwner(ctx)`

*Takes `ctx: EmitContext`; returns `EmitResult`.*

- Computes `files` as `[]`.
- **For const { model } of selectEmittableNativeModels(ctx):**
  - Calls `files.push(...emitSwiftModule(model.ir).files)`.
- Returns `{ files }`.

*Source: [swift.ts:1293–1299](../../../../../packages/vibestack/src/targets/swift.ts#L1293-L1299)*

### `isSwiftFile(name)`

*Takes `name: string`; returns `boolean`.*

Returns `name.endsWith(".swift") || name === "Package.swift" || name === "Package.resolved"`.

*Source: [swift.ts:1307–1308](../../../../../packages/vibestack/src/targets/swift.ts#L1307-L1308)*

### `collectSwiftFiles(dir)`

*Takes `dir: string`; returns `string[]`.*

Returns the result of `collectOwnerFiles(dir, SWIFT_SKIP_DIRS, isSwiftFile)`.

*Source: [swift.ts:1310–1312](../../../../../packages/vibestack/src/targets/swift.ts#L1310-L1312)*

### `swiftFastStamps(root, ownerDir, clock?)`

*Takes `root: string`, `ownerDir: string`, `clock: { maxCtimeMs: number }`; returns `readonly [string, string][]`.*

Returns the result of `computeOwnerFastStamps( root, collectSwiftFiles(ownerDir), clock, ["swift", "swiftc"].m…`.

*Source: [swift.ts:1314–1321](../../../../../packages/vibestack/src/targets/swift.ts#L1314-L1321)*

### `swiftInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`; returns `string | undefined`.*

Returns the result of `computeOwnerFingerprint(ownerDir, collectSwiftFiles(ownerDir), "swift-v1", kind, mode)`.

*Source: [swift.ts:1323–1325](../../../../../packages/vibestack/src/targets/swift.ts#L1323-L1325)*

### `fingerprintSwift(ownerDir)`

*Takes `ownerDir: string`; asynchronously returns `Promise<TargetFingerprint>`.*

- Computes `cwd` as `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
- Runs `probeToolVersion(findBinaryIn("swift"), ["--version"], cwd)` and `probeToolVersion(findBinaryIn("swiftc"), ["--version"], cwd)` concurrently (as `[swiftVer, swiftcVer]`).
- Computes `extra` as `{}`.
- If `swiftcVer`, updates `extra.swiftc = swiftcVer`.
- **For const m of ["Package.swift", "Package.resolved"]:**
  - Calls `path.join(ownerDir, m)` (as `full`).
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns `{ id: "swift", version: swiftVer ?? swiftcVer ?? "unknown", extra }`.

*Source: [swift.ts:1327–1340](../../../../../packages/vibestack/src/targets/swift.ts#L1327-L1340)*

### `buildSwiftReplayRunner(spec)`

*Takes `spec: NativeModuleSpec`; returns `string`.*

- Computes `specTy` as ``${spec.pascalName}Spec``.
- Computes `senderExtract` as `spec.senderType ? [ ' guard let byRaw = evObj["by"], let byData = try? JSONSerializ…`.
- Computes `byCall` as `spec.senderType ? ", by: by" : ""`.
- Computes `nextState` as `spec.hasOutput ? "nextRes.state" : "nextRes"`.
- Returns the result of `[ "import Foundation", "", "@main struct ReplayMain {", " static func main() {", ' guar…`.

*Source: [swift.ts:1342–1417](../../../../../packages/vibestack/src/targets/swift.ts#L1342-L1417)*

### `collectUserNativeFiles(ownerDir, allFiles, ext, isTest)`

*Takes `ownerDir: string`, `allFiles: readonly string[]`, `ext: string`, `isTest: (relPosix: string) => boolean`; returns `string[]`.*

Returns the result of `allFiles.filter((abs) => { if (!abs.endsWith(ext)) return false; const rel = path.relat…`.

*Source: [swift.ts:1419–1430](../../../../../packages/vibestack/src/targets/swift.ts#L1419-L1430)*

### `isSwiftTestPath(relPosixPath)`

*Takes `relPosixPath: string`; returns `boolean`.*

Returns `/(?:^|\/)Tests\/.*\.swift$/.test(relPosixPath) || /Tests\.swift$/.test(relPosixPath)`.

*Source: [swift.ts:1432–1434](../../../../../packages/vibestack/src/targets/swift.ts#L1432-L1434)*

### `typecheckSwiftOwner(req)`

*Takes `req: TypecheckRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(req.ownerDir, "gen")` (as `genDir`).
- Computes `bridgeFiles` as `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.swi…`.
- Calls `collectSwiftFiles(req.ownerDir)` (as `allSwiftFiles`).
- Calls `collectUserNativeFiles(req.ownerDir, allSwiftFiles, ".swift", isSwiftTestPath)` (as `userSwiftFiles`).
- Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))` (as `hasPkg`).
- Returns `undefined` if `hasPkg` is missing or false and `bridgeFiles.length` is missing or false and `userSwiftFiles.length` is missing or false.
- Awaits `policyLintStageFailure(req.ownerDir, "swift")` (as `policyFailure`).
- Returns `policyFailure` if `policyFailure`.
- Calls `findBinaryIn("swiftc")` (as `swiftcExe`).
- Calls `findBinaryIn("swift")` (as `swiftExe`).
- If `swiftcExe` is missing or false, returns the result of `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)` (as `fp`).
- Calls `swiftInputFingerprint(req.ownerDir, "types", "normal")` (as `inputs`).
- Computes `kept` as `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "swift-types-v2", …`.
- Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck (cached)", detail: "",…` if `kept` and `recall<boolean>(req.memory, kept)`.
- Computes `tasks` as `[]`.
- **If** `hasPkg` and `swiftExe`:
  - **For const file of bridgeFiles:**
    - Calls `tasks.push(runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck", file], cwd: req.…`.
  - Calls `tasks.push(runNativeExecOutcome({ exe: swiftExe, args: ["build"], cwd: req.ownerDir, ok…`.
- **Otherwise:**
  - Computes `checkFiles` as `[...bridgeFiles, ...userSwiftFiles]`.
  - If `checkFiles.length`, calls `tasks.push(runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck", ...checkFiles], …`.
- Runs `tasks` concurrently (as `outcomes`).
- Calls `outcomes.find((o) => !o.ok)` (as `failed`).
- Returns `failed` if `failed`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck", detail: "", cacheabl…`.

*Source: [swift.ts:1436–1504](../../../../../packages/vibestack/src/targets/swift.ts#L1436-L1504)*

### `replaySwiftOwner(req)`

*Takes `req: ReplayRequest`; asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinaryIn("swiftc")` (as `swiftcExe`).
- If `swiftcExe` is missing or false, returns the result of `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `prepareNativeReplayContext({ req, langLabel: "Swift", cacheTag: "swift-replay", bridgeE…` (as `prep`).
- Returns `prep.immediate` if `"immediate" in prep`.
- Calls `path.join(prep.workDir, "ReplayMain.swift")` (as `mainPath`).
- Calls `path.join(prep.workDir, `replay_bin${EXE_SUFFIX}`)` (as `binPath`).
- Calls `writeWhole(mainPath, buildSwiftReplayRunner(prep.spec))`.
- Awaits `runNativeExecOutcome({ exe: swiftcExe, args: [prep.bridgeFile, mainPath, "-o", binPath]…` (as `comp`).
- Returns `comp` if `comp.ok` is missing or false.
- Returns the result of `executeNativeReplayBinary({ req, exe: binPath, args: [], cwd: prep.workDir, tracePath: …`.

*Source: [swift.ts:1506–1544](../../../../../packages/vibestack/src/targets/swift.ts#L1506-L1544)*

### `runNativeSelfTestBatch(testFiles, runOne, passSummary, kept, memory)`

*Takes `testFiles: readonly string[]`, `runOne: (testFile: string) => Promise<StageOutcome | un…`, `passSummary: string`, `kept: Awaited<ReturnType<typeof entry>> | undefined`, `memory: TestRequest["memory"]`; asynchronously returns `Promise<StageOutcome>`.*

- Runs `testFiles.map(runOne)` concurrently (as `outcomes`).
- Calls `outcomes.find((o) => o && !o.ok)` (as `failed`).
- Returns `failed` if `failed`.
- If `kept`, calls `store(memory, kept, true)`.
- Returns `{ ok: true, summary: passSummary, detail: "", cacheable: true }`.

*Source: [swift.ts:1546–1558](../../../../../packages/vibestack/src/targets/swift.ts#L1546-L1558)*

### `testSwiftOwner(req)`

*Takes `req: TestRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `req.owner.testCommand`, returns the result of `runOwnerCustomTestCommand(req, "Swift")`.
- Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))` (as `hasPkg`).
- Calls `path.join(req.ownerDir, "gen", "Tests")` (as `genTestsDir`).
- Computes `genTests` as `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns `undefined` if `hasPkg` is missing or false and `genTests.length` is missing or false.
- Calls `findBinaryIn("swift")` (as `swiftExe`).
- Calls `findBinaryIn("swiftc")` (as `swiftcExe`).
- If `swiftExe` is missing or false and `swiftcExe` is missing or false, returns the result of `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)` (as `fp`).
- Calls `swiftInputFingerprint(req.ownerDir, "tests", req.mode)` (as `inputs`).
- Computes `kept` as `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "swi…`.
- Returns `{ ok: true, summary: "Swift tests pass (cached)", detail: "", cacheable: true }` if `kept` and `recall<boolean>(req.memory, kept)`.
- **If** `hasPkg` and `swiftExe`:
  - Awaits `runNativeExecOutcome({ exe: swiftExe, args: ["test"], cwd: req.ownerDir, okSummary: "Sw…` (as `res`).
  - If `res.ok` and `kept`, calls `store(req.memory, kept, true)`.
  - Returns `res`.
- **If** `swiftcExe` and `genTests.length`:
  - Calls `path.join(cacheDirectory(req.root), `swift-selftests-${digest(req.ownerDir).slice(0, 8)…` (as `workDir`).
  - Calls `fs.mkdirSync(workDir, { recursive: true })`.
  - Returns the result of `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
- Returns the result of `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.

*Source: [swift.ts:1560–1631](../../../../../packages/vibestack/src/targets/swift.ts#L1560-L1631)*

### `swiftTarget`

*Returns `TargetBackend`.*

Computes `swiftTarget` as `{ id: "swift", label: "Swift", mode: "native-core", extensions: SWIFT_EXTENSIONS, m…`.

*Source: [swift.ts:1633–1649](../../../../../packages/vibestack/src/targets/swift.ts#L1633-L1649)*
