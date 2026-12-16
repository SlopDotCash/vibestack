# swift.ts

*Source: [packages/vibestack/src/targets/swift.ts](../../../../../packages/vibestack/src/targets/swift.ts) · TypeScript · rev `3a52175cc217`*

## Data Shapes & Contracts

### `NativeField` *(Data Shape)* · [swift.ts:63–66](../../../../../packages/vibestack/src/targets/swift.ts#L63-L66)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **type** | `NativeType` | required, read-only |

### `NativeEnumDef` *(Data Shape)* · [swift.ts:68–71](../../../../../packages/vibestack/src/targets/swift.ts#L68-L71)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **variants** | list of text | required, read-only |

### `NativeTaggedVariant` *(Data Shape)* · [swift.ts:73–76](../../../../../packages/vibestack/src/targets/swift.ts#L73-L76)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **fields** | list of `NativeField` | required, read-only |

### `NativeTaggedUnionDef` *(Data Shape)* · [swift.ts:78–81](../../../../../packages/vibestack/src/targets/swift.ts#L78-L81)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **variants** | list of `NativeTaggedVariant` | required, read-only |

### `NativeRecordDef` *(Data Shape)* · [swift.ts:83–86](../../../../../packages/vibestack/src/targets/swift.ts#L83-L86)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **fields** | list of `NativeField` | required, read-only |

### `NativeTransitionSpec` *(Data Shape)* · [swift.ts:88–100](../../../../../packages/vibestack/src/targets/swift.ts#L88-L100)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **pascalName** | text | required, read-only |
| **camelName** | text | required, read-only |
| **stateParam** | text | required, read-only |
| **params** | list of `NativeField` | required, read-only |
| **hasSender** | yes/no flag | required, read-only |
| **guardName** | text | optional, read-only |
| **guardExpr** | `Json` | optional, read-only |
| **guardParams** | list of text | required, read-only |
| **bodyExpr** | `Json` | optional, read-only |
| **originRule** | text | optional, read-only |

### `NativeRuleSpec` *(Data Shape)* · [swift.ts:102–107](../../../../../packages/vibestack/src/targets/swift.ts#L102-L107)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **params** | list of text | required, read-only |
| **expr** | `Json` | required, read-only |
| **citation** | text | required, read-only |

### `NativeHelperSpec` *(Data Shape)* · [swift.ts:109–114](../../../../../packages/vibestack/src/targets/swift.ts#L109-L114)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **params** | list of `NativeField` | required, read-only |
| **result** | `NativeType` | required, read-only |
| **expr** | `Json` | required, read-only |

### `NativeModuleSpec` *(Data Shape)* · [swift.ts:116–136](../../../../../packages/vibestack/src/targets/swift.ts#L116-L136)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **moduleName** | text | required, read-only |
| **pascalName** | text | required, read-only |
| **source** | text | required, read-only |
| **enums** | list of `NativeEnumDef` | required, read-only |
| **taggedUnions** | list of `NativeTaggedUnionDef` | required, read-only |
| **records** | list of `NativeRecordDef` | required, read-only |
| **variantToEnum** | `ReadonlyMap<string, { readonly enumName: string; readonly variant: stri…` | required, read-only |
| **recordsByFieldKey** | `ReadonlyMap<string, NativeRecordDef>` | required, read-only |
| **stateTypeName** | text | optional, read-only |
| **stateType** | `NativeType` | optional, read-only |
| **initialExpr** | `Json` | optional, read-only |
| **senderType** | `NativeType` | optional, read-only |
| **hasOutput** | yes/no flag | required, read-only |
| **stepOutTypeName** | text | optional, read-only |
| **outputElemType** | `NativeType` | optional, read-only |
| **transitions** | list of `NativeTransitionSpec` | required, read-only |
| **invariants** | list of `NativeRuleSpec` | required, read-only |
| **stepInvariants** | list of `NativeRuleSpec` | required, read-only |
| **helpers** | list of `NativeHelperSpec` | required, read-only |

