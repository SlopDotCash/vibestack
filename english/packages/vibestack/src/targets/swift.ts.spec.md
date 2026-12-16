# swift.ts

*Source: [packages/vibestack/src/targets/swift.ts](../../../../../packages/vibestack/src/targets/swift.ts) · TypeScript · rev `3a52175cc217`*

## Types & Contracts

- **`NativeType`** *(type)* — { readonly kind: "bool" } | { readonly kind: "int64"; readonly numericKind?: string } | { readonly kind: "string" } | { readonly kind: "list"; readonly elem:… · [swift.ts:32–39](../../../../../packages/vibestack/src/targets/swift.ts#L32-L39)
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

Sets `NATIVE_INT_BOUNDS` to `{ U8: [0n, 255n], I8: [-128n, 127n], U16: [0n, 65_535n], I16: [-32_768n, 32_767n], …`.

*Source: [swift.ts:44–57](../../../../../packages/vibestack/src/targets/swift.ts#L44-L57)*

### `nativeIntBounds(numericKind?)`

*Takes optional `numericKind` (`string`); returns `readonly [bigint, bigint] | undefined`.*

Returns `numericKind ? NATIVE_INT_BOUNDS[numericKind] : undefined`.

*Source: [swift.ts:59–61](../../../../../packages/vibestack/src/targets/swift.ts#L59-L61)*

### `toNativePascal(name)`

*Takes `name` (`string`); returns `string`.*

Calls `name.split(/[^A-Za-z0-9]+/).filter(Boolean)` (as `parts`), returns `parts[0]` if `parts.length` is `1` and `/^[A-Z]/.test(parts[0]!)`, and returns `parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") || "Model"`.

*Source: [swift.ts:168–172](../../../../../packages/vibestack/src/targets/swift.ts#L168-L172)*

### `toNativeCamel(name)`

*Takes `name` (`string`); returns `string`.*

- Sets `stripped` to `name.slice(5)` when `name` starts with `"step_"`, otherwise `name`.
- Calls `stripped.split(/[^A-Za-z0-9]+/).filter(Boolean)` (as `parts`).
- Returns `"action"` if `parts.length` is missing or false.
- Sets `head` to `parts[0]!.charAt(0).toLowerCase() + parts[0]!.slice(1)`.
- Calls `parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("")` (as `tail`).
- Returns `head + tail`.

*Source: [swift.ts:174–181](../../../../../packages/vibestack/src/targets/swift.ts#L174-L181)*

### `selectEmittableNativeModels(ctx)`

*Takes `ctx` (`EmitContext`); returns `{ name: string; spec: NonNullable<Spec | undefined>; model: NonNullable<Model | undefined>; }[]`.*

Sets `specsByName` to `new Map(ctx.specs.map((s) => [s.name, s]))`, then returns the result of `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…`.

*Source: [swift.ts:183–189](../../../../../packages/vibestack/src/targets/swift.ts#L183-L189)*

### `nativeMissingToolOutcome(label, installHint)`

*Takes `label` (`string`) and `installHint` (`string`); returns `StageOutcome`.*

Calls `Boolean(process.env.CI)` (as `strict`), then returns `{ ok: !strict, summary: strict ? `${label} toolchain is not installed (required in CI)` :…`.

*Source: [swift.ts:191–201](../../../../../packages/vibestack/src/targets/swift.ts#L191-L201)*

### `deriveNativeNames(spec, typeStr, fallbackScalar)`

*Takes `spec` (`NativeModuleSpec`), `typeStr` (`(t: NativeType) => string`), and `fallbackScalar` (`string`); returns `{ stateTy: string; eventTy: string; errorTy: string; specTy: string; bridgeTy: string; stepRetTy: string; }`.*

Sets `stateTy` to `spec.stateTypeName ?? (spec.stateType ? typeStr(spec.stateType) : fallbackScalar)`, then returns `{ stateTy, eventTy: `${spec.pascalName}Event`, errorTy: `${spec.pascalName}CoreError`, sp…`.

*Source: [swift.ts:203–213](../../../../../packages/vibestack/src/targets/swift.ts#L203-L213)*

### `formatRuleChecks(rules, paramBindings, spec, dialect)`

*Takes `rules` (`readonly NativeRuleSpec[]`), `paramBindings` (`readonly string[]`), `spec` (`NativeModuleSpec`), and `dialect` (`NativeExprDialect`); returns `string[]`.*

Returns the result of `rules.map((rule) => { const pairs: [string, string][] = paramBindings.map((binding, idx…`.

*Source: [swift.ts:215–225](../../../../../packages/vibestack/src/targets/swift.ts#L215-L225)*

### `runNativeExecOutcome(opts)`

*Takes `opts` (`{ readonly exe: string; readonly args: string[]; readonly c…`); asynchronously returns `Promise<StageOutcome>`.*

Awaits `exec(opts.exe, opts.args, opts.cwd, opts.env ?? process.env, undefined, opts.signal)` (as `r`), sets `ok` to `r.status === 0 && !r.stopped`, calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`), and returns `{ ok, summary: ok ? opts.okSummary : opts.failSummary, detail: ok ? "" : (r.stopped ? `${…`.

*Source: [swift.ts:227–245](../../../../../packages/vibestack/src/targets/swift.ts#L227-L245)*

### `serializeExactJson(value, where?)`

*Takes `value` and optional `where` (`string`); returns `string`.*

- **If** `value` is a bigint:
  - Throws `Error` if `value` is below `INT64_MIN` or `value` exceeds `INT64_MAX`.
  - Returns the result of `value.toString()`.
- **If** `value` is a number:
  - Throws `Error` (``${where}: non-finite number ${value}``) if `value` is not finite.
  - Returns the result of `String(value)`.
- If `value` is null or `value` is a boolean or `value` is a string, returns the result of `JSON.stringify(value)`.
- Returns ``[${value.map((item, idx) => serializeExactJson(item, `${where}[${idx}]`)).join(",")}]`` if `Array.isArray(value)`.
- **If** `value` is an object:
  - Sets `parts` to `[]`.
  - **For each `[k, v]` in `Object.entries(value as Record<string, unknown>)`:**
    - If `v` is missing, skips to the next iteration.
    - Appends ``${JSON.stringify(k)}:${serializeExactJson(v, `${where}.${k…` to `parts`.
  - Returns ``{${parts.join(",")}}``.
- Returns `"null"`.

*Source: [swift.ts:247–273](../../../../../packages/vibestack/src/targets/swift.ts#L247-L273)*

### `parseExactNativeInt(raw, where)`

*Takes `raw` and `where` (`string`); returns `bigint`.*

Returns `raw` if `raw` is a bigint, sets `text` to `(Number.isInteger(raw) ? String(raw) : "")` when `raw` is a number, otherwise `(typeof raw …`, if `/^-?\d+$/.test(text)`, returns the result of `BigInt(text)`, and throws `Error`.

*Source: [swift.ts:275–282](../../../../../packages/vibestack/src/targets/swift.ts#L275-L282)*

### `validateNativeValueBounds(t, raw, spec, where)`

*Takes `t` (`NativeType`), `raw`, `spec` (`NativeModuleSpec`), and `where` (`string`).*

- Returns if `raw` is missing or `raw` is null.
- **If** `t.kind` is "int64":
  - Calls `parseExactNativeInt(raw, where)` (as `bi`).
  - Sets `bounds` to `nativeIntBounds(t.numericKind) ?? [INT64_MIN, INT64_MAX]`.
  - Throws `Error` if `bi` is below `bounds[0]` or `bi` exceeds `bounds[1]`.
  - Returns.
- **If** `t.kind` is "list" or `t.kind` is "set" and `Array.isArray(raw)`:
  - **For let i = 0; i < raw.length; i += 1:**
    - Calls `validateNativeValueBounds(t.elem, raw[i], spec, `${where}[${i}]`)`.
  - Returns.
- **If** `t.kind` is "map" and `raw` is an object and `!Array.isArray(raw)`:
  - **For each `[k, v]` in `Object.entries(raw as Record<string, unknown>)`:**
    - Calls `validateNativeValueBounds(t.value, v, spec, `${where}[${k}]`)`.
  - Returns.
- **If** `t.kind` is "named" and `raw` is an object and `!Array.isArray(raw)`:
  - Sets `obj` to `raw`.
  - **If** `t.target` is "record":
    - Finds the matching item in `spec.records` ((r) => r.name === t.name) (as `rec`).
    - **If** `rec`:
      - **For each `f` in `rec.fields`:**
        - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${f.name}`)`.
  - **Otherwise:**
    - **If** `t.target` is "tagged":
      - Finds the matching item in `spec.taggedUnions` ((u) => u.name === t.name) (as `union`).
      - Sets `tag` to `obj.tag` when `obj.tag` is a string, otherwise `undefined`.
      - Finds the matching item in `union?.variants` ((v) => v.name === tag) (as `variant`).
      - **If** `variant`:
        - **For each `f` in `variant.fields`:**
          - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${variant.name}.${f.name…`.

*Source: [swift.ts:284–331](../../../../../packages/vibestack/src/targets/swift.ts#L284-L331)*

### `validateNativeReplayTraces(spec, traces)`

*Takes `spec` (`NativeModuleSpec`) and `traces` (`ReplayRequest["traces"]`).*

- Sets `transitionByName` to `new Map(spec.transitions.map((t) => [t.name, t]))`.
- **For let ti = 0; ti < traces.length; ti += 1:**
  - Sets `trace` to `traces[ti] ?? []`.
  - **For let si = 0; si < trace.length; si += 1:**
    - Sets `step` to `trace[si]`.
    - If `step.state` is present and `spec.stateType`, calls `validateNativeValueBounds(spec.stateType, step.state, spec, `trace[${ti}][${si}].state`)`.
    - Sets `ev` to `step.event`.
    - **If** `ev` and `ev.type` is a string:
      - Calls `transitionByName.get(ev.type)` (as `tr`).
      - **If** `tr`:
        - **For each `p` in `tr.params`:**
          - Calls `validateNativeValueBounds(p.type, ev[p.name], spec, `trace[${ti}][${si}].event.${p.name…`.

*Source: [swift.ts:333–353](../../../../../packages/vibestack/src/targets/swift.ts#L333-L353)*

### `prepareNativeReplayContext(opts)`

*Takes `opts` (`{ readonly req: ReplayRequest; readonly langLabel: string; …`); asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | { readonly spec: NativeModuleSpec; readonly bridgeFile: string; readonly traceContent: string; readonly workDir: string; readonly t…`.*

- Sets `{ req, langLabel, cacheTag, bridgeExt, …` to `opts`.
- Calls `extractNativeModuleSpec(req.model.ir)` (as `spec`).
- Calls `path.join(req.ownerDir, "gen", `${spec.pascalName}Bridge.${bridgeExt}`)` (as `bridgeFile`).
- Returns `{ immediate: { ok: false, summary: `missing generated ${langLabel} bridge at ${bridgeFile…` if `!fs.existsSync(bridgeFile)`.
- Sets `traceContent` to `undefined`.
- **Tries the following:**
  - Calls `validateNativeReplayTraces(spec, req.traces)`.
  - Updates `traceContent = `${req.traces.map((trace, idx) => serializeExactJson({ modu…`.
  **If `error (error)` occurs:**
    - Returns `{ immediate: { ok: false, summary: `${langLabel} replay trace validation failed for ${req…`.
- Awaits `fingerprint(req.ownerDir)` (as `fp`).
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Awaits `entry(req.root, "action", `${cacheTag}:${relOwner}:${req.spec.name}`, { format: `${cach…` (as `kept`).
- Sets `okSummary` to ``generated ${langLabel} agrees with Quint on ${req.traces.length} traces${req.wireR…`.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }` if `recall<boolean>(req.memory, kept)`.
- Calls `path.join(cacheDirectory(req.root), `${cacheTag}-${spec.pascalName}-${digest(req.ownerD…` (as `workDir`).
- Calls `fs.mkdirSync(workDir, { recursive: true })`.
- Calls `path.join(workDir, "traces.jsonl")` (as `tracePath`).
- Calls `writeWhole(tracePath, traceContent)`.
- Returns `{ spec, bridgeFile, traceContent, workDir, tracePath, kept, okSummary }`.

*Source: [swift.ts:355–411](../../../../../packages/vibestack/src/targets/swift.ts#L355-L411)*

### `executeNativeReplayBinary(opts)`

*Takes `opts` (`{ readonly req: ReplayRequest; readonly exe: string; readon…`); asynchronously returns `Promise<StageOutcome>`.*

Awaits `runNativeExecOutcome({ exe: opts.exe, args: opts.args, cwd: opts.cwd, okSummary: opts.o…` (as `run`), if `run.ok`, calls `store(opts.req.memory, opts.kept, true)`, and returns `run`.

*Source: [swift.ts:413–438](../../../../../packages/vibestack/src/targets/swift.ts#L413-L438)*

### `runOwnerCustomTestCommand(req, label)`

*Takes `req` (`TestRequest`) and `label` (`string`); asynchronously returns `Promise<StageOutcome>`.*

- Sets `cmd` to `req.owner.testCommand`.
- Sets `shell` to `"cmd"` when `process.platform` is "win32", otherwise `"/bin/sh"`.
- Sets `shellArgs` to `["/c", cmd]` when `process.platform` is "win32", otherwise `["-c", cmd]`.
- Awaits `exec(shell, shellArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)` (as `r`).
- Sets `ok` to `r.status === 0 && !r.stopped`.
- Calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`).
- Returns `{ ok, summary: ok ? `${label} custom tests pass (${cmd})` : `${label} custom tests failed…`.

*Source: [swift.ts:440–456](../../../../../packages/vibestack/src/targets/swift.ts#L440-L456)*

### `fieldSignatureKey(fieldNames)`

*Takes `fieldNames` (`readonly string[]`); returns `string`.*

Returns the result of `[...fieldNames].sort().join("\0")`.

*Source: [swift.ts:458–460](../../../../../packages/vibestack/src/targets/swift.ts#L458-L460)*

### `resolveNativeNumericKind(ir, t0)`

*Takes `ir` (`ModuleIR`) and `t0` (`Json`); returns `string | undefined`.*

- Returns `undefined` if `t0` is missing or false or `t0` is not an object.
- **If** `t0.kind` is "const":
  - Finds the matching item in `ir.typedefs` ((d) => d.name === t0.name || d.base === t0.name) (as `def`).
  - Calls `(def?.base ?? String(t0.name)).split("::").pop()` (as `label`).
  - Returns `label` if `label` and `NATIVE_INT_BOUNDS[label]`.
  - If `def`, returns the result of `resolveNativeNumericKind(ir, def.type)`.
- Calls `ir.types.numericKind(t0)` (as `nk`).
- Returns `nk && NATIVE_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [swift.ts:462–472](../../../../../packages/vibestack/src/targets/swift.ts#L462-L472)*

### `resolveNativeType(ir, t0, targetKinds)`

*Takes `ir` (`ModuleIR`), `t0` (`Json`), and `targetKinds` (`ReadonlyMap<string, "enum" | "tagged" | "record">`); returns `NativeType`.*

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

*Takes `ir` (`ModuleIR`); returns `NativeModuleSpec`.*

- Calls `toNativePascal(ir.name)` (as `pascalName`).
- Sets `targetKinds` to `new Map<string, "enum" | "tagged" | "record">()`.
- Sets `enums` to `[]`.
- Sets `taggedUnions` to `[]`.
- Sets `records` to `[]`.
- Sets `variantToEnum` to `new Map<string, { readonly enumName: string; readonly variant: string; readonly tag…`.
- Sets `recordsByFieldKey` to `new Map<string, NativeRecordDef>()`.
- **For each `def` in `ir.localTypedefs`:**
  - Sets `base` to `def.base ?? def.name`.
  - Calls `toNativePascal(base)` (as `name`).
  - Calls `ir.types.resolve(def.type)` (as `resolved`).
  - **If** `resolved.kind` is "sum":
    - Saves `name` in `targetKinds`.
  - **Otherwise:**
    - If `resolved.kind` is "rec", saves `name` in `targetKinds`.
- Sets `stateTypeName` to `undefined`.
- **If** `ir.roles.stateType`:
  - Sets `decl` to `ir.types.typedef(ir.roles.stateType.name)` when `ir.roles.stateType.kind` is "const", otherwise `i…`.
  - **If** `decl`:
    - Updates `stateTypeName = toNativePascal(decl.base ?? decl.name)`.
  - **Otherwise:**
    - **If** `ir.types.resolve(ir.roles.stateType).kind` is "rec":
      - Updates `stateTypeName = `${pascalName}State``.
      - Saves `stateTypeName` in `targetKinds`.
- Sets `stepOutTypeName` to `undefined`.
- Sets `outputElemType` to `undefined`.
- **If** `ir.roles.output`:
  - Calls `ir.types.named(ir.roles.output.type, "rec")` (as `decl`).
  - Updates `stepOutTypeName = decl ? toNativePascal(decl.base ?? decl.name) : `${pascalNa…`.
  - Saves `stepOutTypeName` in `targetKinds`.
  - Calls `ir.types.resolve(ir.roles.output.out)` (as `outList`).
  - If `outList.kind` is "list", updates `outputElemType = resolveNativeType(ir, outList.elem, targetKinds)`.
- Sets `emittedNames` to `new Set<string>()`.
- Sets `registerRecord` to `(recName: string, resolvedRec: Json) => { emittedNames.add(recName); const fields: …`.
- **For each `def` in `ir.localTypedefs`:**
  - Sets `base` to `def.base ?? def.name`.
  - Calls `toNativePascal(base)` (as `name`).
  - If `emittedNames` already contains `name`, skips to the next iteration.
  - Calls `ir.types.resolve(def.type)` (as `resolved`).
  - **If** `resolved.kind` is "sum" and `!ir.types.tagged(resolved)`:
    - Calls `emittedNames.add(name)`.
    - Calls `ir.types.fields(resolved).map((f) => f.fieldName)` (as `variants`).
    - Appends `{ name, variants }` to `enums`.
    - **For each `v` in `variants`:**
      - Saves `v` in `variantToEnum`.
  - **Otherwise:**
    - **If** `ir.types.tagged(resolved)`:
      - Calls `emittedNames.add(name)`.
      - Calls `ir.types.fields(resolved).map((v) => { const carried = ir.types.payload(v); const field…` (as `variants`).
      - Appends `{ name, variants }` to `taggedUnions`.
    - **Otherwise:**
      - If `resolved.kind` is "rec", calls `registerRecord(name, resolved)`.
- **For each `extra` in `[ { name: stateTypeName, raw: ir.roles.stateType }, { name:…`:**
  - **If** `extra.name` and `emittedNames` does not contain `extra.name` and `extra.raw`:
    - Calls `ir.types.resolve(extra.raw)` (as `resolved`).
    - If `resolved.kind` is "rec", calls `registerRecord(extra.name, resolved)`.
- Sets `funByName` to `new Map(ir.funs.map((f) => [String(f.name), f]))`.
- Sets `valByName` to `new Map(ir.vals.map((v) => [String(v.name), v]))`.
- Sets `initialVal` to `valByName.get("initial") ?? funByName.get("initial")`.
- Sets `initialExpr` to `initialVal?.expr`.
- Sets `roleDefNames` to `new Set<string>(["initial", ...ir.roles.always, ...ir.roles.steps.map((s) => s.name…`.
- Calls `ir.roles.transitions.map((t) => { roleDefNames.add(t.name); if (t.guard) roleDefNames.a…` (as `transitions`).
- Sets `invariants` to `[]`.
- **For each `rule` in `ir.roles.always`:**
  - Calls `funByName.get(rule)` (as `fn`).
  - If `!fn?.expr` or `fn.expr.kind` is not "lambda" or `!Array.isArray(fn.expr.params)`, skips to the next iteration.
  - Calls `ir.origin(rule)` (as `origin`).
  - Appends `{ name: rule, params: fn.expr.params.map((p: Json) => Strin…` to `invariants`.
- Sets `stepInvariants` to `[]`.
- **For each `stepRule` in `ir.roles.steps`:**
  - If `stepRule.via` or `stepRule.out`, skips to the next iteration.
  - Calls `funByName.get(stepRule.name)` (as `fn`).
  - If `!fn?.expr` or `fn.expr.kind` is not "lambda" or `!Array.isArray(fn.expr.params)` or `fn.expr.params.length` is below `2`, skips to the next iteration.
  - Calls `ir.origin(stepRule.name)` (as `origin`).
  - Appends `{ name: stepRule.name, params: fn.expr.params.map((p: Json)…` to `stepInvariants`.
- Sets `helpers` to `[]`.
- **For each `fn` in `ir.funs`:**
  - Calls `String(fn.name)` (as `name`).
  - If `roleDefNames` already contains `name` or `ir.simulatorOnly` already contains `name`, skips to the next iteration.
  - If `fn.expr?.kind` is not "lambda" or `!Array.isArray(fn.expr.params)`, skips to the next iteration.
  - Calls `ir.sig(fn)` (as `sig`).
  - Appends `{ name, params: sig.params.map((p) => ({ name: p.name, type…` to `helpers`.
- Sets `stateType` to `resolveNativeType(ir, ir.roles.stateType, targetKinds)` when `ir.roles.stateType`, otherwise `undef…`.
- Sets `senderType` to `resolveNativeType(ir, ir.roles.sender, targetKinds)` when `ir.roles.sender`, otherwise `undefined`.
- Returns `{ moduleName: ir.name, pascalName, source: ir.source, enums, taggedUnions, records, varia…`.

*Source: [swift.ts:512–704](../../../../../packages/vibestack/src/targets/swift.ts#L512-L704)*

### `collectRecordFieldsFromApp(args)`

*Takes `args` (`readonly Json[]`); returns `{ readonly name: string; readonly expr: Json; }[]`.*

- Sets `out` to `[]`.
- **For let i = 0; i + 1 < args.length; i += 2:**
  - Sets `keyNode` to `args[i]`.
  - Sets `valNode` to `args[i + 1]`.
  - If `keyNode?.kind` is "str" and `valNode`, appends `{ name: String(keyNode.value), expr: valNode }` to `out`.
- Returns `out`.

*Source: [swift.ts:706–716](../../../../../packages/vibestack/src/targets/swift.ts#L706-L716)*

### `translateNativeExpr(expr, spec, dialect, locals)`

*Takes `expr` (`Json`), `spec` (`NativeModuleSpec`), `dialect` (`NativeExprDialect`), and `locals` (`ReadonlyMap<string, string>`); returns `string`.*

- If `expr` is missing or false or `expr` is not an object, returns the result of `dialect.intLit("0")`.
- Sets `rec` to `(node: Json, env: ReadonlyMap<string, string> = locals) => translateNativeExpr(node…`.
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
    - Sets `opdef` to `expr.opdef`.
    - If `opdef` is missing or false, returns the result of `rec(expr.expr)`.
    - Calls `String(opdef.name)` (as `varName`).
    - Calls `rec(opdef.expr)` (as `valStr`).
    - Sets `next` to `new Map(locals)`.
    - Saves `varName` in `next`.
    - Returns the result of `dialect.letExpr(varName, valStr, rec(expr.expr, next))`.
  **When `"app"`:**
    - Calls `String(expr.opcode)` (as `op`).
    - Sets `args` to `expr.args` when `Array.isArray(expr.args)`, otherwise `[]`.
    - **If** `op` is "variant" and `args.length` is at least `1` and `args[0]?.kind` is "str":
      - Calls `String(args[0].value)` (as `vName`).
      - Calls `spec.variantToEnum.get(vName)` (as `ev`).
      - **If** `ev`:
        - If `ev.tagged` is missing or false, returns the result of `dialect.enumRef(ev.enumName, ev.variant)`.
        - Sets `payloadNode` to `args[1]`.
        - Sets `fields` to `payloadNode?.kind === "app" && payloadNode.opcode === "Rec" ? collectRecordFieldsFr…`.
        - Returns the result of `dialect.taggedCtor(ev.enumName, ev.variant, fields)`.
    - **If** `op` is "Rec":
      - Calls `collectRecordFieldsFromApp(args)` (as `rawFields`).
      - Calls `spec.recordsByFieldKey.get(fieldSignatureKey(rawFields.map((f) => f.name)))` (as `recDef`).
      - Sets `ordered` to `recDef ? recDef.fields.map((f) => { const match = rawFields.find((rf) => rf.name ==…`.
      - Returns the result of `dialect.recordCtor(recDef?.name ?? spec.stateTypeName ?? "State", ordered)`.
    - **If** `op` is "with":
      - Sets `updates` to `[]`.
      - Sets `cur` to `expr`.
      - **For cur?.kind === "app" && cur.opcode === "with" && Array.isArr…:**
        - If `cur.args[1]?.kind` is "str", calls `updates.unshift({ name: String(cur.args[1].value), expr: rec(cur.args[2]) })`.
        - Updates `cur = cur.args[0]`.
      - Returns the result of `dialect.recordUpdate(rec(cur), updates)`.
    - If `op` is "field" and `args.length` is `2` and `args[1]?.kind` is "str", returns the result of `dialect.fieldAccess(rec(args[0]), String(args[1].value))`.
    - If `op` is "List", returns the result of `dialect.listLit(args.map((a) => rec(a)))`.
    - If `op` is "Set", returns the result of `dialect.setLit(args.map((a) => rec(a)))`.
    - **If** `op` is "Map":
      - Sets `entries` to `[]`.
      - **For each `a` in `args`:**
        - If `a?.kind` is "app" and `a.opcode` is "Tup" and `Array.isArray(a.args)` and `a.args.length` is `2`, appends `[rec(a.args[0]), rec(a.args[1])]` to `entries`.
      - Returns the result of `dialect.mapLit(entries)`.
    - If `op` is "append" and `args.length` is `2`, returns the result of `dialect.listAppend(rec(args[0]), rec(args[1]))`.
    - If `op` is "concat" and `args.length` is `2`, returns the result of `dialect.listConcat(rec(args[0]), rec(args[1]))`.
    - If `op` is "length" and `args.length` is `1`, returns the result of `dialect.listLength(rec(args[0]))`.
    - If `op` is "size" and `args.length` is `1`, returns the result of `dialect.setSize(rec(args[0]))`.
    - If `op` is "keys" and `args.length` is `1`, returns the result of `dialect.mapKeys(rec(args[0]))`.
    - **If** `op` is "contains" or `op` is "in" and `args.length` is `2`:
      - Sets `isIn` to `op === "in"`.
      - Sets `coll` to `args[1]` when `isIn`, otherwise `args[0]`.
      - Sets `item` to `args[0]` when `isIn`, otherwise `args[1]`.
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
    - Sets `binOps` to `{ eq: "==", neq: "!=", iff: "==", ilt: "<", ilte: "<=", igt: ">", igte: ">=", iadd:…`.
    - Returns ``((${rec(args[0])}) ${binOps[op]} (${rec(args[1])}))`` if `op in binOps` and `args.length` is `2`.
    - Returns the result of `dialect.callHelper(op, args.map((a) => rec(a)))`.
  **Default:**
    - Returns the result of `dialect.intLit("0")`.

*Source: [swift.ts:718–850](../../../../../packages/vibestack/src/targets/swift.ts#L718-L850)*

### `swiftIdent(name)`

*Takes `name` (`string`); returns `string`.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")` (as `clean`), sets `safe` to ``_${clean}`` when `/^[0-9]/.test(clean)`, otherwise `clean || "_item"`, and returns `SWIFT_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [swift.ts:861–865](../../../../../packages/vibestack/src/targets/swift.ts#L861-L865)*

### `swiftTypeStr(t)`

*Takes `t` (`NativeType`); returns `string`.*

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

*Takes `u` (`NativeTaggedUnionDef`); returns `string[]`.*

- Sets `lines` to `[ `public enum ${u.name}: Codable, Equatable, Hashable, Sendable {`, ]`.
- **For each `v` in `u.variants`:**
  - Calls `swiftIdent(toNativeCamel(v.name))` (as `c`).
  - **If** `v.fields.length`:
    - Appends `` case ${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: $…` to `lines`.
  - **Otherwise:**
    - Appends `` case ${c}`` to `lines`.
- Appends `""` to `lines`.
- **For each `v` in `u.variants`:**
  - Calls `swiftIdent(toNativeCamel(v.name))` (as `c`).
  - Appends `` case ${JSON.stringify(v.name)}:`` to `lines`.
  - **If** `v.fields.length`:
    - **For each `f` in `v.fields`:**
      - Appends `` let ${swiftIdent(f.name)} = try container.decode(${swiftT…` to `lines`.
    - Appends `` self = .${c}(${v.fields.map((f) => `${swiftIdent(f.name)}…` to `lines`.
  - **Otherwise:**
    - Appends `` self = .${c}`` to `lines`.
- Appends `' default: throw DecodingError.dataCorrupted(.init(codingPa…` to `lines`.
- **For each `v` in `u.variants`:**
  - Calls `swiftIdent(toNativeCamel(v.name))` (as `c`).
  - **If** `v.fields.length`:
    - Appends `` case let .${c}(${v.fields.map((f) => swiftIdent(f.name)).…` to `lines`.
    - Appends `` try container.encode(${JSON.stringify(v.name)}, forKey: _…` to `lines`.
    - **For each `f` in `v.fields`:**
      - Appends `` try container.encode(${swiftIdent(f.name)}, forKey: _Wire…` to `lines`.
  - **Otherwise:**
    - Appends `` case .${c}:`` to `lines`.
    - Appends `` try container.encode(${JSON.stringify(v.name)}, forKey: _…` to `lines`.
- Appends `" }"` to `lines`.
- Returns `lines`.

*Source: [swift.ts:918–973](../../../../../packages/vibestack/src/targets/swift.ts#L918-L973)*

### `emitSwiftEventEnum(spec)`

*Takes `spec` (`NativeModuleSpec`); returns `string[]`.*

- Sets `name` to ``${spec.pascalName}Event``.
- Sets `lines` to `[`public enum ${name}: Codable, Equatable, Hashable, Sendable {`]`.
- **If** `spec.transitions.length` is missing or false:
  - Appends `" case noop"` to `lines`.
  - Returns `lines`.
- **For each `t` in `spec.transitions`:**
  - Calls `swiftIdent(t.camelName)` (as `c`).
  - **If** `t.params.length`:
    - Appends `` case ${c}(${t.params.map((p) => `${swiftIdent(p.name)}: $…` to `lines`.
  - **Otherwise:**
    - Appends `` case ${c}`` to `lines`.
- Appends `""` to `lines`.
- **For each `t` in `spec.transitions`:**
  - Calls `swiftIdent(t.camelName)` (as `c`).
  - Appends `` case ${JSON.stringify(t.name)}:`` to `lines`.
  - **If** `t.params.length`:
    - **For each `p` in `t.params`:**
      - Appends `` let ${swiftIdent(p.name)} = try container.decode(${swiftT…` to `lines`.
    - Appends `` self = .${c}(${t.params.map((p) => `${swiftIdent(p.name)}…` to `lines`.
  - **Otherwise:**
    - Appends `` self = .${c}`` to `lines`.
- Appends `' default: throw DecodingError.dataCorrupted(.init(codingPa…` to `lines`.
- **For each `t` in `spec.transitions`:**
  - Calls `swiftIdent(t.camelName)` (as `c`).
  - **If** `t.params.length`:
    - Appends `` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).…` to `lines`.
    - Appends `` try container.encode(${JSON.stringify(t.name)}, forKey: _…` to `lines`.
    - **For each `p` in `t.params`:**
      - Appends `` try container.encode(${swiftIdent(p.name)}, forKey: _Wire…` to `lines`.
  - **Otherwise:**
    - Appends `` case .${c}:`` to `lines`.
    - Appends `` try container.encode(${JSON.stringify(t.name)}, forKey: _…` to `lines`.
- Appends `" }"` to `lines`.
- Returns `lines`.

*Source: [swift.ts:975–1033](../../../../../packages/vibestack/src/targets/swift.ts#L975-L1033)*

### `swiftCaseHeader(t)`

*Takes `t` (`NativeTransitionSpec`); returns `string`.*

Calls `swiftIdent(t.camelName)` (as `c`), then returns `t.params.length ? ` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")})…`.

*Source: [swift.ts:1035–1040](../../../../../packages/vibestack/src/targets/swift.ts#L1035-L1040)*

### `swiftTransitionLocals(t, stateBinding)`

*Takes `t` (`NativeTransitionSpec`) and `stateBinding` (`string`); returns `Map<string, string>`.*

- Sets `locals` to `new Map<string, string>([[stateBinding, "state"]])`.
- **For each `p` in `t.params`:**
  - Saves `p.name` in `locals`.
- If `t.hasSender`, saves `SENDER` in `locals`.
- Returns `locals`.

*Source: [swift.ts:1042–1047](../../../../../packages/vibestack/src/targets/swift.ts#L1042-L1047)*

### `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`

*Takes `spec` (`NativeModuleSpec`), `specTy` (`string`), `errorTy` (`string`), and `bridgeTy` (`string`); returns `string`.*

Returns the result of `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", `public en…`.

*Source: [swift.ts:1049–1080](../../../../../packages/vibestack/src/targets/swift.ts#L1049-L1080)*

### `swiftBoundsExpr(t, expr, spec)`

*Takes `t` (`NativeType`), `expr` (`string`), and `spec` (`NativeModuleSpec`); returns `string | undefined`.*

- **If** `t.kind` is "int64":
  - Calls `nativeIntBounds(t.numericKind)` (as `bounds`).
  - Returns `undefined` if `bounds` is missing or false.
  - Sets `minLit` to `"Int64.min"` when `bounds[0]` is `INT64_MIN`, otherwise ``Int64(${bounds[0]})``.
  - Sets `maxLit` to `"Int64.max"` when `bounds[1]` is `INT64_MAX`, otherwise ``Int64(${bounds[1]})``.
  - Returns ``((${expr}) >= ${minLit} && (${expr}) <= ${maxLit})``.
- **If** `t.kind` is "list" or `t.kind` is "set":
  - Calls `swiftBoundsExpr(t.elem, "$0", spec)` (as `inner`).
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- **If** `t.kind` is "map":
  - Calls `swiftBoundsExpr(t.value, "$0.value", spec)` (as `inner`).
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- **If** `t.kind` is "named" and `t.target` is "record":
  - Finds the matching item in `spec.records` ((r) => r.name === t.name) (as `rec`).
  - Returns `undefined` if `rec` is missing or false.
  - Calls `rec.fields .map((f) => swiftBoundsExpr(f.type, `(${expr}).${swiftIdent(f.name)}`, spec)…` (as `checks`).
  - Returns `checks.length ? `(${checks.join(" && ")})` : undefined`.
- Returns `undefined`.

*Source: [swift.ts:1082–1107](../../../../../packages/vibestack/src/targets/swift.ts#L1082-L1107)*

### `emitSwiftModule(ir)`

*Takes `ir` (`ModuleIR`); returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`.*

- Calls `extractNativeModuleSpec(ir)` (as `spec`).
- Calls `swiftExprDialect()` (as `dialect`).
- Calls `deriveNativeNames(spec, swiftTypeStr, "Int64")` (as `{ stateTy, eventTy, errorTy, specTy, br…`).
- Sets `senderDecl` to ``, by: ${swiftTypeStr(spec.senderType)}`` when `spec.senderType`, otherwise `""`.
- Sets `senderCall` to `", by: by"` when `spec.senderType`, otherwise `""`.
- Sets `noopReturn` to `spec.hasOutput && spec.stepOutTypeName ? `${spec.stepOutTypeName}(state: state, out…`.
- Sets `lines` to `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", "priva…`.
- **For each `e` in `spec.enums`:**
  - Appends ``public enum ${e.name}: String, Codable, Equatable, Hashabl…` to `lines`.
  - **For each `v` in `e.variants`:**
    - Appends `` case ${swiftIdent(toNativeCamel(v))} = ${JSON.stringify(v…` to `lines`.
  - Appends `"}"` to `lines`.
- **For each `u` in `spec.taggedUnions`:**
  - Appends `...emitSwiftTaggedUnion(u)` to `lines`.
- **For each `r` in `spec.records`:**
  - Appends ``public struct ${r.name}: Codable, Equatable, Hashable, Sen…` to `lines`.
  - **For each `f` in `r.fields`:**
    - Appends `` public var ${swiftIdent(f.name)}: ${swiftTypeStr(f.type)}`` to `lines`.
  - Appends `` public init(${r.fields.map((f) => `${swiftIdent(f.name)}:…` to `lines`.
- Appends `...emitSwiftEventEnum(spec)` to `lines`.
- Appends ``public enum ${specTy} {`` to `lines`.
- **For each `h` in `spec.helpers`:**
  - Sets `locals` to `new Map(h.params.map((p) => [p.name, swiftIdent(p.name)]))`.
  - Calls `h.params.map((p) => `_ ${swiftIdent(p.name)}: ${swiftTypeStr(p.type)}`).join(", ")` (as `paramsStr`).
  - Appends `` public static func ${swiftIdent(h.name)}(${paramsStr}) ->…` to `lines`.
- If `spec.initialExpr`, appends `` public static func initial() -> ${stateTy} {`` to `lines`.
- Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)` (as `invChecks`).
- Appends `` public static func inv(_ state: ${stateTy}) -> Bool {`` to `lines`.
- Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)` (as `stepInvChecks`).
- Appends `` public static func stepInv(_ prev: ${stateTy}, _ next: ${…` to `lines`.
- Appends `` public static func enabled(_ state: ${stateTy}, _ event: …` to `lines`.
- **If** `spec.transitions.length` is missing or false:
  - Appends `" _ = (state, event)"` to `lines`.
- **Otherwise:**
  - Appends `" switch event {"` to `lines`.
  - **For each `t` in `spec.transitions`:**
    - Appends `swiftCaseHeader(t)` to `lines`.
    - Sets `expr` to `t.guardExpr ? translateNativeExpr(t.guardExpr, spec, dialect, swiftTransitionLocals…`.
    - Appends `` return ${expr}`` to `lines`.
  - Appends `" }"` to `lines`.
- Appends `" }"` to `lines`.
- Appends `` public static func step(_ state: ${stateTy}, _ event: ${e…` to `lines`.
- **If** `spec.transitions.length` is missing or false:
  - Appends `` return ${noopReturn}`` to `lines`.
- **Otherwise:**
  - Appends `` guard enabled(state, event${senderCall}) else { return ${…` to `lines`.
  - **For each `t` in `spec.transitions`:**
    - Appends `swiftCaseHeader(t)` to `lines`.
    - Sets `expr` to `t.bodyExpr ? translateNativeExpr(t.bodyExpr, spec, dialect, swiftTransitionLocals(t…`.
    - Appends `` return ${expr}`` to `lines`.
  - Appends `" }"` to `lines`.
- Sets `stateBoundsCheck` to `swiftBoundsExpr(spec.stateType, "decoded", spec)` when `spec.stateType`, otherwise `undefined`.
- Appends `" }"` to `lines`.
- Sets `bridgePath` to ``${spec.pascalName}Bridge.swift``.
- Sets `testPath` to ``Tests/${spec.pascalName}Tests.swift``.
- Calls `lines.join("\n")` (as `bridgeContent`).
- Calls `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)` (as `testContent`).
- Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

*Source: [swift.ts:1109–1291](../../../../../packages/vibestack/src/targets/swift.ts#L1109-L1291)*

### `emitSwiftOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

- Sets `files` to `[]`.
- **For each `{ model }` in `selectEmittableNativeModels(ctx)`:**
  - Appends `...emitSwiftModule(model.ir).files` to `files`.
- Returns `{ files }`.

*Source: [swift.ts:1293–1299](../../../../../packages/vibestack/src/targets/swift.ts#L1293-L1299)*

### `isSwiftFile(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `name.endsWith(".swift") || name === "Package.swift" || name === "Package.resolved"`.

*Source: [swift.ts:1307–1308](../../../../../packages/vibestack/src/targets/swift.ts#L1307-L1308)*

### `collectSwiftFiles(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Returns the result of `collectOwnerFiles(dir, SWIFT_SKIP_DIRS, isSwiftFile)`.

*Source: [swift.ts:1310–1312](../../../../../packages/vibestack/src/targets/swift.ts#L1310-L1312)*

### `swiftFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

Returns the result of `computeOwnerFastStamps( root, collectSwiftFiles(ownerDir), clock, ["swift", "swiftc"].m…`.

*Source: [swift.ts:1314–1321](../../../../../packages/vibestack/src/targets/swift.ts#L1314-L1321)*

### `swiftInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

Returns the result of `computeOwnerFingerprint(ownerDir, collectSwiftFiles(ownerDir), "swift-v1", kind, mode)`.

*Source: [swift.ts:1323–1325](../../../../../packages/vibestack/src/targets/swift.ts#L1323-L1325)*

### `fingerprintSwift(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets `cwd` to `ownerDir` when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `probeToolVersion(findBinaryIn("swift"), ["--version"], cwd)` and `probeToolVersion(findBinaryIn("swiftc"), ["--version"], cwd)` concurrently (as `[swiftVer, swiftcVer]`).
- Sets `extra` to `{}`.
- If `swiftcVer`, updates `extra.swiftc = swiftcVer`.
- **For each `m` in `["Package.swift", "Package.resolved"]`:**
  - Calls `path.join(ownerDir, m)` (as `full`).
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns `{ id: "swift", version: swiftVer ?? swiftcVer ?? "unknown", extra }`.

*Source: [swift.ts:1327–1340](../../../../../packages/vibestack/src/targets/swift.ts#L1327-L1340)*

### `buildSwiftReplayRunner(spec)`

*Takes `spec` (`NativeModuleSpec`); returns `string`.*

- Sets `specTy` to ``${spec.pascalName}Spec``.
- Sets `senderExtract` to `spec.senderType ? [ ' guard let byRaw = evObj["by"], let byData = try? JSONSerializ…`.
- Sets `byCall` to `", by: by"` when `spec.senderType`, otherwise `""`.
- Sets `nextState` to `"nextRes.state"` when `spec.hasOutput`, otherwise `"nextRes"`.
- Returns the result of `[ "import Foundation", "", "@main struct ReplayMain {", " static func main() {", ' guar…`.

*Source: [swift.ts:1342–1417](../../../../../packages/vibestack/src/targets/swift.ts#L1342-L1417)*

### `collectUserNativeFiles(ownerDir, allFiles, ext, isTest)`

*Takes `ownerDir` (`string`), `allFiles` (`readonly string[]`), `ext` (`string`), and `isTest` (`(relPosix: string) => boolean`); returns `string[]`.*

Returns the result of `allFiles.filter((abs) => { if (!abs.endsWith(ext)) return false; const rel = path.relat…`.

*Source: [swift.ts:1419–1430](../../../../../packages/vibestack/src/targets/swift.ts#L1419-L1430)*

### `isSwiftTestPath(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns `/(?:^|\/)Tests\/.*\.swift$/.test(relPosixPath) || /Tests\.swift$/.test(relPosixPath)`.

*Source: [swift.ts:1432–1434](../../../../../packages/vibestack/src/targets/swift.ts#L1432-L1434)*

### `typecheckSwiftOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(req.ownerDir, "gen")` (as `genDir`).
- Sets `bridgeFiles` to `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.swi…`.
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
- Sets `kept` to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "swift-types-v2", …`.
- Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck (cached)", detail: "",…` if `kept` and `recall<boolean>(req.memory, kept)`.
- Sets `tasks` to `[]`.
- **If** `hasPkg` and `swiftExe`:
  - **For each `file` in `bridgeFiles`:**
    - Appends `runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck",…` to `tasks`.
  - Appends `runNativeExecOutcome({ exe: swiftExe, args: ["build"], cwd:…` to `tasks`.
- **Otherwise:**
  - Sets `checkFiles` to `[...bridgeFiles, ...userSwiftFiles]`.
  - If `checkFiles.length`, appends `runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck",…` to `tasks`.
- Runs `tasks` concurrently (as `outcomes`).
- Finds the matching item in `outcomes` ((o) => !o.ok) (as `failed`).
- Returns `failed` if `failed`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck", detail: "", cacheabl…`.

*Source: [swift.ts:1436–1504](../../../../../packages/vibestack/src/targets/swift.ts#L1436-L1504)*

### `replaySwiftOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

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

*Takes `testFiles` (`readonly string[]`), `runOne` (`(testFile: string) => Promise<StageOutcome | undefined>`), `passSummary` (`string`), `kept` (`Awaited<ReturnType<typeof entry>> | undefined`), and `memory` (`TestRequest["memory"]`); asynchronously returns `Promise<StageOutcome>`.*

- Runs `testFiles.map(runOne)` concurrently (as `outcomes`).
- Finds the matching item in `outcomes` ((o) => o && !o.ok) (as `failed`).
- Returns `failed` if `failed`.
- If `kept`, calls `store(memory, kept, true)`.
- Returns `{ ok: true, summary: passSummary, detail: "", cacheable: true }`.

*Source: [swift.ts:1546–1558](../../../../../packages/vibestack/src/targets/swift.ts#L1546-L1558)*

### `testSwiftOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `req.owner.testCommand`, returns the result of `runOwnerCustomTestCommand(req, "Swift")`.
- Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))` (as `hasPkg`).
- Calls `path.join(req.ownerDir, "gen", "Tests")` (as `genTestsDir`).
- Sets `genTests` to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns `undefined` if `hasPkg` is missing or false and `genTests.length` is missing or false.
- Calls `findBinaryIn("swift")` (as `swiftExe`).
- Calls `findBinaryIn("swiftc")` (as `swiftcExe`).
- If `swiftExe` is missing or false and `swiftcExe` is missing or false, returns the result of `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)` (as `fp`).
- Calls `swiftInputFingerprint(req.ownerDir, "tests", req.mode)` (as `inputs`).
- Sets `kept` to `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "swi…`.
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

Sets `swiftTarget` to `{ id: "swift", label: "Swift", mode: "native-core", extensions: SWIFT_EXTENSIONS, m…`.

*Source: [swift.ts:1633–1649](../../../../../packages/vibestack/src/targets/swift.ts#L1633-L1649)*
