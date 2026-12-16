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

Sets the native int bounds (`NATIVE_INT_BOUNDS`) to `{ U8: [0n, 255n], I8: [-128n, 127n], U16: [0n, 65_535n], I16: [-32_768n, 32_767n], …`.

*Source: [swift.ts:44–57](../../../../../packages/vibestack/src/targets/swift.ts#L44-L57)*

### `nativeIntBounds(numericKind?)`

*Takes optional `numericKind` (`string`); returns `readonly [bigint, bigint] | undefined`.*

Returns `numericKind ? NATIVE_INT_BOUNDS[numericKind] : undefined`.

*Source: [swift.ts:59–61](../../../../../packages/vibestack/src/targets/swift.ts#L59-L61)*

### `toNativePascal(name)`

*Takes `name` (`string`); returns `string`.*

Calls `name.split(/[^A-Za-z0-9]+/).filter(Boolean)`, then returns the first item in the parts when the parts' length is 1 and `/^[A-Z]/.test(parts[0]!)`, otherwise returns parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") || "Model.

*Source: [swift.ts:168–172](../../../../../packages/vibestack/src/targets/swift.ts#L168-L172)*

### `toNativeCamel(name)`

*Takes `name` (`string`); returns `string`.*

- Sets the stripped to `name.slice(5)` when the name starts with "step_", otherwise the name.
- Calls `stripped.split(/[^A-Za-z0-9]+/).filter(Boolean)`.
- Returns "action" if the parts' length is missing.
- Sets the head to `parts[0]!.charAt(0).toLowerCase() + parts[0]!.slice(1)`.
- Calls `parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("")`.
- Returns `head + tail`.

*Source: [swift.ts:174–181](../../../../../packages/vibestack/src/targets/swift.ts#L174-L181)*

### `selectEmittableNativeModels(ctx)`

*Takes `ctx` (`EmitContext`); returns `{ name: string; spec: NonNullable<Spec | undefined>; model: NonNullable<Model | undefined>; }[]`.*

Sets the specs by name to `new Map(ctx.specs.map((s) => [s.name, s]))`, then delegates to `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…`.

*Source: [swift.ts:183–189](../../../../../packages/vibestack/src/targets/swift.ts#L183-L189)*

### `nativeMissingToolOutcome(label, installHint)`

*Takes `label` (`string`) and `installHint` (`string`); returns `StageOutcome`.*

Calls `Boolean(process.env.CI)`, then returns `{ ok: !strict, summary: strict ? `${label} toolchain is not installed (required in CI)` :…`.

*Source: [swift.ts:191–201](../../../../../packages/vibestack/src/targets/swift.ts#L191-L201)*

### `deriveNativeNames(spec, typeStr, fallbackScalar)`

*Takes `spec` (`NativeModuleSpec`), `typeStr` (`(t: NativeType) => string`), and `fallbackScalar` (`string`); returns `{ stateTy: string; eventTy: string; errorTy: string; specTy: string; bridgeTy: string; stepRetTy: string; }`.*

Sets the state ty to `spec.stateTypeName ?? (spec.stateType ? typeStr(spec.stateType) : fallbackScalar)`, then returns `{ stateTy, eventTy: `${spec.pascalName}Event`, errorTy: `${spec.pascalName}CoreError`, sp…`.

*Source: [swift.ts:203–213](../../../../../packages/vibestack/src/targets/swift.ts#L203-L213)*

### `formatRuleChecks(rules, paramBindings, spec, dialect)`

*Takes `rules` (`readonly NativeRuleSpec[]`), `paramBindings` (`readonly string[]`), `spec` (`NativeModuleSpec`), and `dialect` (`NativeExprDialect`); returns `string[]`.*

Delegates to `rules.map((rule) => { const pairs: [string, string][] = paramBindings.map((binding, idx…`.

*Source: [swift.ts:215–225](../../../../../packages/vibestack/src/targets/swift.ts#L215-L225)*

### `runNativeExecOutcome(opts)`

*Takes `opts` (`{ readonly exe: string; readonly args: string[]; readonly c…`); asynchronously returns `Promise<StageOutcome>`.*

Awaits `exec(opts.exe, opts.args, opts.cwd, opts.env ?? process.env, undefined, opts.signal)`, sets the ok to whether the r's status is 0 and the r's stopped is missing, calls ``${r.stdout}\n${r.stderr}`.trim()`, and returns `{ ok, summary: ok ? opts.okSummary : opts.failSummary, detail: ok ? "" : (r.stopped ? `${…`.

*Source: [swift.ts:227–245](../../../../../packages/vibestack/src/targets/swift.ts#L227-L245)*

### `serializeExactJson(value, where?)`

*Takes `value` and optional `where` (`string`); returns `string`.*

- When the value is a bigint:
  - Throws an error if the value is below the int64 minimum (`INT64_MIN`) or the value exceeds the int64 maximum (`INT64_MAX`).
  - Delegates to `value.toString()`.
- When the value is a number:
  - Throws an error (`${where}: non-finite number ${value}`) if the value is not a valid number.
  - Delegates to `String(value)`.
- If the value is not set or the value is a boolean or the value is a string, delegates to `JSON.stringify(value)`.
- Returns ``[${value.map((item, idx) => serializeExactJson(item, `${where}[${idx}]`)).join(",")}]`` if `Array.isArray(value)`.
- When the value is an object:
  - Sets the parts to an empty list.
  - For each `[k, v]` in `Object.entries(value as Record<string, unknown>)`:
    - If the v is present, appends ``${JSON.stringify(k)}:${serializeExactJson(v, `${where}.${k…` to the parts.
  - Returns ``{${parts.join(",")}}``.
- Returns "null".

*Source: [swift.ts:247–273](../../../../../packages/vibestack/src/targets/swift.ts#L247-L273)*

### `parseExactNativeInt(raw, where)`

*Takes `raw` and `where` (`string`); returns `bigint`.*

Returns the raw if the raw is a bigint, sets the text to `(Number.isInteger(raw) ? String(raw) : "")` when the raw is a number, otherwise `(typeof raw …`, if `/^-?\d+$/.test(text)`, delegates to `BigInt(text)`, and throws an error (`${where}: expected integer, got ${JSON.stringify(raw)}`).

*Source: [swift.ts:275–282](../../../../../packages/vibestack/src/targets/swift.ts#L275-L282)*

### `validateNativeValueBounds(t, raw, spec, where)`

*Takes `t` (`NativeType`), `raw`, `spec` (`NativeModuleSpec`), and `where` (`string`).*

- Returns if the raw is missing or the raw is not set.
- When the t is an int64:
  - Calls `parseExactNativeInt(raw, where)`.
  - Sets the bounds to `nativeIntBounds(t.numericKind) ?? [INT64_MIN, INT64_MAX]`.
  - Throws an error if the bi is below the first item in the bounds or the bi exceeds `bounds[1]`.
  - Returns.
- When the t is a list or the t is a set and `Array.isArray(raw)`:
  - For let i = 0; i < raw.length; i += 1:
    - Calls `validateNativeValueBounds(t.elem, raw[i], spec, `${where}[${i}]`)`.
  - Returns.
- When the t is a map and the raw is an object and `!Array.isArray(raw)`:
  - For each `[k, v]` in `Object.entries(raw as Record<string, unknown>)`:
    - Calls `validateNativeValueBounds(t.value, v, spec, `${where}[${k}]`)`.
  - Returns.
- When the t is a named and the raw is an object and `!Array.isArray(raw)`:
  - Sets the object to the raw.
  - When the t's target is "record":
    - Finds the entry in the spec's records whose name matches the t's name.
    - When the rec exists:
      - Walks through each f in the rec's fields:
        - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${f.name}`)`.
  - Otherwise:
    - When the t's target is "tagged":
      - Finds the entry in the spec's tagged unions whose name matches the t's name.
      - Sets the tag to the object's tag when the object's tag is a string, otherwise nothing (`undefined`).
      - Finds the entry in the union's variants whose name matches the tag.
      - When the variant exists:
        - Walks through each f in the variant's fields:
          - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${variant.name}.${f.name…`.

*Source: [swift.ts:284–331](../../../../../packages/vibestack/src/targets/swift.ts#L284-L331)*

### `validateNativeReplayTraces(spec, traces)`

*Takes `spec` (`NativeModuleSpec`) and `traces` (`ReplayRequest["traces"]`).*

- Sets the transition by name to `new Map(spec.transitions.map((t) => [t.name, t]))`.
- For let ti = 0; ti < traces.length; ti += 1:
  - Sets the trace to `traces[ti] ?? []`.
  - For let si = 0; si < trace.length; si += 1:
    - Sets the step to the entry for the si in trace.
    - If the step's state is present and `spec.stateType`, calls `validateNativeValueBounds(spec.stateType, step.state, spec, `trace[${ti}][${si}].state`)`.
    - Sets the ev to the step's event.
    - When the ev exists and the ev's type is a string:
      - Looks up the ev's type in the transition by name.
      - When the tr exists:
        - Walks through each p in the tr's parameters:
          - Calls `validateNativeValueBounds(p.type, ev[p.name], spec, `trace[${ti}][${si}].event.${p.name…`.

*Source: [swift.ts:333–353](../../../../../packages/vibestack/src/targets/swift.ts#L333-L353)*

### `prepareNativeReplayContext(opts)`

*Takes `opts` (`{ readonly req: ReplayRequest; readonly langLabel: string; …`); asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | { readonly spec: NativeModuleSpec; readonly bridgeFile: string; readonly traceContent: string; readonly workDir: string; readonly t…`.*

- Sets `{ req, langLabel, cacheTag, bridgeExt, …` to the opts.
- Calls `extractNativeModuleSpec(req.model.ir)`.
- Calls `path.join(req.ownerDir, "gen", `${spec.pascalName}Bridge.${bridgeExt}`)`.
- Returns `{ immediate: { ok: false, summary: `missing generated ${langLabel} bridge at ${bridgeFile…` if `!fs.existsSync(bridgeFile)`.
- Sets the trace content to nothing (`undefined`).
- Tries the following:
  - Calls `validateNativeReplayTraces(spec, req.traces)`.
  - Updates the trace content to ``${req.traces.map((trace, idx) => serializeExactJson({ modu…`.
  If `error (error)` occurs:
    - Returns `{ immediate: { ok: false, summary: `${langLabel} replay trace validation failed for ${req…`.
- Awaits `fingerprint(req.ownerDir)`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Awaits `entry(req.root, "action", `${cacheTag}:${relOwner}:${req.spec.name}`, { format: `${cach…`.
- Sets the ok summary to ``generated ${langLabel} agrees with Quint on ${req.traces.length} traces${req.wireR…`.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }` if `recall<boolean>(req.memory, kept)`.
- Calls `path.join(cacheDirectory(req.root), `${cacheTag}-${spec.pascalName}-${digest(req.ownerD…`.
- Calls `fs.mkdirSync(workDir, { recursive: true })`.
- Calls `path.join(workDir, "traces.jsonl")`.
- Calls `writeWhole(tracePath, traceContent)`.
- Returns `spec`, `bridgeFile`, `traceContent`, `workDir`, `tracePath`, `kept`, and `okSummary`.

*Source: [swift.ts:355–411](../../../../../packages/vibestack/src/targets/swift.ts#L355-L411)*

### `executeNativeReplayBinary(opts)`

*Takes `opts` (`{ readonly req: ReplayRequest; readonly exe: string; readon…`); asynchronously returns `Promise<StageOutcome>`.*

Awaits `runNativeExecOutcome({ exe: opts.exe, args: opts.args, cwd: opts.cwd, okSummary: opts.o…`, if `run.ok`, calls `store(opts.req.memory, opts.kept, true)`, and returns the run.

*Source: [swift.ts:413–438](../../../../../packages/vibestack/src/targets/swift.ts#L413-L438)*

### `runOwnerCustomTestCommand(req, label)`

*Takes `req` (`TestRequest`) and `label` (`string`); asynchronously returns `Promise<StageOutcome>`.*

- Sets the cmd to the request's owner test command.
- Sets the shell to "cmd" when the process' platform is "win32", otherwise "/bin/sh".
- Sets the shell arguments to `["/c", cmd]` when the process' platform is "win32", otherwise `["-c", cmd]`.
- Awaits `exec(shell, shellArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
- Sets the ok to whether the r's status is 0 and the r's stopped is missing.
- Calls ``${r.stdout}\n${r.stderr}`.trim()`.
- Returns `{ ok, summary: ok ? `${label} custom tests pass (${cmd})` : `${label} custom tests failed…`.

*Source: [swift.ts:440–456](../../../../../packages/vibestack/src/targets/swift.ts#L440-L456)*

### `fieldSignatureKey(fieldNames)`

*Takes `fieldNames` (`readonly string[]`); returns `string`.*

Delegates to `[...fieldNames].sort().join("\0")`.

*Source: [swift.ts:458–460](../../../../../packages/vibestack/src/targets/swift.ts#L458-L460)*

### `resolveNativeNumericKind(ir, t0)`

*Takes `ir` (`ModuleIR`) and `t0` (`Json`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the t0 is missing or the t0 is not an object.
- When the t0 is a const:
  - Finds the entry in the ir's typedefs whose name matches `t0.name || d.base === t0.name`.
  - Calls `(def?.base ?? String(t0.name)).split("::").pop()`.
  - Returns the label if the label exists and `NATIVE_INT_BOUNDS[label]`.
  - If the def exists, delegates to `resolveNativeNumericKind(ir, def.type)`.
- Calls `ir.types.numericKind(t0)`.
- Returns whether the nk exists and `NATIVE_INT_BOUNDS[nk] ? nk : undefined`.

*Source: [swift.ts:462–472](../../../../../packages/vibestack/src/targets/swift.ts#L462-L472)*

### `resolveNativeType(ir, t0, targetKinds)`

*Takes `ir` (`ModuleIR`), `t0` (`Json`), and `targetKinds` (`ReadonlyMap<string, "enum" | "tagged" | "record">`); returns `NativeType`.*

- Returns `{ kind: "int64" }` if the t0 is missing or the t0 is not an object.
- Calls `resolveNativeNumericKind(ir, t0)`.
- Returns `{ kind: "int64", numericKind: boundedKind }` if the bounded kind exists.
- Returns `{ kind: "int64" }` if `ir.types.numericKind(t0)`.
- Calls `ir.types.resolve(t0)`.
- Returns `{ kind: "bool" }` if the resolved is a bool.
- Returns `{ kind: "int64" }` if the resolved is an int.
- Returns `{ kind: "string" }` if the resolved is a str.
- Returns `{ kind: "list", elem: resolveNativeType(ir, resolved.elem, targetKinds) }` if the resolved is a list.
- Returns `{ kind: "set", elem: resolveNativeType(ir, ir.types.setElem(resolved), targetKinds) }` if the resolved is a set.
- Returns `{ kind: "map", key: resolveNativeType(ir, resolved.arg, targetKinds), value: resolveNativ…` if the resolved is a fun.
- When the t0 is a const:
  - Calls `ir.types.typedef(t0.name)`.
  - Calls `toNativePascal(def.base ?? def.name)`.
  - Looks up the name in the target kinds.
  - Returns `{ kind: "named", name, target }` if the target exists.
  - Delegates to `resolveNativeType(ir, def.type, targetKinds)`.
- Calls `ir.types.named(t0)`.
- When the named exists:
  - Calls `toNativePascal(named.base ?? named.name)`.
  - Looks up the name in the target kinds.
  - Returns `{ kind: "named", name, target }` if the target exists.
- Returns `{ kind: "string" }`.

*Source: [swift.ts:474–510](../../../../../packages/vibestack/src/targets/swift.ts#L474-L510)*

### `extractNativeModuleSpec(ir)`

*Takes `ir` (`ModuleIR`); returns `NativeModuleSpec`.*

- Calls `toNativePascal(ir.name)`.
- Sets the target kinds to whether `new Map<string, "enum" | "tagged" | "record">()`.
- Sets the enums to an empty list.
- Sets the tagged unions to an empty list.
- Sets the records to an empty list.
- Sets the variant to enum to whether `new Map` is below `string, { readonly enumName: string; readonly variant: string; readonly tag…`.
- Sets the records by field key to whether `new Map<string, NativeRecordDef>()`.
- Walks through each def in the ir's local typedefs:
  - Sets the base to `def.base ?? def.name`.
  - Calls `toNativePascal(base)`.
  - Calls `ir.types.resolve(def.type)`.
  - When the resolved is a sum:
    - Saves the name in the target kinds.
  - Otherwise:
    - If the resolved is a rec, saves the name in the target kinds.
- Sets the state type name to nothing (`undefined`).
- When `ir.roles.stateType`:
  - Sets the decl to `ir.types.typedef(ir.roles.stateType.name)` when the ir's roles state type kind is "const", otherwise `i…`.
  - When the decl exists:
    - Updates the state type name to `toNativePascal(decl.base ?? decl.name)`.
  - Otherwise:
    - When `ir.types.resolve(ir.roles.stateType).kind` is "rec":
      - Updates the state type name to ``${pascalName}State``.
      - Saves the state type name in the target kinds.
- Sets the step out type name to nothing (`undefined`).
- Sets the output element type to nothing (`undefined`).
- When `ir.roles.output`:
  - Calls `ir.types.named(ir.roles.output.type, "rec")`.
  - Updates the step out type name to `decl ? toNativePascal(decl.base ?? decl.name) : `${pascalNa…`.
  - Saves the step out type name in the target kinds.
  - Calls `ir.types.resolve(ir.roles.output.out)`.
  - If the out list is a list, updates the output element type to `resolveNativeType(ir, outList.elem, targetKinds)`.
- Sets the emitted names to whether `new Set<string>()`.
- Sets the register record to `(recName: string, resolvedRec: Json) => { emittedNames.add(recName); const fields: …`.
- Walks through each def in the ir's local typedefs:
  - Sets the base to `def.base ?? def.name`.
  - Calls `toNativePascal(base)`.
  - When `!(emittedNames.has(name))`:
    - Calls `ir.types.resolve(def.type)`.
    - When the resolved is a sum and `!ir.types.tagged(resolved)`:
      - Adds the name to the emitted names.
      - Calls `ir.types.fields(resolved).map((f) => f.fieldName)`.
      - Appends `name` and `variants` to the enums.
      - Walks through each v in the variants:
        - Saves the v in the variant to enum.
    - Otherwise:
      - When `ir.types.tagged(resolved)`:
        - Adds the name to the emitted names.
        - Calls `ir.types.fields(resolved).map((v) => { const carried = ir.types.payload(v); const field…`.
        - Appends `name` and `variants` to the tagged unions.
      - Otherwise:
        - If the resolved is a rec, calls `registerRecord(name, resolved)`.
- Walks through each extra in `[ { name: stateTypeName, raw: ir.roles.stateType }, { name:…`:
  - When `extra.name` and the emitted names does not contain its name and `extra.raw`:
    - Calls `ir.types.resolve(extra.raw)`.
    - If the resolved is a rec, calls `registerRecord(extra.name, resolved)`.
- Sets the fun by name to `new Map(ir.funs.map((f) => [String(f.name), f]))`.
- Sets the value by name to `new Map(ir.vals.map((v) => [String(v.name), v]))`.
- Sets the initial value to `valByName.get("initial") ?? funByName.get("initial")`.
- Sets the initial expr to `initialVal?.expr`.
- Sets the role def names to `new Set<string>(["initial", ...ir.roles.always, ...ir.roles.steps.map((s) => s.name…`.
- Calls `ir.roles.transitions.map((t) => { roleDefNames.add(t.name); if (t.guard) roleDefNames.a…`.
- Sets the invariants to an empty list.
- Walks through each rule in the ir's roles always:
  - Looks up the rule in the fun by name.
  - When `fn?.expr` or the function's expr kind is not "lambda" or `!Array.isArray(fn.expr.params)`:
    - Calls `ir.origin(rule)`.
    - Appends `{ name: rule, params: fn.expr.params.map((p: Json) => Strin…` to the invariants.
- Sets the step invariants to an empty list.
- Walks through each step rule in the ir's roles steps:
  - When `!(stepRule.via || stepRule.out)`:
    - Looks up its name in the fun by name.
    - When `fn?.expr` or the function's expr kind is not "lambda" or `!Array.isArray(fn.expr.params)` or the function's expr parameters length is below 2:
      - Calls `ir.origin(stepRule.name)`.
      - Appends `{ name: stepRule.name, params: fn.expr.params.map((p: Json)…` to the step invariants.
- Sets the helpers to an empty list.
- Walks through each function in the ir's funs:
  - Calls `String(fn.name)`.
  - When `!(roleDefNames.has(name) || ir.simulatorOnly.has(name))`:
    - When `!(fn.expr?.kind !== "lambda" || !Array.isArray(fn.expr.params))`:
      - Calls `ir.sig(fn)`.
      - Appends `{ name, params: sig.params.map((p) => ({ name: p.name, type…` to the helpers.
- Sets the state type to `resolveNativeType(ir, ir.roles.stateType, targetKinds)` when `ir.roles.stateType`, otherwise `undef…`.
- Sets the sender type to `resolveNativeType(ir, ir.roles.sender, targetKinds)` when `ir.roles.sender`, otherwise nothing (`undefined`).
- Returns `{ moduleName: ir.name, pascalName, source: ir.source, enums, taggedUnions, records, varia…`.

*Source: [swift.ts:512–704](../../../../../packages/vibestack/src/targets/swift.ts#L512-L704)*

### `collectRecordFieldsFromApp(args)`

*Takes `args` (`readonly Json[]`); returns `{ readonly name: string; readonly expr: Json; }[]`.*

- Sets the out to an empty list.
- For let i = 0; i + 1 < args.length; i += 2:
  - Sets the key node to the entry for the i in args.
  - Sets the value node to the next entry in the arguments.
  - If the key node's kind is "str" and the value node exists, appends `{ name: String(keyNode.value), expr: valNode }` to the out.
- Returns the out.

*Source: [swift.ts:706–716](../../../../../packages/vibestack/src/targets/swift.ts#L706-L716)*

### `translateNativeExpr(expr, spec, dialect, locals)`

*Takes `expr` (`Json`), `spec` (`NativeModuleSpec`), `dialect` (`NativeExprDialect`), and `locals` (`ReadonlyMap<string, string>`); returns `string`.*

- If the expr is missing or the expr is not an object, delegates to `dialect.intLit("0")`.
- Sets the rec to `(node: Json, env: ReadonlyMap<string, string> = locals) => translateNativeExpr(node…`.
- Branches on the expr's kind:
  When `"bool"`:
    - Delegates to `dialect.boolLit(Boolean(expr.value))`.
  When `"int"`:
    - Delegates to `dialect.intLit(String(expr.value))`.
  When `"str"`:
    - Delegates to `dialect.strLit(String(expr.value))`.
  When `"name"`:
    - Calls `String(expr.name)`.
    - If the locals already contains the name, looks up the name in the locals.
    - Calls `spec.variantToEnum.get(name)`.
    - Returns `ev.tagged ? dialect.taggedCtor(ev.enumName, ev.variant, []) : dialect.enumRef(ev.enumName…` if the ev exists.
    - Delegates to `dialect.ident(name)`.
  When `"let"`:
    - Sets the opdef to the expr's opdef.
    - If the opdef is missing, delegates to `rec(expr.expr)`.
    - Calls `String(opdef.name)`.
    - Calls `rec(opdef.expr)`.
    - Sets the next to `new Map(locals)`.
    - Saves the var name in the next.
    - Delegates to `dialect.letExpr(varName, valStr, rec(expr.expr, next))`.
  When `"app"`:
    - Calls `String(expr.opcode)`.
    - Sets the arguments to the expr's arguments when `Array.isArray(expr.args)`, otherwise an empty list.
    - When the op is "variant" and the arguments' length is at least 1 and `args[0]?.kind` is "str":
      - Calls `String(args[0].value)`.
      - Calls `spec.variantToEnum.get(vName)`.
      - When the ev exists:
        - If the ev's tagged is missing, delegates to `dialect.enumRef(ev.enumName, ev.variant)`.
        - Sets the payload node to `args[1]`.
        - Sets the fields to whether the payload node's kind is "app" and the payload node's opcode is `"Rec" ? collectRecordFieldsFr…`.
        - Delegates to `dialect.taggedCtor(ev.enumName, ev.variant, fields)`.
    - When the op is "Rec":
      - Calls `collectRecordFieldsFromApp(args)`.
      - Calls `spec.recordsByFieldKey.get(fieldSignatureKey(rawFields.map((f) => f.name)))`.
      - Sets the ordered to `recDef ? recDef.fields.map((f) => { const match = rawFields.find((rf) => rf.name ==…`.
      - Delegates to `dialect.recordCtor(recDef?.name ?? spec.stateTypeName ?? "State", ordered)`.
    - When the op is "with":
      - Sets the updates to an empty list.
      - Sets the cur to the expr.
      - While the cur's kind is "app" and the cur's opcode is "with" and `Array.isArr…`:
        - If `cur.args[1]?.kind` is "str", calls `updates.unshift({ name: String(cur.args[1].value), expr: rec(cur.args[2]) })`.
        - Updates the cur to `cur.args[0]`.
      - Delegates to `dialect.recordUpdate(rec(cur), updates)`.
    - If the op is "field" and the arguments' length is 2 and `args[1]?.kind` is "str", delegates to `dialect.fieldAccess(rec(args[0]), String(args[1].value))`.
    - If the op is "List", delegates to `dialect.listLit(args.map((a) => rec(a)))`.
    - If the op is "Set", delegates to `dialect.setLit(args.map((a) => rec(a)))`.
    - When the op is "Map":
      - Sets the entries to an empty list.
      - Walks through each a in the arguments:
        - If its kind is "app" and its opcode is "Tup" and `Array.isArray(a.args)` and its arguments length is 2, appends `[rec(a.args[0]), rec(a.args[1])]` to the entries.
      - Delegates to `dialect.mapLit(entries)`.
    - If the op is "append" and the arguments' length is 2, delegates to `dialect.listAppend(rec(args[0]), rec(args[1]))`.
    - If the op is "concat" and the arguments' length is 2, delegates to `dialect.listConcat(rec(args[0]), rec(args[1]))`.
    - If the op is "length" and the arguments' length is 1, delegates to `dialect.listLength(rec(args[0]))`.
    - If the op is "size" and the arguments' length is 1, delegates to `dialect.setSize(rec(args[0]))`.
    - If the op is "keys" and the arguments' length is 1, delegates to `dialect.mapKeys(rec(args[0]))`.
    - When the op is "contains" or the op is "in" and the arguments' length is 2:
      - Sets the is in to op === "in.
      - Sets the coll to `args[1]` when the is in exists, otherwise the first item in the arguments.
      - Sets the item to the first item in the arguments when the is in exists, otherwise `args[1]`.
      - If the coll's kind is "app" and the coll's opcode is "keys" and `Array.isArray(coll.args)` and the coll's arguments length is 1, delegates to `dialect.contains(rec(coll.args[0]), rec(item), true)`.
      - Delegates to `dialect.contains(rec(coll), rec(item), false)`.
    - If the op is "put" or the op is "set" and the arguments' length is 3, delegates to `dialect.mapPut(rec(args[0]), rec(args[1]), rec(args[2]))`.
    - If the op is "get" and the arguments' length is 2, delegates to `dialect.mapGet(rec(args[0]), rec(args[1]))`.
    - If the op is "union" and the arguments' length is 2, delegates to `dialect.setUnion(rec(args[0]), rec(args[1]))`.
    - If the op is "intersect" and the arguments' length is 2, delegates to `dialect.setIntersect(rec(args[0]), rec(args[1]))`.
    - If the op is "exclude" and the arguments' length is 2, delegates to `dialect.setExclude(rec(args[0]), rec(args[1]))`.
    - If the op is "not" and the arguments' length is 1, delegates to `dialect.notExpr(rec(args[0]))`.
    - Returns ``(-(${rec(args[0])}))`` if the op is "iuminus" and the arguments' length is 1.
    - If the op is "ite" and the arguments' length is 3, delegates to `dialect.iteExpr(rec(args[0]), rec(args[1]), rec(args[2]))`.
    - Returns ``(${args.map((a) => `(${rec(a)})`).join(" && ")})`` if the op is "and" and the arguments' length is at least 1.
    - Returns ``(${args.map((a) => `(${rec(a)})`).join(" || ")})`` if the op is "or" and the arguments' length is at least 1.
    - Returns whether ``(${dialect.notExpr(rec(args[0]))} || (${rec(args[1])}))`` if the op is "implies" and the arguments' length is 2.
    - Sets the bin ops to whether `{ eq: "==", neq: "!=", iff: "==", ilt: "<", ilte: "<=", igt: ">", igte: ">=", iadd:…`.
    - Returns ``((${rec(args[0])}) ${binOps[op]} (${rec(args[1])}))`` if `op in binOps` and the arguments' length is 2.
    - Delegates to `dialect.callHelper(op, args.map((a) => rec(a)))`.
  Default:
    - Delegates to `dialect.intLit("0")`.

*Source: [swift.ts:718–850](../../../../../packages/vibestack/src/targets/swift.ts#L718-L850)*

### `swiftIdent(name)`

*Takes `name` (`string`); returns `string`.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")`, sets the safe to ``_${clean}`` when `/^[0-9]/.test(clean)`, otherwise clean || "_item, and returns `SWIFT_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [swift.ts:861–865](../../../../../packages/vibestack/src/targets/swift.ts#L861-L865)*

### `swiftTypeStr(t)`

*Takes `t` (`NativeType`); returns `string`.*

- When the t's kind is `"bool"`, returns "Bool".
- When the t's kind is `"int64"`, returns "Int64".
- When the t's kind is `"string"`, returns "String".
- When the t's kind is `"list"`, returns ``[${swiftTypeStr(t.elem)}]``.
- When the t's kind is `"set"`, returns whether ``Set<${swiftTypeStr(t.elem)}>``.
- When the t's kind is `"map"`, returns ``[${swiftTypeStr(t.key)}: ${swiftTypeStr(t.value)}]``.
- When the t's kind is `"named"`, returns the t's name.

*Source: [swift.ts:867–877](../../../../../packages/vibestack/src/targets/swift.ts#L867-L877)*

### `swiftExprDialect()`

*Returns `NativeExprDialect`.*

- **`boolLit(v)`** — Returns v ? "true" : "false.
- **`intLit(v)`** — Returns ``Int64(${v})``.
- **`strLit(v)`** — Delegates to `JSON.stringify(v)`.
- **`enumRef(enumName, variant)`** — Returns ``${enumName}.${swiftIdent(toNativeCamel(variant))}``.
- **`taggedCtor(unionName, variant, fields)`** — Calls `swiftIdent(toNativeCamel(variant))`, then returns `fields.length ? `${unionName}.${c}(${fields.map((f) => `${swiftIdent(f.name)}: ${f.expr}`…`.
- **`recordCtor(recordName, fields)`** — Returns ``${recordName}(${fields.map((f) => `${swiftIdent(f.name)}: ${f.expr}`).join(", ")})``.
- **`recordUpdate(baseExpr, updates)`** — Returns ``({ var _r = ${baseExpr}; ${updates.map((u) => `_r.${swiftIdent(u.name)} = ${u.expr}`).jo…`.
- **`fieldAccess(baseExpr, fieldName)`** — Returns ``(${baseExpr}).${swiftIdent(fieldName)}``.
- **`listLit(elems)`** — Returns ``[${elems.join(", ")}]``.
- **`setLit(elems)`** — Returns ``Set([${elems.join(", ")}])``.
- **`mapLit(entries)`** — Returns entries.length ? `[${entries.map(([k, v]) => `${k}: ${v}`).join(", ")}]` : "[:].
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

- Sets the lines to `[ `public enum ${u.name}: Codable, Equatable, Hashable, Sendable {`, ]`.
- Walks through each v in the u's variants:
  - Calls `swiftIdent(toNativeCamel(v.name))`.
  - When `v.fields.length`:
    - Appends `` case ${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: $…` to the lines.
  - Otherwise:
    - Appends `` case ${c}`` to the lines.
- Appends "" to the lines.
- Walks through each v in the u's variants:
  - Calls `swiftIdent(toNativeCamel(v.name))`.
  - Appends `` case ${JSON.stringify(v.name)}:`` to the lines.
  - When `v.fields.length`:
    - Walks through each f in its fields:
      - Appends `` let ${swiftIdent(f.name)} = try container.decode(${swiftT…` to the lines.
    - Appends `` self = .${c}(${v.fields.map((f) => `${swiftIdent(f.name)}…` to the lines.
  - Otherwise:
    - Appends `` self = .${c}`` to the lines.
- Appends  default: throw DecodingError.dataCorrupted(.init(codingPa… to the lines.
- Walks through each v in the u's variants:
  - Calls `swiftIdent(toNativeCamel(v.name))`.
  - When `v.fields.length`:
    - Appends `` case let .${c}(${v.fields.map((f) => swiftIdent(f.name)).…` to the lines.
    - Appends `` try container.encode(${JSON.stringify(v.name)}, forKey: _…` to the lines.
    - Walks through each f in its fields:
      - Appends `` try container.encode(${swiftIdent(f.name)}, forKey: _Wire…` to the lines.
  - Otherwise:
    - Appends `` case .${c}:`` to the lines.
    - Appends `` try container.encode(${JSON.stringify(v.name)}, forKey: _…` to the lines.
- Appends " }" to the lines.
- Returns the lines.

*Source: [swift.ts:918–973](../../../../../packages/vibestack/src/targets/swift.ts#L918-L973)*

### `emitSwiftEventEnum(spec)`

*Takes `spec` (`NativeModuleSpec`); returns `string[]`.*

- Sets the name to ``${spec.pascalName}Event``.
- Sets the lines to `[`public enum ${name}: Codable, Equatable, Hashable, Sendable {`]`.
- When the spec's transitions length is missing:
  - Appends " case noop" to the lines.
  - Returns the lines.
- Walks through each t in the spec's transitions:
  - Calls `swiftIdent(t.camelName)`.
  - When `t.params.length`:
    - Appends `` case ${c}(${t.params.map((p) => `${swiftIdent(p.name)}: $…` to the lines.
  - Otherwise:
    - Appends `` case ${c}`` to the lines.
- Appends "" to the lines.
- Walks through each t in the spec's transitions:
  - Calls `swiftIdent(t.camelName)`.
  - Appends `` case ${JSON.stringify(t.name)}:`` to the lines.
  - When `t.params.length`:
    - Walks through each p in its parameters:
      - Appends `` let ${swiftIdent(p.name)} = try container.decode(${swiftT…` to the lines.
    - Appends `` self = .${c}(${t.params.map((p) => `${swiftIdent(p.name)}…` to the lines.
  - Otherwise:
    - Appends `` self = .${c}`` to the lines.
- Appends  default: throw DecodingError.dataCorrupted(.init(codingPa… to the lines.
- Walks through each t in the spec's transitions:
  - Calls `swiftIdent(t.camelName)`.
  - When `t.params.length`:
    - Appends `` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).…` to the lines.
    - Appends `` try container.encode(${JSON.stringify(t.name)}, forKey: _…` to the lines.
    - Walks through each p in its parameters:
      - Appends `` try container.encode(${swiftIdent(p.name)}, forKey: _Wire…` to the lines.
  - Otherwise:
    - Appends `` case .${c}:`` to the lines.
    - Appends `` try container.encode(${JSON.stringify(t.name)}, forKey: _…` to the lines.
- Appends " }" to the lines.
- Returns the lines.

*Source: [swift.ts:975–1033](../../../../../packages/vibestack/src/targets/swift.ts#L975-L1033)*

### `swiftCaseHeader(t)`

*Takes `t` (`NativeTransitionSpec`); returns `string`.*

Calls `swiftIdent(t.camelName)`, then returns `t.params.length ? ` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")})…`.

*Source: [swift.ts:1035–1040](../../../../../packages/vibestack/src/targets/swift.ts#L1035-L1040)*

### `swiftTransitionLocals(t, stateBinding)`

*Takes `t` (`NativeTransitionSpec`) and `stateBinding` (`string`); returns `Map<string, string>`.*

- Sets the locals to whether `new Map<string, string>([[stateBinding, "state"]])`.
- Walks through each p in the t's parameters:
  - Saves its name in the locals.
- If `t.hasSender`, saves the sender (`SENDER`) in the locals.
- Returns the locals.

*Source: [swift.ts:1042–1047](../../../../../packages/vibestack/src/targets/swift.ts#L1042-L1047)*

### `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`

*Takes `spec` (`NativeModuleSpec`), `specTy` (`string`), `errorTy` (`string`), and `bridgeTy` (`string`); returns `string`.*

Delegates to `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", `public en…`.

*Source: [swift.ts:1049–1080](../../../../../packages/vibestack/src/targets/swift.ts#L1049-L1080)*

### `swiftBoundsExpr(t, expr, spec)`

*Takes `t` (`NativeType`), `expr` (`string`), and `spec` (`NativeModuleSpec`); returns `string | undefined`.*

- When the t is an int64:
  - Calls `nativeIntBounds(t.numericKind)`.
  - Returns nothing (`undefined`) if the bounds is missing.
  - Sets the minimum lit to "Int64.min" when the first item in the bounds is the int64 minimum (`INT64_MIN`), otherwise ``Int64(${bounds[0]})``.
  - Sets the maximum lit to "Int64.max" when `bounds[1]` is the int64 maximum (`INT64_MAX`), otherwise ``Int64(${bounds[1]})``.
  - Returns whether ``((${expr}) >= ${minLit} && (${expr}) <= ${maxLit})``.
- When the t is a list or the t is a set:
  - Calls `swiftBoundsExpr(t.elem, "$0", spec)`.
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- When the t is a map:
  - Calls `swiftBoundsExpr(t.value, "$0.value", spec)`.
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- When the t is a named and the t's target is "record":
  - Finds the entry in the spec's records whose name matches the t's name.
  - Returns nothing (`undefined`) if the rec is missing.
  - Calls `rec.fields .map((f) => swiftBoundsExpr(f.type, `(${expr}).${swiftIdent(f.name)}`, spec)…`.
  - Returns whether `checks.length ? `(${checks.join(" && ")})` : undefined`.
- Returns nothing (`undefined`).

*Source: [swift.ts:1082–1107](../../../../../packages/vibestack/src/targets/swift.ts#L1082-L1107)*

### `emitSwiftModule(ir)`

*Takes `ir` (`ModuleIR`); returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`.*

- Calls `extractNativeModuleSpec(ir)`.
- Calls `swiftExprDialect()`.
- Calls `deriveNativeNames(spec, swiftTypeStr, "Int64")`.
- Sets the sender decl to ``, by: ${swiftTypeStr(spec.senderType)}`` when `spec.senderType`, otherwise "".
- Sets the sender call to ", by: by" when `spec.senderType`, otherwise "".
- Sets the noop return to whether `spec.hasOutput` and `spec.stepOutTypeName ? `${spec.stepOutTypeName}(state: state, out…`.
- Sets the lines to `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", "priva…`.
- Walks through each e in the spec's enums:
  - Appends ``public enum ${e.name}: String, Codable, Equatable, Hashabl…` to the lines.
  - Walks through each v in its variants:
    - Appends `` case ${swiftIdent(toNativeCamel(v))} = ${JSON.stringify(v…` to the lines.
  - Appends "}" to the lines.
- Walks through each u in the spec's tagged unions:
  - Appends `...emitSwiftTaggedUnion(u)` to the lines.
- Walks through each r in the spec's records:
  - Appends ``public struct ${r.name}: Codable, Equatable, Hashable, Sen…` to the lines.
  - Walks through each f in its fields:
    - Appends `` public var ${swiftIdent(f.name)}: ${swiftTypeStr(f.type)}`` to the lines.
  - Appends `` public init(${r.fields.map((f) => `${swiftIdent(f.name)}:…` to the lines.
- Appends `...emitSwiftEventEnum(spec)` to the lines.
- Appends ``public enum ${specTy} {`` to the lines.
- Walks through each h in the spec's helpers:
  - Sets the locals to `new Map(h.params.map((p) => [p.name, swiftIdent(p.name)]))`.
  - Calls `h.params.map((p) => `_ ${swiftIdent(p.name)}: ${swiftTypeStr(p.type)}`).join(", ")`.
  - Appends whether `` public static func ${swiftIdent(h.name)}(${paramsStr}) -` exceeds `…` to the lines.
- If `spec.initialExpr`, appends whether `` public static func initial() -` exceeds `${stateTy} {`` to the lines.
- Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)`.
- Appends whether `` public static func inv(_ state: ${stateTy}) -` exceeds `Bool {`` to the lines.
- Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)`.
- Appends `` public static func stepInv(_ prev: ${stateTy}, _ next: ${…` to the lines.
- Appends `` public static func enabled(_ state: ${stateTy}, _ event: …` to the lines.
- When the spec's transitions length is missing:
  - Appends " _ = (state, event)" to the lines.
- Otherwise:
  - Appends " switch event {" to the lines.
  - Walks through each t in the spec's transitions:
    - Appends `swiftCaseHeader(t)` to the lines.
    - Sets the expr to `t.guardExpr ? translateNativeExpr(t.guardExpr, spec, dialect, swiftTransitionLocals…`.
    - Appends `` return ${expr}`` to the lines.
  - Appends " }" to the lines.
- Appends " }" to the lines.
- Appends `` public static func step(_ state: ${stateTy}, _ event: ${e…` to the lines.
- When the spec's transitions length is missing:
  - Appends `` return ${noopReturn}`` to the lines.
- Otherwise:
  - Appends `` guard enabled(state, event${senderCall}) else { return ${…` to the lines.
  - Walks through each t in the spec's transitions:
    - Appends `swiftCaseHeader(t)` to the lines.
    - Sets the expr to `t.bodyExpr ? translateNativeExpr(t.bodyExpr, spec, dialect, swiftTransitionLocals(t…`.
    - Appends `` return ${expr}`` to the lines.
  - Appends " }" to the lines.
- Sets the state bounds check to `swiftBoundsExpr(spec.stateType, "decoded", spec)` when `spec.stateType`, otherwise nothing (`undefined`).
- Appends " }" to the lines.
- Sets the bridge path to ``${spec.pascalName}Bridge.swift``.
- Sets the test path to ``Tests/${spec.pascalName}Tests.swift``.
- Calls `lines.join("\n")`.
- Calls `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`.
- Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

*Source: [swift.ts:1109–1291](../../../../../packages/vibestack/src/targets/swift.ts#L1109-L1291)*

### `emitSwiftOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

- Sets the files to an empty list.
- For each `{ model }` in `selectEmittableNativeModels(ctx)`:
  - Appends `...emitSwiftModule(model.ir).files` to the files.
- Returns `{ files }`.

*Source: [swift.ts:1293–1299](../../../../../packages/vibestack/src/targets/swift.ts#L1293-L1299)*

### `isSwiftFile(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns name.endsWith(".swift") || name === "Package.swift" || name === "Package.resolved.

*Source: [swift.ts:1307–1308](../../../../../packages/vibestack/src/targets/swift.ts#L1307-L1308)*

### `collectSwiftFiles(dir)`

*Takes `dir` (`string`); returns `string[]`.*

Delegates to `collectOwnerFiles(dir, SWIFT_SKIP_DIRS, isSwiftFile)`.

*Source: [swift.ts:1310–1312](../../../../../packages/vibestack/src/targets/swift.ts#L1310-L1312)*

### `swiftFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

Delegates to `computeOwnerFastStamps( root, collectSwiftFiles(ownerDir), clock, ["swift", "swiftc"].m…`.

*Source: [swift.ts:1314–1321](../../../../../packages/vibestack/src/targets/swift.ts#L1314-L1321)*

### `swiftInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

Delegates to `computeOwnerFingerprint(ownerDir, collectSwiftFiles(ownerDir), "swift-v1", kind, mode)`.

*Source: [swift.ts:1323–1325](../../../../../packages/vibestack/src/targets/swift.ts#L1323-L1325)*

### `fingerprintSwift(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `probeToolVersion(findBinaryIn("swift"), ["--version"], cwd)` and `probeToolVersion(findBinaryIn("swiftc"), ["--version"], cwd)` concurrently.
- Sets the extra to an empty object.
- If the swiftc ver exists, updates `extra.swiftc = swiftcVer`.
- Walks through each m in `["Package.swift", "Package.resolved"]`:
  - Calls `path.join(ownerDir, m)`.
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns `{ id: "swift", version: swiftVer ?? swiftcVer ?? "unknown", extra }`.

*Source: [swift.ts:1327–1340](../../../../../packages/vibestack/src/targets/swift.ts#L1327-L1340)*

### `buildSwiftReplayRunner(spec)`

*Takes `spec` (`NativeModuleSpec`); returns `string`.*

- Sets the spec ty to ``${spec.pascalName}Spec``.
- Sets the sender extract to `spec.senderType ? [ ' guard let byRaw = evObj["by"], let byData = try? JSONSerializ…`.
- Sets the by call to ", by: by" when `spec.senderType`, otherwise "".
- Sets the next state to "nextRes.state" when `spec.hasOutput`, otherwise "nextRes".
- Delegates to `[ "import Foundation", "", "@main struct ReplayMain {", " static func main() {", ' guar…`.

*Source: [swift.ts:1342–1417](../../../../../packages/vibestack/src/targets/swift.ts#L1342-L1417)*

### `collectUserNativeFiles(ownerDir, allFiles, ext, isTest)`

*Takes `ownerDir` (`string`), `allFiles` (`readonly string[]`), `ext` (`string`), and `isTest` (`(relPosix: string) => boolean`); returns `string[]`.*

Delegates to `allFiles.filter((abs) => { if (!abs.endsWith(ext)) return false; const rel = path.relat…`.

*Source: [swift.ts:1419–1430](../../../../../packages/vibestack/src/targets/swift.ts#L1419-L1430)*

### `isSwiftTestPath(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns whether `/(?:^|\/)Tests\/.*\.swift$/.test(relPosixPath)` or `/Tests\.swift$/.test(relPosixPath)`.

*Source: [swift.ts:1432–1434](../../../../../packages/vibestack/src/targets/swift.ts#L1432-L1434)*

### `typecheckSwiftOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `path.join(req.ownerDir, "gen")`.
- Sets the bridge files to `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.swi…`.
- Calls `collectSwiftFiles(req.ownerDir)`.
- Calls `collectUserNativeFiles(req.ownerDir, allSwiftFiles, ".swift", isSwiftTestPath)`.
- Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))`.
- Returns nothing (`undefined`) if the has package is missing and the bridge files' length is missing and the user swift files' length is missing.
- Awaits `policyLintStageFailure(req.ownerDir, "swift")`.
- Returns the policy failure if the policy failure exists.
- Calls `findBinaryIn("swiftc")`.
- Calls `findBinaryIn("swift")`.
- If the swiftc exe is missing, delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)`.
- Calls `swiftInputFingerprint(req.ownerDir, "types", "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "swift-types-v2", …`.
- Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck (cached)", detail: "",…` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Sets the tasks to an empty list.
- When the has package exists and the swift exe exists:
  - Walks through each file in the bridge files:
    - Appends `runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck",…` to the tasks.
  - Appends `runNativeExecOutcome({ exe: swiftExe, args: ["build"], cwd:…` to the tasks.
- Otherwise:
  - Sets the check files to `[...bridgeFiles, ...userSwiftFiles]`.
  - If `checkFiles.length`, appends `runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck",…` to the tasks.
- Runs `tasks` concurrently.
- Finds the entry in the outcomes where its ok is missing.
- Returns the failed if the failed exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck", detail: "", cacheabl…`.

*Source: [swift.ts:1436–1504](../../../../../packages/vibestack/src/targets/swift.ts#L1436-L1504)*

### `replaySwiftOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Calls `findBinaryIn("swiftc")`.
- If the swiftc exe is missing, delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `prepareNativeReplayContext({ req, langLabel: "Swift", cacheTag: "swift-replay", bridgeE…`.
- Returns the prep's immediate if `"immediate" in prep`.
- Calls `path.join(prep.workDir, "ReplayMain.swift")`.
- Calls `path.join(prep.workDir, `replay_bin${EXE_SUFFIX}`)`.
- Calls `writeWhole(mainPath, buildSwiftReplayRunner(prep.spec))`.
- Awaits `runNativeExecOutcome({ exe: swiftcExe, args: [prep.bridgeFile, mainPath, "-o", binPath]…`.
- Returns the comp if the comp's ok is missing.
- Delegates to `executeNativeReplayBinary({ req, exe: binPath, args: [], cwd: prep.workDir, tracePath: …`.

*Source: [swift.ts:1506–1544](../../../../../packages/vibestack/src/targets/swift.ts#L1506-L1544)*

### `runNativeSelfTestBatch(testFiles, runOne, passSummary, kept, memory)`

*Takes `testFiles` (`readonly string[]`), `runOne` (`(testFile: string) => Promise<StageOutcome | undefined>`), `passSummary` (`string`), `kept` (`Awaited<ReturnType<typeof entry>> | undefined`), and `memory` (`TestRequest["memory"]`); asynchronously returns `Promise<StageOutcome>`.*

- Runs `testFiles.map(runOne)` concurrently.
- Finds the entry in the outcomes where the o exists and its ok is missing.
- Returns the failed if the failed exists.
- If the kept exists, calls `store(memory, kept, true)`.
- Returns `{ ok: true, summary: passSummary, detail: "", cacheable: true }`.

*Source: [swift.ts:1546–1558](../../../../../packages/vibestack/src/targets/swift.ts#L1546-L1558)*

### `testSwiftOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `req.owner.testCommand`, delegates to `runOwnerCustomTestCommand(req, "Swift")`.
- Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))`.
- Calls `path.join(req.ownerDir, "gen", "Tests")`.
- Sets the gen tests to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns nothing (`undefined`) if the has package is missing and the gen tests' length is missing.
- Calls `findBinaryIn("swift")`.
- Calls `findBinaryIn("swiftc")`.
- If the swift exe is missing and the swiftc exe is missing, delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)`.
- Calls `swiftInputFingerprint(req.ownerDir, "tests", req.mode)`.
- Sets the kept to whether the request's fresh is missing and `inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "swi…`.
- Returns `{ ok: true, summary: "Swift tests pass (cached)", detail: "", cacheable: true }` if the kept exists and `recall<boolean>(req.memory, kept)`.
- When the has package exists and the swift exe exists:
  - Awaits `runNativeExecOutcome({ exe: swiftExe, args: ["test"], cwd: req.ownerDir, okSummary: "Sw…`.
  - If `res.ok` and the kept exists, calls `store(req.memory, kept, true)`.
  - Returns the response.
- When the swiftc exe exists and `genTests.length`:
  - Calls `path.join(cacheDirectory(req.root), `swift-selftests-${digest(req.ownerDir).slice(0, 8)…`.
  - Calls `fs.mkdirSync(workDir, { recursive: true })`.
  - Delegates to `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
- Delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.

*Source: [swift.ts:1560–1631](../../../../../packages/vibestack/src/targets/swift.ts#L1560-L1631)*

### `swiftTarget`

*Returns `TargetBackend`.*

Sets the swift target to `{ id: "swift", label: "Swift", mode: "native-core", extensions: SWIFT_EXTENSIONS, m…`.

*Source: [swift.ts:1633–1649](../../../../../packages/vibestack/src/targets/swift.ts#L1633-L1649)*