### `NativeExprDialect` *(Data Shape)* · [swift.ts:138–166](../../../../../packages/vibestack/src/targets/swift.ts#L138-L166)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **boolLit** | function returning text | required, read-only |
| **intLit** | function returning text | required, read-only |
| **strLit** | function returning text | required, read-only |
| **ident** | function returning text | required, read-only |
| **enumRef** | function returning text | required, read-only |
| **taggedCtor** | `(unionName: string, variant: string, fields: readonly { readonly name: …` | required, read-only |
| **recordCtor** | `(recordName: string, fields: readonly { readonly name: string; readonly…` | required, read-only |
| **recordUpdate** | `(baseExpr: string, updates: readonly { readonly name: string; readonly …` | required, read-only |
| **fieldAccess** | function returning text | required, read-only |
| **listLit** | function returning text | required, read-only |
| **setLit** | function returning text | required, read-only |
| **mapLit** | function returning text | required, read-only |
| **letExpr** | function returning text | required, read-only |
| **iteExpr** | function returning text | required, read-only |
| **notExpr** | function returning text | required, read-only |
| **listAppend** | function returning text | required, read-only |
| **listConcat** | function returning text | required, read-only |
| **listLength** | function returning text | required, read-only |
| **setSize** | function returning text | required, read-only |
| **contains** | function returning text | required, read-only |
| **mapPut** | function returning text | required, read-only |
| **mapGet** | function returning text | required, read-only |
| **mapKeys** | function returning text | required, read-only |
| **setUnion** | function returning text | required, read-only |
| **setIntersect** | function returning text | required, read-only |
| **setExclude** | function returning text | required, read-only |
| **callHelper** | function returning text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`NativeType`** | type | `{ readonly kind: "bool" } \| { readonly kind: "int64"; readonly numericKind?: string } \| { readonly kind: "string" } \| { readonly kind: "list"; readonly elem:…` | [swift.ts:32–39](../../../../../packages/vibestack/src/targets/swift.ts#L32-L39) |

## Behavior

### `NATIVE_INT_BOUNDS`

| Key | Value |
| :--- | :--- |
| `U8` | [0n, 255n] |
| `I8` | [-128n, 127n] |
| `U16` | [0n, 65_535n] |
| `I16` | [-32_768n, 32_767n] |
| `U32` | [0n, 4_294_967_295n] |
| `I32` | [-2_147_483_648n, 2_147_483_647n] |
| `U64` | [0n, INT64_MAX] |
| `I64` | [INT64_MIN, INT64_MAX] |
| `U128` | [0n, INT64_MAX] |
| `I128` | [INT64_MIN, INT64_MAX] |
| `U256` | [0n, INT64_MAX] |
| `I256` | [INT64_MIN, INT64_MAX] |

*Source: [swift.ts:44–57](../../../../../packages/vibestack/src/targets/swift.ts#L44-L57)*

### `nativeIntBounds(numericKind?)`

*Takes optional `numericKind` (text); returns optional `[bigint, bigint]`.*

Returns `numericKind ? NATIVE_INT_BOUNDS[numericKind] : undefined`.

*Source: [swift.ts:59–61](../../../../../packages/vibestack/src/targets/swift.ts#L59-L61)*

### `toNativePascal(name)`

*Takes `name` (text); returns text.*

Filters `name.split(/[^A-Za-z0-9]+/)` to items `Boolean`, then returns the first item in the parts when the parts' length is 1 and `/^[A-Z]/.test(parts[0]!)`, otherwise returns parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") || "Model.

*Source: [swift.ts:168–172](../../../../../packages/vibestack/src/targets/swift.ts#L168-L172)*

### `toNativeCamel(name)`

*Takes `name` (text); returns text.*

- Sets the stripped to `name.slice(5)` when the name starts with "step_", otherwise the name.
- Filters `stripped.split(/[^A-Za-z0-9]+/)` to items `Boolean`.
- Returns "action" if the parts' length is missing.
- Sets the head to `parts[0]!.charAt(0).toLowerCase() + parts[0]!.slice(1)`.
- Joins `parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1))` with "".
- Returns `head + tail`.

*Source: [swift.ts:174–181](../../../../../packages/vibestack/src/targets/swift.ts#L174-L181)*

### `selectEmittableNativeModels(ctx)`

*Takes `ctx` (`EmitContext`); returns `{ name: string; spec: NonNullable<Spec | undefined>; model: NonNullable<Model | undefined>; }[]`.*

Sets the specs by name to `new Map(ctx.specs.map((s) => [s.name, s]))`, then filters `ctx.needed
    .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(name) }))` to items `(item): item is { name: string; spec: NonNullable<typeof it…`.

*Source: [swift.ts:183–189](../../../../../packages/vibestack/src/targets/swift.ts#L183-L189)*

### `nativeMissingToolOutcome(label, installHint)`

*Takes `label` (text) and `installHint` (text); returns `StageOutcome`.*

Calls `Boolean(process.env.CI)`, then returns an object containing `ok`, `summary`, and `label`.

*Source: [swift.ts:191–201](../../../../../packages/vibestack/src/targets/swift.ts#L191-L201)*

### `deriveNativeNames(spec, typeStr, fallbackScalar)`

*Takes `spec` (`NativeModuleSpec`), `typeStr` (function returning text), and `fallbackScalar` (text); returns `{ stateTy: string; eventTy: string; errorTy: string; specTy: string; bridgeTy: string; stepRetTy: string; }`.*

Sets the state ty to the spec's state type name (falling back to `(spec.stateType ? typeStr(spec.stateType) : fallbackScalar)`), then returns an object containing `stateTy` and `errorTy`.

*Source: [swift.ts:203–213](../../../../../packages/vibestack/src/targets/swift.ts#L203-L213)*

### `formatRuleChecks(rules, paramBindings, spec, dialect)`

*Takes `rules` (list of `NativeRuleSpec`), `paramBindings` (list of text), `spec` (`NativeModuleSpec`), and `dialect` (`NativeExprDialect`); returns list of text.*

Transforms each item of the rules.

*Source: [swift.ts:215–225](../../../../../packages/vibestack/src/targets/swift.ts#L215-L225)*

### `runNativeExecOutcome(opts)`

*Takes `opts` (`{ readonly exe: string; readonly args: string[]; readonly c…`); asynchronously returns `StageOutcome`.*

Awaits `exec(opts.exe, opts.args, opts.cwd, opts.env ?? process.env, undefined, opts.signal)`, sets the ok to whether the r's status is 0 and the r's stopped is missing, trims whitespace from ``${r.stdout}\n${r.stderr}``, and returns an object containing `ok` and `detail`.

*Source: [swift.ts:227–245](../../../../../packages/vibestack/src/targets/swift.ts#L227-L245)*

### `serializeExactJson(value, where?)`

*Takes `value` and optional `where` (text); returns text.*

```mermaid
flowchart TD
    s1(["serializeExactJson"])
    s2{"the value is a bigint?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the value is a number?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the value is not set or the value is a bool…?"}
    s4 --> s6
    s7["Serializes value to JSON"]
    s6 -- "Yes" --> s7
    s8{"the value is an array?"}
    s6 --> s8
    s9["Return [${value.map((item, idx) = serialize…"]
    s8 -- "Yes" --> s9
    s10{"the value is an object?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12(["Return null"])
    s10 --> s12
```

- When the value is a bigint:
  - Throws an error if the value is below the int64 minimum (`INT64_MIN`) or the value exceeds the int64 maximum (`INT64_MAX`).
  - Delegates to `value.toString()`.
- When the value is a number:
  - Throws an error (`${where}: non-finite number ${value}`) if the value is not finite.
  - Delegates to `String(value)`.
- If the value is not set or the value is a boolean or the value is a string, serializes `value` to JSON.
- Returns ``[${value.map((item, idx) => serializeExactJson(item, `${where}[${idx}]`)).join(",")}]`` if the value is an array.
- When the value is an object:
  - Sets the parts to an empty list.
  - Walks through each entry (`k` and `v`) in `Object.entries(value as Record<string, unknown>)`:
    - If `v` is present, appends ``${JSON.stringify(k)}:${serializeExactJson(v, `${where}.${k…` to the parts.
  - Returns ``{${parts.join(",")}}``.
- Returns "null".

*Source: [swift.ts:247–273](../../../../../packages/vibestack/src/targets/swift.ts#L247-L273)*

### `parseExactNativeInt(raw, where)`

*Takes `raw` and `where` (text); returns `bigint`.*

Returns the raw if the raw is a bigint, sets the text to `(Number.isInteger(raw) ? String(raw) : "")` when the raw is a number, otherwise `(typeof raw …`, if `/^-?\d+$/.test(text)`, delegates to `BigInt(text)`, and throws an error (`${where}: expected integer, got ${JSON.stringify(raw)}`).

*Source: [swift.ts:275–282](../../../../../packages/vibestack/src/targets/swift.ts#L275-L282)*

### `validateNativeValueBounds(t, raw, spec, where)`

*Takes `t` (`NativeType`), `raw`, `spec` (`NativeModuleSpec`), and `where` (text).*

```mermaid
flowchart TD
    s1(["validateNativeValueBounds"])
    s2{"the raw is missing or the raw is not set?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4{"t is an int64?"}
    s2 --> s4
    s5["parseExactNativeInt(raw, where)"]
    s4 -- "Yes" --> s5
    s6{"t is a list or t is a set and the raw is an…?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"t is a map and the raw is an object and the…?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10{"t is a named and the raw is an object and t…?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
```

- Returns if the raw is missing or the raw is not set.
- When `t` is an int64:
  - Calls `parseExactNativeInt(raw, where)`.
  - Sets the bounds to `nativeIntBounds(t.numericKind)` (falling back to `[INT64_MIN, INT64_MAX]`).
  - Throws an error if the bi is below the first item in the bounds or the bi exceeds `bounds[1]`.
  - Returns.
- When `t` is a list or `t` is a set and the raw is an array:
  - For let i = 0; i < raw.length; i += 1:
    - Calls `validateNativeValueBounds(t.elem, raw[i], spec, `${where}[${i}]`)`.
  - Returns.
- When `t` is a map and the raw is an object and the raw is not an array:
  - Walks through each entry (`k` and `v`) in `Object.entries(raw as Record<string, unknown>)`:
    - Calls `validateNativeValueBounds(t.value, v, spec, `${where}[${k}]`)`.
  - Returns.
- When `t` is a named and the raw is an object and the raw is not an array:
  - Sets the object to the raw.
  - When the t's target is "record":
    - Finds the entry in the spec's records whose name matches the t's name.
    - When the rec exists:
      - Walks through each `f` in the rec's fields:
        - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${f.name}`)`.
  - Otherwise:
    - When the t's target is "tagged":
      - Finds the entry in the spec's tagged unions whose name matches the t's name.
      - Sets the tag to the object's tag when the object's tag is a string, otherwise nothing (`undefined`).
      - Finds the entry in the union's variants whose name matches the tag.
      - When the variant exists:
        - Walks through each `f` in the variant's fields:
          - Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${variant.name}.${f.name…`.

*Source: [swift.ts:284–331](../../../../../packages/vibestack/src/targets/swift.ts#L284-L331)*

### `validateNativeReplayTraces(spec, traces)`

*Takes `spec` (`NativeModuleSpec`) and `traces` (`ReplayRequest["traces"]`).*

- Sets the transition by name to `new Map(spec.transitions.map((t) => [t.name, t]))`.
- For let ti = 0; ti < traces.length; ti += 1:
  - Sets the trace to the entry for the ti in traces (falling back to an empty list).
  - For let si = 0; si < trace.length; si += 1:
    - Sets the step to the entry for the si in trace.
    - If the step's state is present and `spec.stateType`, calls `validateNativeValueBounds(spec.stateType, step.state, spec, `trace[${ti}][${si}].state`)`.
    - Sets the ev to the step's event.
    - When the ev exists and the ev's type is a string:
      - Looks up the ev's type in the transition by name.
      - When the tr exists:
        - Walks through each `p` in the tr's parameters:
          - Calls `validateNativeValueBounds(p.type, ev[p.name], spec, `trace[${ti}][${si}].event.${p.name…`.

*Source: [swift.ts:333–353](../../../../../packages/vibestack/src/targets/swift.ts#L333-L353)*

### `prepareNativeReplayContext(opts)`

*Takes `opts` (`{ readonly req: ReplayRequest; readonly langLabel: string; …`); asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | { readonly spec: NativeModuleSpec; readonly bridgeFile: string; readonly traceContent: string; readonly workDir: string; readonly t…`.*

```mermaid
flowchart TD
    s1(["prepareNativeReplayContext"])
    s2["Set { req, langLabel, cacheTag, bridgeExt, …"]
    s1 --> s2
    s3["extractNativeModuleSpec(req.model.ir)"]
    s2 --> s3
    s4["Builds path from req.ownerDir / gen / ${spec.…"]
    s3 --> s4
    s5{"!fs.existsSync(bridgeFile)?"}
    s4 --> s5
    s6["Return { immediate: { ok: false, summary: m…"]
    s5 -- "Yes" --> s6
    s7["Set trace content"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["fingerprint(req.ownerDir)"]
    s8 --> s9
    s10["path.relative(req.root, req.ownerDir).replace…"]
    s9 --> s10
    s11["entry(req.root, action, ${cacheTag}:${relOwne…"]
    s10 --> s11
    s12["Set ok summary"]
    s11 --> s12
    s13{"recallboolean(req.memory, kept)?"}
    s12 --> s13
    s14["Return { immediate: { ok: true, summary: ${…"]
    s13 -- "Yes" --> s14
    s15["Builds path from cacheDirectory(req.root) / $…"]
    s13 --> s15
    s16["Creates directory workDir"]
    s15 --> s16
    s17["Builds path from workDir / traces.jsonl"]
    s16 --> s17
    s18["writeWhole(tracePath, traceContent)"]
    s17 --> s18
    s19(["Return { spec, bridgeFile, traceContent, w…"])
    s18 --> s19
```

- Sets `{ req, langLabel, cacheTag, bridgeExt, …` to the opts.
- Calls `extractNativeModuleSpec(req.model.ir)`.
- Builds a temporary path alongside the destination.
- Returns an object containing `immediate`, `ok`, `summary`, and `langLabel` if `!fs.existsSync(bridgeFile)`.
- Sets the trace content to nothing (`undefined`).
- Tries the following:
  - Calls `validateNativeReplayTraces(spec, req.traces)`.
  - Updates the trace content to ``${req.traces.map((trace, idx) => serializeExactJson({ modu…`.
  If `error (error)` occurs:
    - Returns an object containing `immediate`, `ok`, `summary`, and `langLabel`.
- Awaits `fingerprint(req.ownerDir)`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Awaits `entry(req.root, "action", `${cacheTag}:${relOwner}:${req.spec.name}`, { format: `${cach…`.
- Sets the ok summary to ``generated ${langLabel} agrees with Quint on ${req.traces.length} traces${req.wireR…`.
- Returns an object containing `immediate`, `ok`, `summary`, `okSummary`, and `cacheable` if `recall<boolean>(req.memory, kept)`.
- Builds a temporary path alongside the destination.
- Creates directory `workDir`.
- Builds a temporary path alongside the destination.
- Calls `writeWhole(tracePath, traceContent)`.
- Returns `spec`, `bridgeFile`, `traceContent`, `workDir`, `tracePath`, `kept`, and `okSummary`.

*Source: [swift.ts:355–411](../../../../../packages/vibestack/src/targets/swift.ts#L355-L411)*

### `executeNativeReplayBinary(opts)`

*Takes `opts` (`{ readonly req: ReplayRequest; readonly exe: string; readon…`); asynchronously returns `StageOutcome`.*

Awaits `runNativeExecOutcome({ exe: opts.exe, args: opts.args, cwd: opts.cwd, okSummary: opts.o…`, if `run.ok`, calls `store(opts.req.memory, opts.kept, true)`, and returns the run.

*Source: [swift.ts:413–438](../../../../../packages/vibestack/src/targets/swift.ts#L413-L438)*

### `runOwnerCustomTestCommand(req, label)`

*Takes `req` (`TestRequest`) and `label` (text); asynchronously returns `StageOutcome`.*

- Sets the cmd to the request's owner test command.
- Sets the shell to "cmd" when the process' platform is "win32", otherwise "/bin/sh".
- Sets the shell arguments to `["/c", cmd]` when the process' platform is "win32", otherwise `["-c", cmd]`.
- Awaits `exec(shell, shellArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
- Sets the ok to whether the r's status is 0 and the r's stopped is missing.
- Trims whitespace from ``${r.stdout}\n${r.stderr}``.
- Returns an object containing `ok`, `label`, `cmd`, and `label`.

*Source: [swift.ts:440–456](../../../../../packages/vibestack/src/targets/swift.ts#L440-L456)*

### `fieldSignatureKey(fieldNames)`

*Takes `fieldNames` (list of text); returns text.*

Joins `[...fieldNames].sort()` with "\0".

*Source: [swift.ts:458–460](../../../../../packages/vibestack/src/targets/swift.ts#L458-L460)*

### `resolveNativeNumericKind(ir, t0)`

*Takes `ir` (`ModuleIR`) and `t0` (`Json`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveNativeNumericKind"])
    s2{"the t0 is missing or the t0 is not an object?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the t0 is a const?"}
    s2 --> s4
    s5["Finds the matching item in ir.typedefs ((d)…"]
    s4 -- "Yes" --> s5
    s6["ir.types.numericKind(t0)"]
    s4 --> s6
    s7(["Return nk && NATIVE_INT_BOUNDS[nk] ? nk : …"])
    s6 --> s7
```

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

*Takes `ir` (`ModuleIR`), `t0` (`Json`), and `targetKinds` (`ReadonlyMap<string, "enum"` or `"tagged"` or `"record">`); returns `NativeType`.*

```mermaid
flowchart TD
    s1(["resolveNativeType"])
    s2{"the t0 is missing or the t0 is not an object?"}
    s1 --> s2
    s3["Return { kind: int64 }"]
    s2 -- "Yes" --> s3
    s4["resolveNativeNumericKind(ir, t0)"]
    s2 --> s4
    s5{"the bounded kind exists?"}
    s4 --> s5
    s6["Return { kind: int64, numericKind: boundedK…"]
    s5 -- "Yes" --> s6
    s7{"ir.types.numericKind(t0)?"}
    s5 --> s7
    s8["Return { kind: int64 }"]
    s7 -- "Yes" --> s8
    s9["ir.types.resolve(t0)"]
    s7 --> s9
    s10{"the resolved is a bool?"}
    s9 --> s10
    s11["Return { kind: bool }"]
    s10 -- "Yes" --> s11
    s12{"the resolved is an int?"}
    s10 --> s12
    s13["Return { kind: int64 }"]
    s12 -- "Yes" --> s13
    s14{"the resolved is a str?"}
    s12 --> s14
    s15["Return { kind: string }"]
    s14 -- "Yes" --> s15
    s16{"the resolved is a list?"}
    s14 --> s16
    s17["Return { kind: list, elem: resolveNativeTyp…"]
    s16 -- "Yes" --> s17
    s18{"the resolved is a set?"}
    s16 --> s18
    s19["Return { kind: set, elem: resolveNativeType…"]
    s18 -- "Yes" --> s19
    s20{"the resolved is a fun?"}
    s18 --> s20
    s21["Return { kind: map, key: resolveNativeType(…"]
    s20 -- "Yes" --> s21
    s22{"the t0 is a const?"}
    s20 --> s22
    s23["ir.types.typedef(t0.name)"]
    s22 -- "Yes" --> s23
    s24["ir.types.named(t0)"]
    s22 --> s24
    s25{"the named exists?"}
    s24 --> s25
    s26["toNativePascal(named.base ?? named.name)"]
    s25 -- "Yes" --> s26
```

- Returns a `"int64"` record if the t0 is missing or the t0 is not an object.
- Calls `resolveNativeNumericKind(ir, t0)`.
- Returns a `"int64"` record with `numericKind` if the bounded kind exists.
- Returns a `"int64"` record if `ir.types.numericKind(t0)`.
- Calls `ir.types.resolve(t0)`.
- Returns a `"bool"` record if the resolved is a bool.
- Returns a `"int64"` record if the resolved is an int.
- Returns a `"string"` record if the resolved is a str.
- Returns a `"list"` record with `elem` if the resolved is a list.
- Returns a `"set"` record with `elem` if the resolved is a set.
- Returns a `"map"` record with `key` and `value` if the resolved is a fun.
- When the t0 is a const:
  - Calls `ir.types.typedef(t0.name)`.
  - Calls `toNativePascal(def.base ?? def.name)`.
  - Looks up the name in the target kinds.
  - Returns a `"named"` record with `name` if the target exists.
  - Delegates to `resolveNativeType(ir, def.type, targetKinds)`.
- Calls `ir.types.named(t0)`.
- When the named exists:
  - Calls `toNativePascal(named.base ?? named.name)`.
  - Looks up the name in the target kinds.
  - Returns a `"named"` record with `name` if the target exists.
- Returns a `"string"` record.

*Source: [swift.ts:474–510](../../../../../packages/vibestack/src/targets/swift.ts#L474-L510)*

### `extractNativeModuleSpec(ir)`

*Takes `ir` (`ModuleIR`); returns `NativeModuleSpec`.*

- Calls `toNativePascal(ir.name)`.
- Sets the target kinds to `new Map<string, "enum" | "tagged" | "record">()`.
- Sets the enums to an empty list.
- Sets the tagged unions to an empty list.
- Sets the records to an empty list.
- Sets the variant to enum to `new Map<string, { readonly enumName: string; readonly variant: string; readonly tag…`.
- Sets the records by field key to `new Map<string, NativeRecordDef>()`.
- Walks through each def in the ir's local typedefs:
  - Sets the base to its base (falling back to its name).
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
- Sets the emitted names to `new Set<string>()`.
- Helper **`registerRecord(recName, resolvedRec)`:**
  - Adds the rec name to the emitted names.
  - Transforms each item of `ir.types.fields(resolvedRec)`.
  - Sets the rec def to `{ name: recName, fields }`.
  - Appends the rec def to the records.
  - Saves `fieldSignatureKey(fields.map((f) => f.name))` in the records by field key.
- Walks through each def in the ir's local typedefs:
  - Sets the base to its base (falling back to its name).
  - Calls `toNativePascal(base)`.
  - When `!(emittedNames.has(name))`:
    - Calls `ir.types.resolve(def.type)`.
    - When the resolved is a sum and `!ir.types.tagged(resolved)`:
      - Adds the name to the emitted names.
      - Extracts each item's field name from `ir.types.fields(resolved)`.
      - Appends `name` and `variants` to the enums.
      - Walks through each `v` in the variants:
        - Saves `v` in the variant to enum.
    - Otherwise:
      - When `ir.types.tagged(resolved)`:
        - Adds the name to the emitted names.
        - Transforms each item of `ir.types.fields(resolved)`.
        - Appends `name` and `variants` to the tagged unions.
      - Otherwise:
        - If the resolved is a rec, calls `registerRecord(name, resolved)`.
- Walks through each extra in `[ { name: stateTypeName, raw: ir.roles.stateType }, { name:…`:
  - When `extra.name` and the emitted names does not contain its name and `extra.raw`:
    - Calls `ir.types.resolve(extra.raw)`.
    - If the resolved is a rec, calls `registerRecord(extra.name, resolved)`.
- Sets the fun by name to `new Map(ir.funs.map((f) => [String(f.name), f]))`.
- Sets the value by name to `new Map(ir.vals.map((v) => [String(v.name), v]))`.
- Sets the initial value to `valByName.get("initial")` (falling back to `funByName.get("initial")`).
- Sets the initial expr to `initialVal?.expr`.
- Sets the role def names to `new Set<string>(["initial", ...ir.roles.always, ...ir.roles.steps.map((s) => s.name…`.
- Transforms each item of the ir's roles transitions.
- Sets the invariants to an empty list.
- Walks through each rule in the ir's roles always:
  - Looks up the rule in the fun by name.
  - When `fn?.expr` or the function's expr kind is not "lambda" or the function's expr parameters is not an array:
    - Calls `ir.origin(rule)`.
    - Appends an object containing `name` and `params` to the invariants.
- Sets the step invariants to an empty list.
- Walks through each step rule in the ir's roles steps:
  - When `!(stepRule.via || stepRule.out)`:
    - Looks up its name in the fun by name.
    - When `fn?.expr` or the function's expr kind is not "lambda" or the function's expr parameters is not an array or the function's expr parameters length is below 2:
      - Calls `ir.origin(stepRule.name)`.
      - Appends an object containing `name` and `params` to the step invariants.
- Sets the helpers to an empty list.
- Walks through each function in the ir's funs:
  - Calls `String(fn.name)`.
  - When `!(roleDefNames.has(name) || ir.simulatorOnly.has(name))`:
    - When `!(fn.expr?.kind !== "lambda" || !Array.isArray(fn.expr.params))`:
      - Calls `ir.sig(fn)`.
      - Appends an object containing `name` and `name` to the helpers.
- Sets the state type to `resolveNativeType(ir, ir.roles.stateType, targetKinds)` when `ir.roles.stateType`, otherwise `undef…`.
- Sets the sender type to `resolveNativeType(ir, ir.roles.sender, targetKinds)` when `ir.roles.sender`, otherwise nothing (`undefined`).
- Returns an object containing `moduleName`, `pascalName`, `enums`, and `records`.

*Source: [swift.ts:512–704](../../../../../packages/vibestack/src/targets/swift.ts#L512-L704)*

### `collectRecordFieldsFromApp(args)`

*Takes `args` (list of `Json`); returns list of `{ readonly name: string; readonly expr: Json; }`.*

- Sets the out to an empty list.
- For let i = 0; i + 1 < args.length; i += 2:
  - Sets the key node to the entry for `i` in args.
  - Sets the value node to the next entry in the arguments.
  - If the key node's kind is "str" and the value node exists, appends `{ name: String(keyNode.value), expr: valNode }` to the out.
- Returns the out.

*Source: [swift.ts:706–716](../../../../../packages/vibestack/src/targets/swift.ts#L706-L716)*

### `translateNativeExpr(expr, spec, dialect, locals)`

*Takes `expr` (`Json`), `spec` (`NativeModuleSpec`), `dialect` (`NativeExprDialect`), and `locals` (`ReadonlyMap<string, string>`); returns text.*

- If the expr is missing or the expr is not an object, delegates to `dialect.intLit("0")`.
- Helper **`rec(node, env)`** — Delegates to `translateNativeExpr(node, spec, dialect, env)`.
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
    - Sets the arguments to the expr's arguments when the expr's arguments is an array, otherwise an empty list.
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
      - Walks through each `a` in the arguments:
        - If its kind is "app" and its opcode is "Tup" and its arguments is an array and its arguments length is 2, appends `[rec(a.args[0]), rec(a.args[1])]` to the entries.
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
      - If the coll's kind is "app" and the coll's opcode is "keys" and the coll's arguments is an array and the coll's arguments length is 1, delegates to `dialect.contains(rec(coll.args[0]), rec(item), true)`.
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
    - Sets the bin ops to an object containing `eq`, `neq`, `iff`, `ilt`, and `ilte`.
    - Returns ``((${rec(args[0])}) ${binOps[op]} (${rec(args[1])}))`` if `op in binOps` and the arguments' length is 2.
    - Delegates to `dialect.callHelper(op, args.map((a) => rec(a)))`.
  Default:
    - Delegates to `dialect.intLit("0")`.

*Source: [swift.ts:718–850](../../../../../packages/vibestack/src/targets/swift.ts#L718-L850)*

### `swiftIdent(name)`

*Takes `name` (text); returns text.*

Calls `name.replace(/[^A-Za-z0-9_]/g, "_")`, sets the safe to ``_${clean}`` when `/^[0-9]/.test(clean)`, otherwise clean || "_item, and returns `SWIFT_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

*Source: [swift.ts:861–865](../../../../../packages/vibestack/src/targets/swift.ts#L861-L865)*

### `swiftTypeStr(t)`

*Takes `t` (`NativeType`); returns text.*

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
- **`strLit(v)`** — Serializes `v` to JSON.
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

*Takes `u` (`NativeTaggedUnionDef`); returns list of text.*

```mermaid
flowchart TD
    s1(["emitSwiftTaggedUnion"])
    s2["Set lines"]
    s1 --> s2
    s3["For each v in u.variants"]
    s2 --> s3
    s4["Appends to lines"]
    s3 --> s4
    s5["For each v in u.variants"]
    s4 --> s5
    s6["Appends ' default: throw DecodingError.dataCo…"]
    s5 --> s6
    s7["For each v in u.variants"]
    s6 --> s7
    s8["Appends } to lines"]
    s7 --> s8
    s9(["Return lines"])
    s8 --> s9
```

- Sets the lines to `[ `public enum ${u.name}: Codable, Equatable, Hashable, Sendable {`, ]`.
- Walks through each `v` in the u's variants:
  - Calls `swiftIdent(toNativeCamel(v.name))`.
  - When `v.fields.length`:
    - Appends `` case ${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: $…` to the lines.
  - Otherwise:
    - Appends `` case ${c}`` to the lines.
- Appends "" to the lines.
- Walks through each `v` in the u's variants:
  - Calls `swiftIdent(toNativeCamel(v.name))`.
  - Appends `` case ${JSON.stringify(v.name)}:`` to the lines.
  - When `v.fields.length`:
    - Walks through each `f` in its fields:
      - Appends `` let ${swiftIdent(f.name)} = try container.decode(${swiftT…` to the lines.
    - Appends `` self = .${c}(${v.fields.map((f) => `${swiftIdent(f.name)}…` to the lines.
  - Otherwise:
    - Appends `` self = .${c}`` to the lines.
- Appends  default: throw DecodingError.dataCorrupted(.init(codingPa… to the lines.
- Walks through each `v` in the u's variants:
  - Calls `swiftIdent(toNativeCamel(v.name))`.
  - When `v.fields.length`:
    - Appends `` case let .${c}(${v.fields.map((f) => swiftIdent(f.name)).…` to the lines.
    - Appends `` try container.encode(${JSON.stringify(v.name)}, forKey: _…` to the lines.
    - Walks through each `f` in its fields:
      - Appends `` try container.encode(${swiftIdent(f.name)}, forKey: _Wire…` to the lines.
  - Otherwise:
    - Appends `` case .${c}:`` to the lines.
    - Appends `` try container.encode(${JSON.stringify(v.name)}, forKey: _…` to the lines.
- Appends " }" to the lines.
- Returns the lines.

*Source: [swift.ts:918–973](../../../../../packages/vibestack/src/targets/swift.ts#L918-L973)*

### `emitSwiftEventEnum(spec)`

*Takes `spec` (`NativeModuleSpec`); returns list of text.*

```mermaid
flowchart TD
    s1(["emitSwiftEventEnum"])
    s2["Set name"]
    s1 --> s2
    s3["Set lines"]
    s2 --> s3
    s4{"the spec's transitions length is missing?"}
    s3 --> s4
    s5["Appends case noop to lines"]
    s4 -- "Yes" --> s5
    s6["For each t in spec.transitions"]
    s4 --> s6
    s7["Appends to lines"]
    s6 --> s7
    s8["For each t in spec.transitions"]
    s7 --> s8
    s9["Appends ' default: throw DecodingError.dataCo…"]
    s8 --> s9
    s10["For each t in spec.transitions"]
    s9 --> s10
    s11["Appends } to lines"]
    s10 --> s11
    s12(["Return lines"])
    s11 --> s12
```

- Sets the name to ``${spec.pascalName}Event``.
- Sets the lines to `[`public enum ${name}: Codable, Equatable, Hashable, Sendable {`]`.
- When the spec's transitions length is missing:
  - Appends " case noop" to the lines.
  - Returns the lines.
- Walks through each `t` in the spec's transitions:
  - Calls `swiftIdent(t.camelName)`.
  - When `t.params.length`:
    - Appends `` case ${c}(${t.params.map((p) => `${swiftIdent(p.name)}: $…` to the lines.
  - Otherwise:
    - Appends `` case ${c}`` to the lines.
- Appends "" to the lines.
- Walks through each `t` in the spec's transitions:
  - Calls `swiftIdent(t.camelName)`.
  - Appends `` case ${JSON.stringify(t.name)}:`` to the lines.
  - When `t.params.length`:
    - Walks through each `p` in its parameters:
      - Appends `` let ${swiftIdent(p.name)} = try container.decode(${swiftT…` to the lines.
    - Appends `` self = .${c}(${t.params.map((p) => `${swiftIdent(p.name)}…` to the lines.
  - Otherwise:
    - Appends `` self = .${c}`` to the lines.
- Appends  default: throw DecodingError.dataCorrupted(.init(codingPa… to the lines.
- Walks through each `t` in the spec's transitions:
  - Calls `swiftIdent(t.camelName)`.
  - When `t.params.length`:
    - Appends `` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).…` to the lines.
    - Appends `` try container.encode(${JSON.stringify(t.name)}, forKey: _…` to the lines.
    - Walks through each `p` in its parameters:
      - Appends `` try container.encode(${swiftIdent(p.name)}, forKey: _Wire…` to the lines.
  - Otherwise:
    - Appends `` case .${c}:`` to the lines.
    - Appends `` try container.encode(${JSON.stringify(t.name)}, forKey: _…` to the lines.
- Appends " }" to the lines.
- Returns the lines.

*Source: [swift.ts:975–1033](../../../../../packages/vibestack/src/targets/swift.ts#L975-L1033)*

### `swiftCaseHeader(t)`

*Takes `t` (`NativeTransitionSpec`); returns text.*

Calls `swiftIdent(t.camelName)`, then returns `t.params.length ? ` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")})…`.

*Source: [swift.ts:1035–1040](../../../../../packages/vibestack/src/targets/swift.ts#L1035-L1040)*

### `swiftTransitionLocals(t, stateBinding)`

*Takes `t` (`NativeTransitionSpec`) and `stateBinding` (text); returns map from text to text.*

- Sets the locals to `new Map<string, string>([[stateBinding, "state"]])`.
- Walks through each `p` in the t's parameters:
  - Saves its name in the locals.
- If `t.hasSender`, saves the sender (`SENDER`) in the locals.
- Returns the locals.

*Source: [swift.ts:1042–1047](../../../../../packages/vibestack/src/targets/swift.ts#L1042-L1047)*

### `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`

*Takes `spec` (`NativeModuleSpec`), `specTy` (text), `errorTy` (text), and `bridgeTy` (text); returns text.*

Joins `[
    `// GENERATED from ${spec.source}; do not edit.`,
    "import Foundation",
    "",
    `public enum ${spec.pascalName}SelfTests {`,
    "    public static func runAll() throws {",
    ...(spec.initialExpr
      ? [
          `        let initState = ${specTy}.initial()`,
          `        guard ${specTy}.inv(initState) else { throw ${errorTy}.invalidWire("initial state violated inv") }`,
          `        guard let encoded = ${specTy}.encodeState(initState), let decoded = ${specTy}.parseState(encoded), decoded == initState else {`,
          `            throw ${errorTy}.invalidWire("state JSON roundtrip failed")`,
          "        }",
          `        let bridge = Reference${bridgeTy}()`,
          `        guard bridge.state == initState else { throw ${errorTy}.invalidWire("bridge initial mismatch") }`,
        ]
      : ["        _ = 0"]),
    "    }",
    "}",
    "",
    "#if canImport(XCTest)",
    "import XCTest",
    `final class ${spec.pascalName}Tests: XCTestCase {`,
    `    func test_${spec.pascalName}_selfTests() throws {`,
    `        try ${spec.pascalName}SelfTests.runAll()`,
    "    }",
    "}",
    "#endif",
    "",
  ]` with "\n".

*Source: [swift.ts:1049–1080](../../../../../packages/vibestack/src/targets/swift.ts#L1049-L1080)*

### `swiftBoundsExpr(t, expr, spec)`

*Takes `t` (`NativeType`), `expr` (text), and `spec` (`NativeModuleSpec`); returns optional text.*

```mermaid
flowchart TD
    s1(["swiftBoundsExpr"])
    s2{"t is an int64?"}
    s1 --> s2
    s3["nativeIntBounds(t.numericKind)"]
    s2 -- "Yes" --> s3
    s4{"t is a list or t is a set?"}
    s2 --> s4
    s5["swiftBoundsExpr(t.elem, $0, spec)"]
    s4 -- "Yes" --> s5
    s6{"t is a map?"}
    s4 --> s6
    s7["swiftBoundsExpr(t.value, $0.value, spec)"]
    s6 -- "Yes" --> s7
    s8{"t is a named and the t's target is record?"}
    s6 --> s8
    s9["Finds the matching item in spec.records ((r…"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

- When `t` is an int64:
  - Calls `nativeIntBounds(t.numericKind)`.
  - Returns nothing (`undefined`) if the bounds is missing.
  - Sets the minimum lit to "Int64.min" when the first item in the bounds is the int64 minimum (`INT64_MIN`), otherwise ``Int64(${bounds[0]})``.
  - Sets the maximum lit to "Int64.max" when `bounds[1]` is the int64 maximum (`INT64_MAX`), otherwise ``Int64(${bounds[1]})``.
  - Returns whether ``((${expr}) >= ${minLit} && (${expr}) <= ${maxLit})``.
- When `t` is a list or `t` is a set:
  - Calls `swiftBoundsExpr(t.elem, "$0", spec)`.
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- When `t` is a map:
  - Calls `swiftBoundsExpr(t.value, "$0.value", spec)`.
  - Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
- When `t` is a named and the t's target is "record":
  - Finds the entry in the spec's records whose name matches the t's name.
  - Returns nothing (`undefined`) if the rec is missing.
  - Filters `rec.fields
      .map((f) => swiftBoundsExpr(f.type, `(${expr}).${swiftIdent(f.name)}`, spec))` ((c): c is string => Boolean(c)).
  - Returns whether `checks.length ? `(${checks.join(" && ")})` : undefined`.
- Returns nothing (`undefined`).

*Source: [swift.ts:1082–1107](../../../../../packages/vibestack/src/targets/swift.ts#L1082-L1107)*

### `emitSwiftModule(ir)`

*Takes `ir` (`ModuleIR`); returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`.*

```mermaid
flowchart TD
    s1(["emitSwiftModule"])
    s2["extractNativeModuleSpec(ir)"]
    s1 --> s2
    s3["swiftExprDialect()"]
    s2 --> s3
    s4["deriveNativeNames(spec, swiftTypeStr, Int64)"]
    s3 --> s4
    s5["Set sender decl"]
    s4 --> s5
    s6["Set sender call"]
    s5 --> s6
    s7["Set noop return"]
    s6 --> s7
    s8["Set lines"]
    s7 --> s8
    s9["For each e in spec.enums"]
    s8 --> s9
    s10["For each u in spec.taggedUnions"]
    s9 --> s10
    s11["For each r in spec.records"]
    s10 --> s11
    s12["Appends ...emitSwiftEventEnum(spec) to lines"]
    s11 --> s12
    s13["Appends public enum ${specTy} { to lines"]
    s12 --> s13
    s14["For each h in spec.helpers"]
    s13 --> s14
    s15{"spec.initialExpr?"}
    s14 --> s15
    s16["Appends public static func initial() - ${st…"]
    s15 -- "Yes" --> s16
    s17["formatRuleChecks(spec.invariants, [state], sp…"]
    s15 --> s17
    s18["Appends public static func inv(_ state: ${sta…"]
    s17 --> s18
    s19["formatRuleChecks(spec.stepInvariants, [prev, …"]
    s18 --> s19
    s20["Appends public static func stepInv(_ prev: ${…"]
    s19 --> s20
    s21["Appends public static func enabled(_ state: $…"]
    s20 --> s21
    s22{"the spec's transitions length is missing?"}
    s21 --> s22
    s23["Appends _ = (state, event) to lines"]
    s22 -- "Yes" --> s23
    s24["Appends } to lines"]
    s22 --> s24
    s25["Appends public static func step(_ state: ${st…"]
    s24 --> s25
```

- Calls `extractNativeModuleSpec(ir)`.
- Calls `swiftExprDialect()`.
- Calls `deriveNativeNames(spec, swiftTypeStr, "Int64")`.
- Sets the sender decl to ``, by: ${swiftTypeStr(spec.senderType)}`` when `spec.senderType`, otherwise "".
- Sets the sender call to ", by: by" when `spec.senderType`, otherwise "".
- Sets the noop return to whether `spec.hasOutput` and `spec.stepOutTypeName ? `${spec.stepOutTypeName}(state: state, out…`.
- Sets the lines to `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", "priva…`.
- Walks through each `e` in the spec's enums:
  - Appends ``public enum ${e.name}: String, Codable, Equatable, Hashabl…` to the lines.
  - Walks through each `v` in its variants:
    - Appends `` case ${swiftIdent(toNativeCamel(v))} = ${JSON.stringify(v…` to the lines.
  - Appends "}" to the lines.
- Walks through each `u` in the spec's tagged unions:
  - Appends `...emitSwiftTaggedUnion(u)` to the lines.
- Walks through each `r` in the spec's records:
  - Appends ``public struct ${r.name}: Codable, Equatable, Hashable, Sen…` to the lines.
  - Walks through each `f` in its fields:
    - Appends `` public var ${swiftIdent(f.name)}: ${swiftTypeStr(f.type)}`` to the lines.
  - Appends `` public init(${r.fields.map((f) => `${swiftIdent(f.name)}:…` to the lines.
- Appends `...emitSwiftEventEnum(spec)` to the lines.
- Appends ``public enum ${specTy} {`` to the lines.
- Walks through each `h` in the spec's helpers:
  - Sets the locals to `new Map(h.params.map((p) => [p.name, swiftIdent(p.name)]))`.
  - Joins `h.params.map((p) => `_ ${swiftIdent(p.name)}: ${swiftTypeStr(p.type)}`)` with ", ".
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
  - Walks through each `t` in the spec's transitions:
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
  - Walks through each `t` in the spec's transitions:
    - Appends `swiftCaseHeader(t)` to the lines.
    - Sets the expr to `t.bodyExpr ? translateNativeExpr(t.bodyExpr, spec, dialect, swiftTransitionLocals(t…`.
    - Appends `` return ${expr}`` to the lines.
  - Appends " }" to the lines.
- Sets the state bounds check to `swiftBoundsExpr(spec.stateType, "decoded", spec)` when `spec.stateType`, otherwise nothing (`undefined`).
- Appends " }" to the lines.
- Sets the bridge path to ``${spec.pascalName}Bridge.swift``.
- Sets the test path to ``Tests/${spec.pascalName}Tests.swift``.
- Joins `lines` with "\n".
- Calls `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`.
- Returns an object containing `bridgePath`, `testPath`, `files`, `path`, and `content`.

*Source: [swift.ts:1109–1291](../../../../../packages/vibestack/src/targets/swift.ts#L1109-L1291)*

### `emitSwiftOwner(ctx)`

*Takes `ctx` (`EmitContext`); returns `EmitResult`.*

- Sets the files to an empty list.
- Walks through each item in `selectEmittableNativeModels(ctx)`:
  - Appends `...emitSwiftModule(model.ir).files` to the files.
- Returns `{ files }`.

*Source: [swift.ts:1293–1299](../../../../../packages/vibestack/src/targets/swift.ts#L1293-L1299)*

### `isSwiftFile(name)`

*Takes `name` (text); returns yes/no flag.*

Returns name.endsWith(".swift") || name === "Package.swift" || name === "Package.resolved.

*Source: [swift.ts:1307–1308](../../../../../packages/vibestack/src/targets/swift.ts#L1307-L1308)*

### `collectSwiftFiles(dir)`

*Takes `dir` (text); returns list of text.*

Delegates to `collectOwnerFiles(dir, SWIFT_SKIP_DIRS, isSwiftFile)`.

*Source: [swift.ts:1310–1312](../../../../../packages/vibestack/src/targets/swift.ts#L1310-L1312)*

### `swiftFastStamps(root, ownerDir, clock?)`

*Takes `root` (text), `ownerDir` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

Delegates to `computeOwnerFastStamps( root, collectSwiftFiles(ownerDir), clock, ["swift", "swiftc"].m…`.

*Source: [swift.ts:1314–1321](../../../../../packages/vibestack/src/targets/swift.ts#L1314-L1321)*

### `swiftInputFingerprint(ownerDir, kind, mode)`

*Takes `ownerDir` (text), `kind` ("types", "tests", or "driver"), and `mode` (`TestProfile`); returns optional text.*

Delegates to `computeOwnerFingerprint(ownerDir, collectSwiftFiles(ownerDir), "swift-v1", kind, mode)`.

*Source: [swift.ts:1323–1325](../../../../../packages/vibestack/src/targets/swift.ts#L1323-L1325)*

### `fingerprintSwift(ownerDir)`

*Takes `ownerDir` (text); asynchronously returns `TargetFingerprint`.*

```mermaid
flowchart TD
    s1(["fingerprintSwift"])
    s2["Set working directory"]
    s1 --> s2
    s3["concurrent"]
    s2 --> s3
    s4["Set extra"]
    s3 --> s4
    s5{"the swiftc ver exists?"}
    s4 --> s5
    s6["extra.swiftc = swiftcVer"]
    s5 -- "Yes" --> s6
    s7["For each m in [Package.swift, Package.resolve…"]
    s5 --> s7
    s8(["Return { id: swift, version: swiftVer ?? s…"])
    s7 --> s8
```

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Runs `probeToolVersion(findBinaryIn("swift"), ["--version"], cwd)` and `probeToolVersion(findBinaryIn("swiftc"), ["--version"], cwd)` concurrently.
- Sets the extra to an empty object.
- If the swiftc ver exists, updates `extra.swiftc = swiftcVer`.
- Walks through each `m` in `["Package.swift", "Package.resolved"]`:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(full)`, updates `extra[m] = fileDigestIfExists(full)`.
- Returns an object containing `id`, `version`, and `extra`.

*Source: [swift.ts:1327–1340](../../../../../packages/vibestack/src/targets/swift.ts#L1327-L1340)*

### `buildSwiftReplayRunner(spec)`

*Takes `spec` (`NativeModuleSpec`); returns text.*

- Sets the spec ty to ``${spec.pascalName}Spec``.
- Sets the sender extract to `spec.senderType ? [ ' guard let byRaw = evObj["by"], let byData = try? JSONSerializ…`.
- Sets the by call to ", by: by" when `spec.senderType`, otherwise "".
- Sets the next state to "nextRes.state" when `spec.hasOutput`, otherwise "nextRes".
- Joins `[
    "import Foundation",
    "",
    "@main struct ReplayMain {",
    "    static func main() {",
    '        guard let tracePath = ProcessInfo.processInfo.environment["VIBESTACK_REPLAY_TRACES"],',
    "              let content = try? String(contentsOfFile: tracePath, encoding: .utf8) else {",
    '            fputs("missing VIBESTACK_REPLAY_TRACES\\n", stderr); exit(1)',
    "        }",
    '        let wireRoundtrip = ProcessInfo.processInfo.environment["VIBESTACK_WIRE_ROUNDTRIP"] == "1"',
    "        for (lineNo, rawLine) in content.split(separator: \"\\n\").enumerated() {",
    "            let line = rawLine.trimmingCharacters(in: .whitespacesAndNewlines)",
    "            if line.isEmpty { continue }",
    "            guard let lineData = line.data(using: .utf8),",
    "                  let obj = try? JSONSerialization.jsonObject(with: lineData) as? [String: Any],",
    '                  let trace = obj["trace"] as? [[String: Any]] else {',
    '                fputs("line \\(lineNo + 1): invalid trace JSON\\n", stderr); exit(1)',
    "            }",
    `            var current = ${specTy}.initial()`,
    `            guard ${specTy}.inv(current) else { fputs("initial state violates inv\\n", stderr); exit(1) }`,
    "            for (idx, stepObj) in trace.enumerated() {",
    '                if let evObj = stepObj["event"] as? [String: Any] {',
    "                    guard let evData = try? JSONSerialization.data(withJSONObject: evObj),",
    `                          let ev = ${specTy}.parseEvent(evData) else {`,
    '                        fputs("step \\(idx): parseEvent failed\\n", stderr); exit(1)',
    "                    }",
    "                    if wireRoundtrip {",
    `                        guard let enc = ${specTy}.encodeEvent(ev), let rt = ${specTy}.parseEvent(enc), rt == ev else {`,
    '                            fputs("step \\(idx): event wire roundtrip mismatch\\n", stderr); exit(1)',
    "                        }",
    "                    }",
    ...senderExtract,
    `                    guard ${specTy}.enabled(current, ev${byCall}) else {`,
    '                        fputs("step \\(idx): Swift enabled() returned false\\n", stderr); exit(1)',
    "                    }",
    "                    let before = current",
    `                    let nextRes = ${specTy}.step(current, ev${byCall})`,
    `                    current = ${nextState}`,
    `                    guard ${specTy}.inv(current) else { fputs("step \\(idx): inv violated\\n", stderr); exit(1) }`,
    `                    guard ${specTy}.stepInv(before, current) else { fputs("step \\(idx): stepInv violated\\n", stderr); exit(1) }`,
    "                }",
    '                if let stObj = stepObj["state"] as? [String: Any] {',
    "                    guard let stData = try? JSONSerialization.data(withJSONObject: stObj),",
    `                          let expected = ${specTy}.parseState(stData) else {`,
    '                        fputs("step \\(idx): parseState failed\\n", stderr); exit(1)',
    "                    }",
    "                    guard current == expected else {",
    '                        fputs("step \\(idx): state mismatch Swift=\\(current) vs Quint=\\(expected)\\n", stderr); exit(1)',
    "                    }",
    "                    if wireRoundtrip {",
    `                        guard let enc = ${specTy}.encodeState(current), let rt = ${specTy}.parseState(enc), rt == current else {`,
    '                            fputs("step \\(idx): state wire roundtrip mismatch\\n", stderr); exit(1)',
    "                        }",
    "                    }",
    "                }",
    "            }",
    "        }",
    "    }",
    "}",
    "",
  ]` with "\n".

*Source: [swift.ts:1342–1417](../../../../../packages/vibestack/src/targets/swift.ts#L1342-L1417)*

### `collectUserNativeFiles(ownerDir, allFiles, ext, isTest)`

*Takes `ownerDir` (text), `allFiles` (list of text), `ext` (text), and `isTest` (function returning yes/no flag); returns list of text.*

Filters the all files to items where `{ if (!abs.endsWith(ext)) return false; const rel …`.

*Source: [swift.ts:1419–1430](../../../../../packages/vibestack/src/targets/swift.ts#L1419-L1430)*

### `isSwiftTestPath(relPosixPath)`

*Takes `relPosixPath` (text); returns yes/no flag.*

Returns whether `/(?:^|\/)Tests\/.*\.swift$/.test(relPosixPath)` or `/Tests\.swift$/.test(relPosixPath)`.

*Source: [swift.ts:1432–1434](../../../../../packages/vibestack/src/targets/swift.ts#L1432-L1434)*

### `typecheckSwiftOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["typecheckSwiftOwner"])
    s2["Builds path from req.ownerDir / gen"]
    s1 --> s2
    s3["Set bridge files"]
    s2 --> s3
    s4["collectSwiftFiles(req.ownerDir)"]
    s3 --> s4
    s5["collectUserNativeFiles(req.ownerDir, allSwift…"]
    s4 --> s5
    s6["Checks whether path.join(req.ownerDir, Packag…"]
    s5 --> s6
    s7{"the has package is missing and the bridge f…?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["policyLintStageFailure(req.ownerDir, swift)"]
    s7 --> s9
    s10{"the policy failure exists?"}
    s9 --> s10
    s11["Return policyFailure"]
    s10 -- "Yes" --> s11
    s12["findBinaryIn(swiftc)"]
    s10 --> s12
    s13["findBinaryIn(swift)"]
    s12 --> s13
    s14{"the swiftc exe is missing?"}
    s13 --> s14
    s15["nativeMissingToolOutcome(Swift, Install Xco…"]
    s14 -- "Yes" --> s15
    s16["fingerprintSwift(req.ownerDir)"]
    s14 --> s16
    s17["swiftInputFingerprint(req.ownerDir, types, no…"]
    s16 --> s17
    s18["Set kept"]
    s17 --> s18
    s19{"the kept exists and recallboolean(req.memor…?"}
    s18 --> s19
    s20["Return { ok: true, summary: Swift targets p…"]
    s19 -- "Yes" --> s20
    s21["Set tasks"]
    s19 --> s21
    s22{"the has package exists and the swift exe ex…?"}
    s21 --> s22
    s23["Handle branch"]
    s22 -- "Yes" --> s23
    s24["concurrent"]
    s22 --> s24
    s25["Finds the matching item in outcomes ((o) = !o…"]
    s24 --> s25
```

- Builds a temporary path alongside the destination.
- Sets the bridge files to `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.swi…`.
- Calls `collectSwiftFiles(req.ownerDir)`.
- Calls `collectUserNativeFiles(req.ownerDir, allSwiftFiles, ".swift", isSwiftTestPath)`.
- Checks whether `path.join(req.ownerDir, "Package.swift")` exists.
- Returns nothing (`undefined`) if the has package is missing and the bridge files' length is missing and the user swift files' length is missing.
- Awaits `policyLintStageFailure(req.ownerDir, "swift")`.
- Returns the policy failure if the policy failure exists.
- Calls `findBinaryIn("swiftc")`.
- Calls `findBinaryIn("swift")`.
- If the swiftc exe is missing, delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)`.
- Calls `swiftInputFingerprint(req.ownerDir, "types", "normal")`.
- Sets the kept to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "swift-types-v2", …`.
- Returns an object containing `ok`, `summary`, and `detail` if the kept exists and `recall<boolean>(req.memory, kept)`.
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
- Returns an object containing `ok`, `summary`, and `detail`.

*Source: [swift.ts:1436–1504](../../../../../packages/vibestack/src/targets/swift.ts#L1436-L1504)*

### `replaySwiftOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

```mermaid
flowchart TD
    s1(["replaySwiftOwner"])
    s2["findBinaryIn(swiftc)"]
    s1 --> s2
    s3{"the swiftc exe is missing?"}
    s2 --> s3
    s4["nativeMissingToolOutcome(Swift, Install Xco…"]
    s3 -- "Yes" --> s4
    s5["prepareNativeReplayContext({ req, langLabel: …"]
    s3 --> s5
    s6{"immediate in prep?"}
    s5 --> s6
    s7["Return prep.immediate"]
    s6 -- "Yes" --> s7
    s8["Builds path from prep.workDir / ReplayMain.sw…"]
    s6 --> s8
    s9["Builds path from prep.workDir / replay_bin${E…"]
    s8 --> s9
    s10["writeWhole(mainPath, buildSwiftReplayRunner(p…"]
    s9 --> s10
    s11["runNativeExecOutcome({ exe: swiftcExe, args: …"]
    s10 --> s11
    s12{"the comp's ok is missing?"}
    s11 --> s12
    s13["Return comp"]
    s12 -- "Yes" --> s13
    s14["executeNativeReplayBinary({ req, exe: binPath…"]
    s12 --> s14
```

- Calls `findBinaryIn("swiftc")`.
- If the swiftc exe is missing, delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `prepareNativeReplayContext({ req, langLabel: "Swift", cacheTag: "swift-replay", bridgeE…`.
- Returns the prep's immediate if `"immediate" in prep`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Calls `writeWhole(mainPath, buildSwiftReplayRunner(prep.spec))`.
- Awaits `runNativeExecOutcome({ exe: swiftcExe, args: [prep.bridgeFile, mainPath, "-o", binPath]…`.
- Returns the comp if the comp's ok is missing.
- Delegates to `executeNativeReplayBinary({ req, exe: binPath, args: [], cwd: prep.workDir, tracePath: …`.

*Source: [swift.ts:1506–1544](../../../../../packages/vibestack/src/targets/swift.ts#L1506-L1544)*

### `runNativeSelfTestBatch(testFiles, runOne, passSummary, kept, memory)`

*Takes `testFiles` (list of text), `runOne` (function returning `Promise<StageOutcome` or `undefined>`), `passSummary` (text), `kept` (optional `Awaited<ReturnType<typeof entry>>`), and `memory` (`TestRequest["memory"]`); asynchronously returns `StageOutcome`.*

- Runs `testFiles.map(runOne)` concurrently.
- Finds the entry in the outcomes where `o` exists and its ok is missing.
- Returns the failed if the failed exists.
- If the kept exists, calls `store(memory, kept, true)`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable`.

*Source: [swift.ts:1546–1558](../../../../../packages/vibestack/src/targets/swift.ts#L1546-L1558)*

### `testSwiftOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["testSwiftOwner"])
    s2{"req.owner.testCommand?"}
    s1 --> s2
    s3["runOwnerCustomTestCommand(req, Swift)"]
    s2 -- "Yes" --> s3
    s4["Checks whether path.join(req.ownerDir, Packag…"]
    s2 --> s4
    s5["Builds path from req.ownerDir / gen / Tests"]
    s4 --> s5
    s6["Set gen tests"]
    s5 --> s6
    s7{"the has package is missing and the gen test…?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["findBinaryIn(swift)"]
    s7 --> s9
    s10["findBinaryIn(swiftc)"]
    s9 --> s10
    s11{"the swift exe is missing and the swiftc exe…?"}
    s10 --> s11
    s12["nativeMissingToolOutcome(Swift, Install Xco…"]
    s11 -- "Yes" --> s12
    s13["fingerprintSwift(req.ownerDir)"]
    s11 --> s13
    s14["swiftInputFingerprint(req.ownerDir, tests, re…"]
    s13 --> s14
    s15["Set kept"]
    s14 --> s15
    s16{"the kept exists and recallboolean(req.memor…?"}
    s15 --> s16
    s17["Return { ok: true, summary: Swift tests pas…"]
    s16 -- "Yes" --> s17
    s18{"the has package exists and the swift exe ex…?"}
    s16 --> s18
    s19["runNativeExecOutcome({ exe: swiftExe, args:…"]
    s18 -- "Yes" --> s19
    s20{"the swiftc exe exists and genTests.length?"}
    s18 --> s20
    s21["Builds path from cacheDirectory(req.root) /…"]
    s20 -- "Yes" --> s21
    s22["nativeMissingToolOutcome(Swift, Install Xcode…"]
    s20 --> s22
```

- If `req.owner.testCommand`, delegates to `runOwnerCustomTestCommand(req, "Swift")`.
- Checks whether `path.join(req.ownerDir, "Package.swift")` exists.
- Builds a temporary path alongside the destination.
- Sets the gen tests to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
- Returns nothing (`undefined`) if the has package is missing and the gen tests' length is missing.
- Calls `findBinaryIn("swift")`.
- Calls `findBinaryIn("swiftc")`.
- If the swift exe is missing and the swiftc exe is missing, delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
- Awaits `fingerprintSwift(req.ownerDir)`.
- Calls `swiftInputFingerprint(req.ownerDir, "tests", req.mode)`.
- Sets the kept to whether the request's fresh is missing and `inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "swi…`.
- Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the kept exists and `recall<boolean>(req.memory, kept)`.
- When the has package exists and the swift exe exists:
  - Awaits `runNativeExecOutcome({ exe: swiftExe, args: ["test"], cwd: req.ownerDir, okSummary: "Sw…`.
  - If `res.ok` and the kept exists, calls `store(req.memory, kept, true)`.
  - Returns the response.
- When the swiftc exe exists and `genTests.length`:
  - Builds a temporary path alongside the destination.
  - Creates directory `workDir`.
  - Delegates to `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
- Delegates to `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.

*Source: [swift.ts:1560–1631](../../../../../packages/vibestack/src/targets/swift.ts#L1560-L1631)*

### `swiftTarget`

| Key | Value |
| :--- | :--- |
| `id` | "swift" |
| `label` | "Swift" |
| `mode` | "native-core" |
| `extensions` | SWIFT_EXTENSIONS |
| `manifestFiles` | SWIFT_MANIFESTS |
| `lockFiles` | SWIFT_LOCKFILES |
| `ignoreDirs` | SWIFT_IGNORE_DIRS |
| `emitOwner` | emitSwiftOwner |
| `replay` | replaySwiftOwner |
| `typecheck` | typecheckSwiftOwner |
| `runTests` | testSwiftOwner |
| `fingerprint` | fingerprintSwift |
| `fastStamps` | swiftFastStamps |
| `inputFingerprint` | swiftInputFingerprint |
| `isTestFile` | isSwiftTestPath |

*Source: [swift.ts:1633–1649](../../../../../packages/vibestack/src/targets/swift.ts#L1633-L1649)*
