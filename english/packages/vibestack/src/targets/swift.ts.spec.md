# Module Specification: `swift.ts`

- **Source:** `packages/vibestack/src/targets/swift.ts` (TypeScript, rev `3a52175cc217`)
- **Coverage:** 65 explained · 0 partial · 0 opaque (65 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `NativeType` | \| { readonly kind: "bool" } \| { readonly kind: "int64"; readonly numericKind?: string } \| { readonly kind: "string" } \|… | `swift.ts:L32-L39` |
| export interface | `NativeField` | readonly `name: string`, readonly `type: NativeType` | `swift.ts:L63-L66` |
| export interface | `NativeEnumDef` | readonly `name: string`, readonly `variants: readonly string[]` | `swift.ts:L68-L71` |
| export interface | `NativeTaggedVariant` | readonly `name: string`, readonly `fields: readonly NativeField[]` | `swift.ts:L73-L76` |
| export interface | `NativeTaggedUnionDef` | readonly `name: string`, readonly `variants: readonly NativeTaggedVariant[]` | `swift.ts:L78-L81` |
| export interface | `NativeRecordDef` | readonly `name: string`, readonly `fields: readonly NativeField[]` | `swift.ts:L83-L86` |
| export interface | `NativeTransitionSpec` | readonly `name: string`, readonly `pascalName: string`, readonly `camelName: string`, readonly `stateParam: string`, readonly `params: readonly NativeField[]`, readonly `hasSender: boolean`, readonly `guardName?: string`, readonly `guardExpr?: Json`, readonly `guardParams: readonly string[]`, readonly `bodyExpr?: Json`, readonly `originRule?: string` | `swift.ts:L88-L100` |
| export interface | `NativeRuleSpec` | readonly `name: string`, readonly `params: readonly string[]`, readonly `expr: Json`, readonly `citation: string` | `swift.ts:L102-L107` |
| export interface | `NativeHelperSpec` | readonly `name: string`, readonly `params: readonly NativeField[]`, readonly `result: NativeType`, readonly `expr: Json` | `swift.ts:L109-L114` |
| export interface | `NativeModuleSpec` | readonly `moduleName: string`, readonly `pascalName: string`, readonly `source: string`, readonly `enums: readonly NativeEnumDef[]`, readonly `taggedUnions: readonly NativeTaggedUnionDef[]`, readonly `records: readonly NativeRecordDef[]`, readonly `variantToEnum: ReadonlyMap<string, { readonly enumName: string; readonly variant: stri…`, readonly `recordsByFieldKey: ReadonlyMap<string, NativeRecordDef>`, readonly `stateTypeName?: string`, readonly `stateType?: NativeType`, readonly `initialExpr?: Json`, readonly `senderType?: NativeType`, readonly `hasOutput: boolean`, readonly `stepOutTypeName?: string`, readonly `outputElemType?: NativeType`, readonly `transitions: readonly NativeTransitionSpec[]`, readonly `invariants: readonly NativeRuleSpec[]`, readonly `stepInvariants: readonly NativeRuleSpec[]`, readonly `helpers: readonly NativeHelperSpec[]` | `swift.ts:L116-L136` |
| export interface | `NativeExprDialect` | readonly `boolLit: (v: boolean) => string`, readonly `intLit: (v: string) => string`, readonly `strLit: (v: string) => string`, readonly `ident: (name: string) => string`, readonly `enumRef: (enumName: string, variant: string) => string`, readonly `taggedCtor: (unionName: string, variant: string, fields: readonly { readonly name: …`, readonly `recordCtor: (recordName: string, fields: readonly { readonly name: string; readonly…`, readonly `recordUpdate: (baseExpr: string, updates: readonly { readonly name: string; readonly …`, readonly `fieldAccess: (baseExpr: string, fieldName: string) => string`, readonly `listLit: (elems: readonly string[]) => string`, readonly `setLit: (elems: readonly string[]) => string`, readonly `mapLit: (entries: readonly [string, string][]) => string`, readonly `letExpr: (name: string, valExpr: string, bodyExpr: string) => string`, readonly `iteExpr: (cond: string, thenExpr: string, elseExpr: string) => string`, readonly `notExpr: (a: string) => string`, readonly `listAppend: (list: string, item: string) => string`, readonly `listConcat: (a: string, b: string) => string`, readonly `listLength: (list: string) => string`, readonly `setSize: (s: string) => string`, readonly `contains: (coll: string, item: string, isMapKeys: boolean) => string`, readonly `mapPut: (map: string, key: string, val: string) => string`, readonly `mapGet: (map: string, key: string) => string`, readonly `mapKeys: (map: string) => string`, readonly `setUnion: (a: string, b: string) => string`, readonly `setIntersect: (a: string, b: string) => string`, readonly `setExclude: (a: string, b: string) => string`, readonly `callHelper: (name: string, args: readonly string[]) => string` | `swift.ts:L138-L166` |

## Behaviors

### `NATIVE_INT_BOUNDS` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<Record<string, readonly [bigint, bigint]>>`

**Execution sequence:**
1. Sets `NATIVE_INT_BOUNDS` to `{ U8: [0n, 255n], I8: [-128n, 127n], U16: [0n, 65_535n], I16: [-32_768n, 32_767n], …`.

<details>
<summary>Details & Provenance (`swift.ts:L44-L57`, status: explained)</summary>

- Raw return type: `Readonly<Record<string, readonly [bigint, bigint]>>`
- Source span: `packages/vibestack/src/targets/swift.ts:44-57` (offsets `1338..1757`, hash `94e85c06a384`)

</details>

### `nativeIntBounds` (exported function)

- **Inputs:** `numericKind?: string`
- **Contract (declared/inferred):** Returns `readonly [bigint, bigint] | undefined`

**Execution sequence:**
1. Returns `numericKind ? NATIVE_INT_BOUNDS[numericKind] : undefined`.

<details>
<summary>Details & Provenance (`swift.ts:L59-L61`, status: explained)</summary>

- Raw return type: `readonly [bigint, bigint] | undefined`
- Source span: `packages/vibestack/src/targets/swift.ts:59-61` (offsets `1759..1922`, hash `14ef35b4bbdb`)

</details>

### `toNativePascal` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `parts`: Calls `name.split(/[^A-Za-z0-9]+/).filter(Boolean)`.
2. **If** `parts.length === 1 && /^[A-Z]/.test(parts[0]!)`:
   1. Returns `parts[0]`.
3. Returns `parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("") || "Model"`.

<details>
<summary>Details & Provenance (`swift.ts:L168-L172`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:168-172` (offsets `5932..6208`, hash `955dfbf8bdfd`)

</details>

### `toNativeCamel` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `stripped` to `name.startsWith("step_") ? name.slice(5) : name`.
2. Stores as `parts`: Calls `stripped.split(/[^A-Za-z0-9]+/).filter(Boolean)`.
3. **If** `!parts.length`:
   1. Returns `"action"`.
4. Sets `head` to `parts[0]!.charAt(0).toLowerCase() + parts[0]!.slice(1)`.
5. Stores as `tail`: Calls `parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("")`.
6. Returns `head + tail`.

<details>
<summary>Details & Provenance (`swift.ts:L174-L181`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:174-181` (offsets `6210..6620`, hash `65f792bcd760`)

</details>

### `selectEmittableNativeModels` (exported function)

- **Inputs:** `ctx: EmitContext`
- **Contract (declared/inferred):** Returns `{ name: string; spec: NonNullable<Spec | undefined>; model: NonNullable<Model | undefined>; }[]`

**Execution sequence:**
1. Sets `specsByName` to `new Map(ctx.specs.map((s) => [s.name, s]))`.
2. Returns result of: Calls `ctx.needed .map((name) => ({ name, spec: specsByName.get(name), model: ctx.models.get(n…`.

<details>
<summary>Details & Provenance (`swift.ts:L183-L189`, status: explained)</summary>

- Raw return type: `{ name: string; spec: NonNullable<Spec | undefined>; model: NonNullable<Model | undefined>; }[]`
- Source span: `packages/vibestack/src/targets/swift.ts:183-189` (offsets `6622..7070`, hash `5fcd3ad22891`)

</details>

### `nativeMissingToolOutcome` (exported function)

- **Inputs:** `label: string`, `installHint: string`
- **Contract (declared/inferred):** Returns `StageOutcome`

**Execution sequence:**
1. Stores as `strict`: Calls `Boolean(process.env.CI)`.
2. Returns `{ ok: !strict, summary: strict ? `${label} toolchain is not installed (required in CI)` :…`.

<details>
<summary>Details & Provenance (`swift.ts:L191-L201`, status: explained)</summary>

- Raw return type: `StageOutcome`
- Source span: `packages/vibestack/src/targets/swift.ts:191-201` (offsets `7072..7431`, hash `1623c54e8322`)

</details>

### `deriveNativeNames` (exported function)

- **Inputs:** `spec: NativeModuleSpec`, `typeStr: (t: NativeType) => string`, `fallbackScalar: string`
- **Contract (declared/inferred):** Returns `{ stateTy: string; eventTy: string; errorTy: string; specTy: string; bridgeTy: string; stepRetTy: string; }`

**Execution sequence:**
1. Sets `stateTy` to `spec.stateTypeName ?? (spec.stateType ? typeStr(spec.stateType) : fallbackScalar)`.
2. Returns `{ stateTy, eventTy: `${spec.pascalName}Event`, errorTy: `${spec.pascalName}CoreError`, sp…`.

<details>
<summary>Details & Provenance (`swift.ts:L203-L213`, status: explained)</summary>

- Raw return type: `{ stateTy: string; eventTy: string; errorTy: string; specTy: string; bridgeTy: string; stepRetTy: string; }`
- Source span: `packages/vibestack/src/targets/swift.ts:203-213` (offsets `7433..7936`, hash `577cb9cd1fc9`)

</details>

### `formatRuleChecks` (exported function)

- **Inputs:** `rules: readonly NativeRuleSpec[]`, `paramBindings: readonly string[]`, `spec: NativeModuleSpec`, `dialect: NativeExprDialect`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `rules.map((rule) => { const pairs: [string, string][] = paramBindings.map((binding, idx…`.

<details>
<summary>Details & Provenance (`swift.ts:L215-L225`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/swift.ts:215-225` (offsets `7938..8348`, hash `e08adb05cf5f`)

</details>

### `runNativeExecOutcome` (exported function)

- **Inputs:** `opts: { readonly exe: string; readonly args: string[]…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `r`: Awaits `exec(opts.exe, opts.args, opts.cwd, opts.env ?? process.env, undefined, opts.signal)`.
2. Sets `ok` to `r.status === 0 && !r.stopped`.
3. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
4. Returns `{ ok, summary: ok ? opts.okSummary : opts.failSummary, detail: ok ? "" : (r.stopped ? `${…`.

<details>
<summary>Details & Provenance (`swift.ts:L227-L245`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/swift.ts:227-245` (offsets `8350..9001`, hash `f462643d176a`)

</details>

### `serializeExactJson` (exported function)

- **Inputs:** `value: unknown`, `where: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value === "bigint"`:
   1. **If** `value < INT64_MIN || value > INT64_MAX`:
      1. **Throws** `new Error(`${where}: integer ${value} overflows signed 64-bit range [${INT64_MI…`.
   2. Returns result of: Calls `value.toString()`.
2. **If** `typeof value === "number"`:
   1. **If** `!Number.isFinite(value)`:
      1. **Throws** `new Error(`${where}: non-finite number ${value}`)`.
   2. Returns result of: Calls `String(value)`.
3. **If** `value === null || typeof value === "boolean" || typeof value === "string"`:
   1. Returns result of: Calls `JSON.stringify(value)`.
4. **If** `Array.isArray(value)`:
   1. Returns ``[${value.map((item, idx) => serializeExactJson(item, `${where}[${idx}]`)).join(",")}]``.
5. **If** `typeof value === "object"`:
   1. Sets `parts` to `[]`.
   2. **Loops (for-of)** over `const [k, v] of Object.entries(value as Record<string, unknown>)`:
      1. **If** `v === undefined`:
         1. **[Opaque expression]** `continue;` (`swift.ts:L267`).
      2. Calls `parts.push(`${JSON.stringify(k)}:${serializeExactJson(v, `${where}.${k}`)}`)`.
   3. Returns ``{${parts.join(",")}}``.
6. Returns `"null"`.

<details>
<summary>Details & Provenance (`swift.ts:L247-L273`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:247-273` (offsets `9003..10055`, hash `5d439069927b`)

</details>

### `parseExactNativeInt` (function)

- **Inputs:** `raw: unknown`, `where: string`
- **Contract (declared/inferred):** Returns `bigint`

**Execution sequence:**
1. **If** `typeof raw === "bigint"`:
   1. Returns `raw`.
2. Sets `text` to `typeof raw === "number" ? (Number.isInteger(raw) ? String(raw) : "") : (typeof raw …`.
3. **If** `/^-?\d+$/.test(text)`:
   1. Returns result of: Calls `BigInt(text)`.
4. **Throws** `new Error(`${where}: expected integer, got ${JSON.stringify(raw)}`)`.

<details>
<summary>Details & Provenance (`swift.ts:L275-L282`, status: explained)</summary>

- Raw return type: `bigint`
- Source span: `packages/vibestack/src/targets/swift.ts:275-282` (offsets `10057..10434`, hash `e0c85b0a136a`)

</details>

### `validateNativeValueBounds` (function)

- **Inputs:** `t: NativeType`, `raw: unknown`, `spec: NativeModuleSpec`, `where: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `raw === undefined || raw === null`:
   1. Returns `void`.
2. **If** `t.kind === "int64"`:
   1. Stores as `bi`: Calls `parseExactNativeInt(raw, where)`.
   2. Sets `bounds` to `nativeIntBounds(t.numericKind) ?? [INT64_MIN, INT64_MAX]`.
   3. **If** `bi < bounds[0] || bi > bounds[1]`:
      1. **Throws** `new Error(`${where}: ${t.numericKind ?? "Int64"} value ${bi} out of bounds [${b…`.
   4. Returns `void`.
3. **If** `(t.kind === "list" || t.kind === "set") && Array.isArray(raw)`:
   1. **Loops (for)** over `let i = 0; i < raw.length; i += 1`:
      1. Calls `validateNativeValueBounds(t.elem, raw[i], spec, `${where}[${i}]`)`.
   2. Returns `void`.
4. **If** `t.kind === "map" && typeof raw === "object" && !Array.isArray(raw)`:
   1. **Loops (for-of)** over `const [k, v] of Object.entries(raw as Record<string, unknown>)`:
      1. Calls `validateNativeValueBounds(t.value, v, spec, `${where}[${k}]`)`.
   2. Returns `void`.
5. **If** `t.kind === "named" && typeof raw === "object" && !Array.isArray(raw)`:
   1. Sets `obj` to `raw`.
   2. **If** `t.target === "record"`:
      1. Stores as `rec`: Calls `spec.records.find((r) => r.name === t.name)`.
      2. **If** `rec`:
         1. **Loops (for-of)** over `const f of rec.fields`:
            1. Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${f.name}`)`.
      **Otherwise:**
         1. **If** `t.target === "tagged"`:
            1. Stores as `union`: Calls `spec.taggedUnions.find((u) => u.name === t.name)`.
            2. Sets `tag` to `typeof obj.tag === "string" ? obj.tag : undefined`.
            3. Stores as `variant`: Calls `union?.variants.find((v) => v.name === tag)`.
            4. **If** `variant`:
               1. **Loops (for-of)** over `const f of variant.fields`:
                  1. Calls `validateNativeValueBounds(f.type, obj[f.name], spec, `${where}.${variant.name}.${f.name…`.

<details>
<summary>Details & Provenance (`swift.ts:L284-L331`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/swift.ts:284-331` (offsets `10436..12220`, hash `4d5e5df8d0ee`)

</details>

### `validateNativeReplayTraces` (function)

- **Inputs:** `spec: NativeModuleSpec`, `traces: ReplayRequest["traces"]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `transitionByName` to `new Map(spec.transitions.map((t) => [t.name, t]))`.
2. **Loops (for)** over `let ti = 0; ti < traces.length; ti += 1`:
   1. Sets `trace` to `traces[ti] ?? []`.
   2. **Loops (for)** over `let si = 0; si < trace.length; si += 1`:
      1. Sets `step` to `trace[si]`.
      2. **If** `step.state !== undefined && spec.stateType`:
         1. Calls `validateNativeValueBounds(spec.stateType, step.state, spec, `trace[${ti}][${si}].state`)`.
      3. Sets `ev` to `step.event`.
      4. **If** `ev && typeof ev.type === "string"`:
         1. Stores as `tr`: Calls `transitionByName.get(ev.type)`.
         2. **If** `tr`:
            1. **Loops (for-of)** over `const p of tr.params`:
               1. Calls `validateNativeValueBounds(p.type, ev[p.name], spec, `trace[${ti}][${si}].event.${p.name…`.

<details>
<summary>Details & Provenance (`swift.ts:L333-L353`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/swift.ts:333-353` (offsets `12222..13098`, hash `c1c7e4275877`)

</details>

### `prepareNativeReplayContext` (exported function)

- **Inputs:** `opts: { readonly req: ReplayRequest; readonly langLab…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly immediate: StageOutcome; } | { readonly spec: NativeModuleSpec; readonly bridgeFile: string; readonly traceContent: string; readonly workDir: string; readonly t…`

**Execution sequence:**
1. Sets `{ req, langLabel, cacheTag, bridgeExt, …` to `opts`.
2. Stores as `spec`: Calls `extractNativeModuleSpec(req.model.ir)`.
3. Stores as `bridgeFile`: Calls `path.join(req.ownerDir, "gen", `${spec.pascalName}Bridge.${bridgeExt}`)`.
4. **If** `!fs.existsSync(bridgeFile)`:
   1. Returns `{ immediate: { ok: false, summary: `missing generated ${langLabel} bridge at ${bridgeFile…`.
5. Sets `traceContent` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Calls `validateNativeReplayTraces(spec, req.traces)`.
   2. Mutates state: traceContent = `${req.traces.map((trace, idx) => serializeExactJson({ modu….
   **On failure** (`error (error)`):
      1. Returns `{ immediate: { ok: false, summary: `${langLabel} replay trace validation failed for ${req…`.
7. Stores as `fp`: Awaits `fingerprint(req.ownerDir)`.
8. Stores as `relOwner`: Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
9. Stores as `kept`: Awaits `entry(req.root, "action", `${cacheTag}:${relOwner}:${req.spec.name}`, { format: `${cach…`.
10. Sets `okSummary` to ``generated ${langLabel} agrees with Quint on ${req.traces.length} traces${req.wireR…`.
11. **If** `recall<boolean>(req.memory, kept)`:
   1. Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }`.
12. Stores as `workDir`: Calls `path.join(cacheDirectory(req.root), `${cacheTag}-${spec.pascalName}-${digest(req.ownerD…`.
13. Calls `fs.mkdirSync(workDir, { recursive: true })`.
14. Stores as `tracePath`: Calls `path.join(workDir, "traces.jsonl")`.
15. Calls `writeWhole(tracePath, traceContent)`.
16. Returns `{ spec, bridgeFile, traceContent, workDir, tracePath, kept, okSummary }`.

<details>
<summary>Details & Provenance (`swift.ts:L355-L411`, status: explained)</summary>

- Raw return type: `Promise<{ readonly immediate: StageOutcome; } | { readonly spec: NativeModuleSpec; readonly bridgeFile: string; readonly traceContent: string; readonly workDir: string; readonly t…`
- Source span: `packages/vibestack/src/targets/swift.ts:355-411` (offsets `13100..15630`, hash `b355d484f4f3`)

</details>

### `executeNativeReplayBinary` (exported function)

- **Inputs:** `opts: { readonly req: ReplayRequest; readonly exe: st…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `run`: Awaits `runNativeExecOutcome({ exe: opts.exe, args: opts.args, cwd: opts.cwd, okSummary: opts.o…`.
2. **If** `run.ok`:
   1. Calls `store(opts.req.memory, opts.kept, true)`.
3. Returns `run`.

<details>
<summary>Details & Provenance (`swift.ts:L413-L438`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/swift.ts:413-438` (offsets `15632..16415`, hash `3623567d541e`)

</details>

### `runOwnerCustomTestCommand` (exported function)

- **Inputs:** `req: TestRequest`, `label: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Sets `cmd` to `req.owner.testCommand`.
2. Sets `shell` to `process.platform === "win32" ? "cmd" : "/bin/sh"`.
3. Sets `shellArgs` to `process.platform === "win32" ? ["/c", cmd] : ["-c", cmd]`.
4. Stores as `r`: Awaits `exec(shell, shellArgs, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
5. Sets `ok` to `r.status === 0 && !r.stopped`.
6. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}`.trim()`.
7. Returns `{ ok, summary: ok ? `${label} custom tests pass (${cmd})` : `${label} custom tests failed…`.

<details>
<summary>Details & Provenance (`swift.ts:L440-L456`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/swift.ts:440-456` (offsets `16417..17125`, hash `1159811b9ec0`)

</details>

### `fieldSignatureKey` (function)

- **Inputs:** `fieldNames: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[...fieldNames].sort().join("\0")`.

<details>
<summary>Details & Provenance (`swift.ts:L458-L460`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:458-460` (offsets `17127..17240`, hash `f5106e530f04`)

</details>

### `resolveNativeNumericKind` (function)

- **Inputs:** `ir: ModuleIR`, `t0: Json`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!t0 || typeof t0 !== "object"`:
   1. Returns `undefined`.
2. **If** `t0.kind === "const"`:
   1. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t0.name || d.base === t0.name)`.
   2. Stores as `label`: Calls `(def?.base ?? String(t0.name)).split("::").pop()`.
   3. **If** `label && NATIVE_INT_BOUNDS[label]`:
      1. Returns `label`.
   4. **If** `def`:
      1. Returns result of: Calls `resolveNativeNumericKind(ir, def.type)`.
3. Stores as `nk`: Calls `ir.types.numericKind(t0)`.
4. Returns `nk && NATIVE_INT_BOUNDS[nk] ? nk : undefined`.

<details>
<summary>Details & Provenance (`swift.ts:L462-L472`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/swift.ts:462-472` (offsets `17242..17773`, hash `dc1e10aa917e`)

</details>

### `resolveNativeType` (function)

- **Inputs:** `ir: ModuleIR`, `t0: Json`, `targetKinds: ReadonlyMap<string, "enum" | "tagged" | "record…`
- **Contract (declared/inferred):** Returns `NativeType`

**Execution sequence:**
1. **If** `!t0 || typeof t0 !== "object"`:
   1. Returns `{ kind: "int64" }`.
2. Stores as `boundedKind`: Calls `resolveNativeNumericKind(ir, t0)`.
3. **If** `boundedKind`:
   1. Returns `{ kind: "int64", numericKind: boundedKind }`.
4. **If** `ir.types.numericKind(t0)`:
   1. Returns `{ kind: "int64" }`.
5. Stores as `resolved`: Calls `ir.types.resolve(t0)`.
6. **If** `resolved.kind === "bool"`:
   1. Returns `{ kind: "bool" }`.
7. **If** `resolved.kind === "int"`:
   1. Returns `{ kind: "int64" }`.
8. **If** `resolved.kind === "str"`:
   1. Returns `{ kind: "string" }`.
9. **If** `resolved.kind === "list"`:
   1. Returns `{ kind: "list", elem: resolveNativeType(ir, resolved.elem, targetKinds) }`.
10. **If** `resolved.kind === "set"`:
   1. Returns `{ kind: "set", elem: resolveNativeType(ir, ir.types.setElem(resolved), targetKinds) }`.
11. **If** `resolved.kind === "fun"`:
   1. Returns `{ kind: "map", key: resolveNativeType(ir, resolved.arg, targetKinds), value: resolveNativ…`.
12. **If** `t0.kind === "const"`:
   1. Stores as `def`: Calls `ir.types.typedef(t0.name)`.
   2. Stores as `name`: Calls `toNativePascal(def.base ?? def.name)`.
   3. Stores as `target`: Calls `targetKinds.get(name)`.
   4. **If** `target`:
      1. Returns `{ kind: "named", name, target }`.
   5. Returns result of: Calls `resolveNativeType(ir, def.type, targetKinds)`.
13. Stores as `named`: Calls `ir.types.named(t0)`.
14. **If** `named`:
   1. Stores as `name`: Calls `toNativePascal(named.base ?? named.name)`.
   2. Stores as `target`: Calls `targetKinds.get(name)`.
   3. **If** `target`:
      1. Returns `{ kind: "named", name, target }`.
15. Returns `{ kind: "string" }`.

<details>
<summary>Details & Provenance (`swift.ts:L474-L510`, status: explained)</summary>

- Raw return type: `NativeType`
- Source span: `packages/vibestack/src/targets/swift.ts:474-510` (offsets `17775..19341`, hash `ffd3f1c0d78e`)

</details>

### `extractNativeModuleSpec` (exported function)

- **Inputs:** `ir: ModuleIR`
- **Contract (declared/inferred):** Returns `NativeModuleSpec`

**Execution sequence:**
1. Stores as `pascalName`: Calls `toNativePascal(ir.name)`.
2. Sets `targetKinds` to `new Map<string, "enum" | "tagged" | "record">()`.
3. Sets `enums` to `[]`.
4. Sets `taggedUnions` to `[]`.
5. Sets `records` to `[]`.
6. Sets `variantToEnum` to `new Map<string, { readonly enumName: string; readonly variant: string; readonly tag…`.
7. Sets `recordsByFieldKey` to `new Map<string, NativeRecordDef>()`.
8. **Loops (for-of)** over `const def of ir.localTypedefs`:
   1. Sets `base` to `def.base ?? def.name`.
   2. Stores as `name`: Calls `toNativePascal(base)`.
   3. Stores as `resolved`: Calls `ir.types.resolve(def.type)`.
   4. **If** `resolved.kind === "sum"`:
      1. Mutates state: Stores `name` → `ir.types.tagged(resolved) ? "tagged" : "enum"` in `targetKinds`.
      **Otherwise:**
         1. **If** `resolved.kind === "rec"`:
            1. Mutates state: Stores `name` → `"record"` in `targetKinds`.
9. Sets `stateTypeName` to `undefined`.
10. **If** `ir.roles.stateType`:
   1. Sets `decl` to `ir.roles.stateType.kind === "const" ? ir.types.typedef(ir.roles.stateType.name) : i…`.
   2. **If** `decl`:
      1. Mutates state: stateTypeName = toNativePascal(decl.base ?? decl.name).
      **Otherwise:**
         1. **If** `ir.types.resolve(ir.roles.stateType).kind === "rec"`:
            1. Mutates state: stateTypeName = `${pascalName}State`.
            2. Mutates state: Stores `stateTypeName` → `"record"` in `targetKinds`.
11. Sets `stepOutTypeName` to `undefined`.
12. Sets `outputElemType` to `undefined`.
13. **If** `ir.roles.output`:
   1. Stores as `decl`: Calls `ir.types.named(ir.roles.output.type, "rec")`.
   2. Mutates state: stepOutTypeName = decl ? toNativePascal(decl.base ?? decl.name) : `${pascalNa….
   3. Mutates state: Stores `stepOutTypeName` → `"record"` in `targetKinds`.
   4. Stores as `outList`: Calls `ir.types.resolve(ir.roles.output.out)`.
   5. **If** `outList.kind === "list"`:
      1. Mutates state: outputElemType = resolveNativeType(ir, outList.elem, targetKinds).
14. Sets `emittedNames` to `new Set<string>()`.
15. Sets `registerRecord` to `(recName: string, resolvedRec: Json) => { emittedNames.add(recName); const fields: …`.
16. **Loops (for-of)** over `const def of ir.localTypedefs`:
   1. Sets `base` to `def.base ?? def.name`.
   2. Stores as `name`: Calls `toNativePascal(base)`.
   3. **If** `emittedNames.has(name)`:
      1. **[Opaque expression]** `continue;` (`swift.ts:L572`).
   4. Stores as `resolved`: Calls `ir.types.resolve(def.type)`.
   5. **If** `resolved.kind === "sum" && !ir.types.tagged(resolved)`:
      1. Calls `emittedNames.add(name)`.
      2. Stores as `variants`: Calls `ir.types.fields(resolved).map((f) => f.fieldName)`.
      3. Calls `enums.push({ name, variants })`.
      4. **Loops (for-of)** over `const v of variants`:
         1. Mutates state: Stores `v` → `{ enumName: name, variant: v, tagged: false }` in `variantToEnum`.
      **Otherwise:**
         1. **If** `ir.types.tagged(resolved)`:
            1. Calls `emittedNames.add(name)`.
            2. Stores as `variants`: Calls `ir.types.fields(resolved).map((v) => { const carried = ir.types.payload(v); const field…`.
            3. Calls `taggedUnions.push({ name, variants })`.
            **Otherwise:**
               1. **If** `resolved.kind === "rec"`:
                  1. Calls `registerRecord(name, resolved)`.
17. **Loops (for-of)** over `const extra of [ { name: stateTypeName, raw: ir.roles.stateType …`:
   1. **If** `extra.name && !emittedNames.has(extra.name) && extra.raw`:
      1. Stores as `resolved`: Calls `ir.types.resolve(extra.raw)`.
      2. **If** `resolved.kind === "rec"`:
         1. Calls `registerRecord(extra.name, resolved)`.
18. Sets `funByName` to `new Map(ir.funs.map((f) => [String(f.name), f]))`.
19. Sets `valByName` to `new Map(ir.vals.map((v) => [String(v.name), v]))`.
20. Sets `initialVal` to `valByName.get("initial") ?? funByName.get("initial")`.
21. Sets `initialExpr` to `initialVal?.expr`.
22. Sets `roleDefNames` to `new Set<string>(["initial", ...ir.roles.always, ...ir.roles.steps.map((s) => s.name…`.
23. Stores as `transitions`: Calls `ir.roles.transitions.map((t) => { roleDefNames.add(t.name); if (t.guard) roleDefNames.a…`.
24. Sets `invariants` to `[]`.
25. **Loops (for-of)** over `const rule of ir.roles.always`:
   1. Stores as `fn`: Calls `funByName.get(rule)`.
   2. **If** `!fn?.expr || fn.expr.kind !== "lambda" || !Array.isArray(fn.expr.params)`:
      1. **[Opaque expression]** `continue;` (`swift.ts:L642`).
   3. Stores as `origin`: Calls `ir.origin(rule)`.
   4. Calls `invariants.push({ name: rule, params: fn.expr.params.map((p: Json) => String(p.name)), …`.
26. Sets `stepInvariants` to `[]`.
27. **Loops (for-of)** over `const stepRule of ir.roles.steps`:
   1. **If** `stepRule.via || stepRule.out`:
      1. **[Opaque expression]** `continue;` (`swift.ts:L654`).
   2. Stores as `fn`: Calls `funByName.get(stepRule.name)`.
   3. **If** `!fn?.expr || fn.expr.kind !== "lambda" || !Array.isArray(fn.expr.params) || fn.…`:
      1. **[Opaque expression]** `continue;` (`swift.ts:L656`).
   4. Stores as `origin`: Calls `ir.origin(stepRule.name)`.
   5. Calls `stepInvariants.push({ name: stepRule.name, params: fn.expr.params.map((p: Json) => Stri…`.
28. Sets `helpers` to `[]`.
29. **Loops (for-of)** over `const fn of ir.funs`:
   1. Stores as `name`: Calls `String(fn.name)`.
   2. **If** `roleDefNames.has(name) || ir.simulatorOnly.has(name)`:
      1. **[Opaque expression]** `continue;` (`swift.ts:L669`).
   3. **If** `fn.expr?.kind !== "lambda" || !Array.isArray(fn.expr.params)`:
      1. **[Opaque expression]** `continue;` (`swift.ts:L670`).
   4. Stores as `sig`: Calls `ir.sig(fn)`.
   5. Calls `helpers.push({ name, params: sig.params.map((p) => ({ name: p.name, type: resolveNative…`.
30. Sets `stateType` to `ir.roles.stateType ? resolveNativeType(ir, ir.roles.stateType, targetKinds) : undef…`.
31. Sets `senderType` to `ir.roles.sender ? resolveNativeType(ir, ir.roles.sender, targetKinds) : undefined`.
32. Returns `{ moduleName: ir.name, pascalName, source: ir.source, enums, taggedUnions, records, varia…`.

<details>
<summary>Details & Provenance (`swift.ts:L512-L704`, status: explained)</summary>

- Raw return type: `NativeModuleSpec`
- Source span: `packages/vibestack/src/targets/swift.ts:512-704` (offsets `19343..27268`, hash `226bbb63911f`)

</details>

### `collectRecordFieldsFromApp` (function)

- **Inputs:** `args: readonly Json[]`
- **Contract (declared/inferred):** Returns `{ readonly name: string; readonly expr: Json; }[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for)** over `let i = 0; i + 1 < args.length; i += 2`:
   1. Sets `keyNode` to `args[i]`.
   2. Sets `valNode` to `args[i + 1]`.
   3. **If** `keyNode?.kind === "str" && valNode`:
      1. Calls `out.push({ name: String(keyNode.value), expr: valNode })`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`swift.ts:L706-L716`, status: explained)</summary>

- Raw return type: `{ readonly name: string; readonly expr: Json; }[]`
- Source span: `packages/vibestack/src/targets/swift.ts:706-716` (offsets `27270..27695`, hash `2cb12e418cb8`)

</details>

### `translateNativeExpr` (exported function)

- **Inputs:** `expr: Json`, `spec: NativeModuleSpec`, `dialect: NativeExprDialect`, `locals: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!expr || typeof expr !== "object"`:
   1. Returns result of: Calls `dialect.intLit("0")`.
2. Sets `rec` to `(node: Json, env: ReadonlyMap<string, string> = locals) => translateNativeExpr(node…`.
3. **Matches** `expr.kind`:
   **When** `"bool"`:
      1. Returns result of: Calls `dialect.boolLit(Boolean(expr.value))`.
   **When** `"int"`:
      1. Returns result of: Calls `dialect.intLit(String(expr.value))`.
   **When** `"str"`:
      1. Returns result of: Calls `dialect.strLit(String(expr.value))`.
   **When** `"name"`:
      1. Stores as `name`: Calls `String(expr.name)`.
      2. **If** `locals.has(name)`:
         1. Returns result of: Calls `locals.get(name)`.
      3. Stores as `ev`: Calls `spec.variantToEnum.get(name)`.
      4. **If** `ev`:
         1. Returns `ev.tagged ? dialect.taggedCtor(ev.enumName, ev.variant, []) : dialect.enumRef(ev.enumName…`.
      5. Returns result of: Calls `dialect.ident(name)`.
   **When** `"let"`:
      1. Sets `opdef` to `expr.opdef`.
      2. **If** `!opdef`:
         1. Returns result of: Calls `rec(expr.expr)`.
      3. Stores as `varName`: Calls `String(opdef.name)`.
      4. Stores as `valStr`: Calls `rec(opdef.expr)`.
      5. Sets `next` to `new Map(locals)`.
      6. Mutates state: Stores `varName` → `dialect.ident(varName)` in `next`.
      7. Returns result of: Calls `dialect.letExpr(varName, valStr, rec(expr.expr, next))`.
   **When** `"app"`:
      1. Stores as `op`: Calls `String(expr.opcode)`.
      2. Sets `args` to `Array.isArray(expr.args) ? expr.args : []`.
      3. **If** `op === "variant" && args.length >= 1 && args[0]?.kind === "str"`:
         1. Stores as `vName`: Calls `String(args[0].value)`.
         2. Stores as `ev`: Calls `spec.variantToEnum.get(vName)`.
         3. **If** `ev`:
            1. **If** `!ev.tagged`:
               1. Returns result of: Calls `dialect.enumRef(ev.enumName, ev.variant)`.
            2. Sets `payloadNode` to `args[1]`.
            3. Sets `fields` to `payloadNode?.kind === "app" && payloadNode.opcode === "Rec" ? collectRecordFieldsFr…`.
            4. Returns result of: Calls `dialect.taggedCtor(ev.enumName, ev.variant, fields)`.
      4. **If** `op === "Rec"`:
         1. Stores as `rawFields`: Calls `collectRecordFieldsFromApp(args)`.
         2. Stores as `recDef`: Calls `spec.recordsByFieldKey.get(fieldSignatureKey(rawFields.map((f) => f.name)))`.
         3. Sets `ordered` to `recDef ? recDef.fields.map((f) => { const match = rawFields.find((rf) => rf.name ==…`.
         4. Returns result of: Calls `dialect.recordCtor(recDef?.name ?? spec.stateTypeName ?? "State", ordered)`.
      5. **If** `op === "with"`:
         1. Sets `updates` to `[]`.
         2. Sets `cur` to `expr`.
         3. **Loops (while)** over `cur?.kind === "app" && cur.opcode === "with" && Array.isArr…`:
            1. **If** `cur.args[1]?.kind === "str"`:
               1. Calls `updates.unshift({ name: String(cur.args[1].value), expr: rec(cur.args[2]) })`.
            2. Mutates state: cur = cur.args[0].
         4. Returns result of: Calls `dialect.recordUpdate(rec(cur), updates)`.
      6. **If** `op === "field" && args.length === 2 && args[1]?.kind === "str"`:
         1. Returns result of: Calls `dialect.fieldAccess(rec(args[0]), String(args[1].value))`.
      7. **If** `op === "List"`:
         1. Returns result of: Calls `dialect.listLit(args.map((a) => rec(a)))`.
      8. **If** `op === "Set"`:
         1. Returns result of: Calls `dialect.setLit(args.map((a) => rec(a)))`.
      9. **If** `op === "Map"`:
         1. Sets `entries` to `[]`.
         2. **Loops (for-of)** over `const a of args`:
            1. **If** `a?.kind === "app" && a.opcode === "Tup" && Array.isArray(a.args) && a.args.leng…`:
               1. Calls `entries.push([rec(a.args[0]), rec(a.args[1])])`.
         3. Returns result of: Calls `dialect.mapLit(entries)`.
      10. **If** `op === "append" && args.length === 2`:
         1. Returns result of: Calls `dialect.listAppend(rec(args[0]), rec(args[1]))`.
      11. **If** `op === "concat" && args.length === 2`:
         1. Returns result of: Calls `dialect.listConcat(rec(args[0]), rec(args[1]))`.
      12. **If** `op === "length" && args.length === 1`:
         1. Returns result of: Calls `dialect.listLength(rec(args[0]))`.
      13. **If** `op === "size" && args.length === 1`:
         1. Returns result of: Calls `dialect.setSize(rec(args[0]))`.
      14. **If** `op === "keys" && args.length === 1`:
         1. Returns result of: Calls `dialect.mapKeys(rec(args[0]))`.
      15. **If** `(op === "contains" || op === "in") && args.length === 2`:
         1. Sets `isIn` to `op === "in"`.
         2. Sets `coll` to `isIn ? args[1] : args[0]`.
         3. Sets `item` to `isIn ? args[0] : args[1]`.
         4. **If** `coll?.kind === "app" && coll.opcode === "keys" && Array.isArray(coll.args) && c…`:
            1. Returns result of: Calls `dialect.contains(rec(coll.args[0]), rec(item), true)`.
         5. Returns result of: Calls `dialect.contains(rec(coll), rec(item), false)`.
      16. **If** `(op === "put" || op === "set") && args.length === 3`:
         1. Returns result of: Calls `dialect.mapPut(rec(args[0]), rec(args[1]), rec(args[2]))`.
      17. **If** `op === "get" && args.length === 2`:
         1. Returns result of: Calls `dialect.mapGet(rec(args[0]), rec(args[1]))`.
      18. **If** `op === "union" && args.length === 2`:
         1. Returns result of: Calls `dialect.setUnion(rec(args[0]), rec(args[1]))`.
      19. **If** `op === "intersect" && args.length === 2`:
         1. Returns result of: Calls `dialect.setIntersect(rec(args[0]), rec(args[1]))`.
      20. **If** `op === "exclude" && args.length === 2`:
         1. Returns result of: Calls `dialect.setExclude(rec(args[0]), rec(args[1]))`.
      21. **If** `op === "not" && args.length === 1`:
         1. Returns result of: Calls `dialect.notExpr(rec(args[0]))`.
      22. **If** `op === "iuminus" && args.length === 1`:
         1. Returns ``(-(${rec(args[0])}))``.
      23. **If** `op === "ite" && args.length === 3`:
         1. Returns result of: Calls `dialect.iteExpr(rec(args[0]), rec(args[1]), rec(args[2]))`.
      24. **If** `op === "and" && args.length >= 1`:
         1. Returns ``(${args.map((a) => `(${rec(a)})`).join(" && ")})``.
      25. **If** `op === "or" && args.length >= 1`:
         1. Returns ``(${args.map((a) => `(${rec(a)})`).join(" || ")})``.
      26. **If** `op === "implies" && args.length === 2`:
         1. Returns ``(${dialect.notExpr(rec(args[0]))} || (${rec(args[1])}))``.
      27. Sets `binOps` to `{ eq: "==", neq: "!=", iff: "==", ilt: "<", ilte: "<=", igt: ">", igte: ">=", iadd:…`.
      28. **If** `op in binOps && args.length === 2`:
         1. Returns ``((${rec(args[0])}) ${binOps[op]} (${rec(args[1])}))``.
      29. Returns result of: Calls `dialect.callHelper(op, args.map((a) => rec(a)))`.
   **When** `default`:
      1. Returns result of: Calls `dialect.intLit("0")`.

<details>
<summary>Details & Provenance (`swift.ts:L718-L850`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:718-850` (offsets `27697..34006`, hash `69173a93d187`)

</details>

### `swiftIdent` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `clean`: Calls `name.replace(/[^A-Za-z0-9_]/g, "_")`.
2. Sets `safe` to `/^[0-9]/.test(clean) ? `_${clean}` : clean || "_item"`.
3. Returns `SWIFT_KEYWORDS.has(safe) ? `\`${safe}\`` : safe`.

<details>
<summary>Details & Provenance (`swift.ts:L861-L865`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:861-865` (offsets `34572..34798`, hash `e18810e8f22b`)

</details>

### `swiftTypeStr` (function)

- **Inputs:** `t: NativeType`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Matches** `t.kind`:
   **When** `"bool"`:
      1. Returns `"Bool"`.
   **When** `"int64"`:
      1. Returns `"Int64"`.
   **When** `"string"`:
      1. Returns `"String"`.
   **When** `"list"`:
      1. Returns ``[${swiftTypeStr(t.elem)}]``.
   **When** `"set"`:
      1. Returns ``Set<${swiftTypeStr(t.elem)}>``.
   **When** `"map"`:
      1. Returns ``[${swiftTypeStr(t.key)}: ${swiftTypeStr(t.value)}]``.
   **When** `"named"`:
      1. Returns `t.name`.

<details>
<summary>Details & Provenance (`swift.ts:L867-L877`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:867-877` (offsets `34800..35192`, hash `11eba4aedd87`)

</details>

### `swiftExprDialect` (function)

- **Contract (declared/inferred):** Returns `NativeExprDialect`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `boolLit(v)`:
      1. Returns `v ? "true" : "false"`.
   **Method** `intLit(v)`:
      1. Returns ``Int64(${v})``.
   **Method** `strLit(v)`:
      1. Returns result of: Calls `JSON.stringify(v)`.
   **Method** `enumRef(enumName, variant)`:
      1. Returns ``${enumName}.${swiftIdent(toNativeCamel(variant))}``.
   **Method** `taggedCtor(unionName, variant, fields)`:
      1. Stores as `c`: Calls `swiftIdent(toNativeCamel(variant))`.
      2. Returns `fields.length ? `${unionName}.${c}(${fields.map((f) => `${swiftIdent(f.name)}: ${f.expr}`…`.
   **Method** `recordCtor(recordName, fields)`:
      1. Returns ``${recordName}(${fields.map((f) => `${swiftIdent(f.name)}: ${f.expr}`).join(", ")})``.
   **Method** `recordUpdate(baseExpr, updates)`:
      1. Returns ``({ var _r = ${baseExpr}; ${updates.map((u) => `_r.${swiftIdent(u.name)} = ${u.expr}`).jo…`.
   **Method** `fieldAccess(baseExpr, fieldName)`:
      1. Returns ``(${baseExpr}).${swiftIdent(fieldName)}``.
   **Method** `listLit(elems)`:
      1. Returns ``[${elems.join(", ")}]``.
   **Method** `setLit(elems)`:
      1. Returns ``Set([${elems.join(", ")}])``.
   **Method** `mapLit(entries)`:
      1. Returns `entries.length ? `[${entries.map(([k, v]) => `${k}: ${v}`).join(", ")}]` : "[:]"`.
   **Method** `letExpr(name, valExpr, bodyExpr)`:
      1. Returns ``({ let ${swiftIdent(name)} = ${valExpr}; return ${bodyExpr} }())``.
   **Method** `iteExpr(c, t, f)`:
      1. Returns ``((${c}) ? (${t}) : (${f}))``.
   **Method** `notExpr(a)`:
      1. Returns ``(!(${a}))``.
   **Method** `listAppend(l, item)`:
      1. Returns ``((${l}) + [${item}])``.
   **Method** `listConcat(a, b)`:
      1. Returns ``((${a}) + (${b}))``.
   **Method** `listLength(l)`:
      1. Returns ``Int64((${l}).count)``.
   **Method** `setSize(s)`:
      1. Returns ``Int64((${s}).count)``.
   **Method** `contains(coll, item, isMapKeys)`:
      1. Returns `isMapKeys ? `((${coll})[${item}] != nil)` : `(${coll}).contains(${item})``.
   **Method** `mapPut(map, k, v)`:
      1. Returns ``({ var _m = ${map}; _m[${k}] = ${v}; return _m }())``.
   **Method** `mapGet(map, k)`:
      1. Returns ``(${map})[${k}]!``.
   **Method** `mapKeys(map)`:
      1. Returns ``Set((${map}).keys)``.
   **Method** `setUnion(a, b)`:
      1. Returns ``(${a}).union(${b})``.
   **Method** `setIntersect(a, b)`:
      1. Returns ``(${a}).intersection(${b})``.
   **Method** `setExclude(a, b)`:
      1. Returns ``(${a}).subtracting(${b})``.
   **Method** `callHelper(name, args)`:
      1. Returns ``${swiftIdent(name)}(${args.join(", ")})``.

<details>
<summary>Details & Provenance (`swift.ts:L879-L916`, status: explained)</summary>

- Raw return type: `NativeExprDialect`
- Source span: `packages/vibestack/src/targets/swift.ts:879-916` (offsets `35194..37252`, hash `ae477078f19e`)

</details>

### `emitSwiftTaggedUnion` (function)

- **Inputs:** `u: NativeTaggedUnionDef`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `lines` to `[ `public enum ${u.name}: Codable, Equatable, Hashable, Sendable {`, ]`.
2. **Loops (for-of)** over `const v of u.variants`:
   1. Stores as `c`: Calls `swiftIdent(toNativeCamel(v.name))`.
   2. **If** `v.fields.length`:
      1. Calls `lines.push(` case ${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: ${swiftTypeStr(f.t…`.
      **Otherwise:**
         1. Calls `lines.push(` case ${c}`)`.
3. Calls `lines.push( "", " public init(from decoder: Decoder) throws {", " let container = try d…`.
4. **Loops (for-of)** over `const v of u.variants`:
   1. Stores as `c`: Calls `swiftIdent(toNativeCamel(v.name))`.
   2. Calls `lines.push(` case ${JSON.stringify(v.name)}:`)`.
   3. **If** `v.fields.length`:
      1. **Loops (for-of)** over `const f of v.fields`:
         1. Calls `lines.push(` let ${swiftIdent(f.name)} = try container.decode(${swiftTypeStr(f.type)}.s…`.
      2. Calls `lines.push(` self = .${c}(${v.fields.map((f) => `${swiftIdent(f.name)}: ${swiftIdent(f.…`.
      **Otherwise:**
         1. Calls `lines.push(` self = .${c}`)`.
5. Calls `lines.push( ' default: throw DecodingError.dataCorrupted(.init(codingPath: decoder.codi…`.
6. **Loops (for-of)** over `const v of u.variants`:
   1. Stores as `c`: Calls `swiftIdent(toNativeCamel(v.name))`.
   2. **If** `v.fields.length`:
      1. Calls `lines.push(` case let .${c}(${v.fields.map((f) => swiftIdent(f.name)).join(", ")}):`)`.
      2. Calls `lines.push(` try container.encode(${JSON.stringify(v.name)}, forKey: _WireKey("tag"))`)`.
      3. **Loops (for-of)** over `const f of v.fields`:
         1. Calls `lines.push(` try container.encode(${swiftIdent(f.name)}, forKey: _WireKey(${JSON.string…`.
      **Otherwise:**
         1. Calls `lines.push(` case .${c}:`)`.
         2. Calls `lines.push(` try container.encode(${JSON.stringify(v.name)}, forKey: _WireKey("tag"))`)`.
7. Calls `lines.push(" }", " }", "}", "")`.
8. Returns `lines`.

<details>
<summary>Details & Provenance (`swift.ts:L918-L973`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/swift.ts:918-973` (offsets `37254..39618`, hash `67d23e5cd890`)

</details>

### `emitSwiftEventEnum` (function)

- **Inputs:** `spec: NativeModuleSpec`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `name` to ``${spec.pascalName}Event``.
2. Sets `lines` to `[`public enum ${name}: Codable, Equatable, Hashable, Sendable {`]`.
3. **If** `!spec.transitions.length`:
   1. Calls `lines.push(" case noop", "}", "")`.
   2. Returns `lines`.
4. **Loops (for-of)** over `const t of spec.transitions`:
   1. Stores as `c`: Calls `swiftIdent(t.camelName)`.
   2. **If** `t.params.length`:
      1. Calls `lines.push(` case ${c}(${t.params.map((p) => `${swiftIdent(p.name)}: ${swiftTypeStr(p.t…`.
      **Otherwise:**
         1. Calls `lines.push(` case ${c}`)`.
5. Calls `lines.push( "", " public init(from decoder: Decoder) throws {", " let container = try d…`.
6. **Loops (for-of)** over `const t of spec.transitions`:
   1. Stores as `c`: Calls `swiftIdent(t.camelName)`.
   2. Calls `lines.push(` case ${JSON.stringify(t.name)}:`)`.
   3. **If** `t.params.length`:
      1. **Loops (for-of)** over `const p of t.params`:
         1. Calls `lines.push(` let ${swiftIdent(p.name)} = try container.decode(${swiftTypeStr(p.type)}.s…`.
      2. Calls `lines.push(` self = .${c}(${t.params.map((p) => `${swiftIdent(p.name)}: ${swiftIdent(p.…`.
      **Otherwise:**
         1. Calls `lines.push(` self = .${c}`)`.
7. Calls `lines.push( ' default: throw DecodingError.dataCorrupted(.init(codingPath: decoder.codi…`.
8. **Loops (for-of)** over `const t of spec.transitions`:
   1. Stores as `c`: Calls `swiftIdent(t.camelName)`.
   2. **If** `t.params.length`:
      1. Calls `lines.push(` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")}):`)`.
      2. Calls `lines.push(` try container.encode(${JSON.stringify(t.name)}, forKey: _WireKey("type"))`)`.
      3. **Loops (for-of)** over `const p of t.params`:
         1. Calls `lines.push(` try container.encode(${swiftIdent(p.name)}, forKey: _WireKey(${JSON.string…`.
      **Otherwise:**
         1. Calls `lines.push(` case .${c}:`)`.
         2. Calls `lines.push(` try container.encode(${JSON.stringify(t.name)}, forKey: _WireKey("type"))`)`.
9. Calls `lines.push(" }", " }", "}", "")`.
10. Returns `lines`.

<details>
<summary>Details & Provenance (`swift.ts:L975-L1033`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/swift.ts:975-1033` (offsets `39620..42123`, hash `71aa5712eef4`)

</details>

### `swiftCaseHeader` (function)

- **Inputs:** `t: NativeTransitionSpec`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `c`: Calls `swiftIdent(t.camelName)`.
2. Returns `t.params.length ? ` case let .${c}(${t.params.map((p) => swiftIdent(p.name)).join(", ")})…`.

<details>
<summary>Details & Provenance (`swift.ts:L1035-L1040`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:1035-1040` (offsets `42125..42364`, hash `6f534cdee433`)

</details>

### `swiftTransitionLocals` (function)

- **Inputs:** `t: NativeTransitionSpec`, `stateBinding: string`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `locals` to `new Map<string, string>([[stateBinding, "state"]])`.
2. **Loops (for-of)** over `const p of t.params`:
   1. Mutates state: Stores `p.name` → `swiftIdent(p.name)` in `locals`.
3. **If** `t.hasSender`:
   1. Mutates state: Stores `SENDER` → `"by"` in `locals`.
4. Returns `locals`.

<details>
<summary>Details & Provenance (`swift.ts:L1042-L1047`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/targets/swift.ts:1042-1047` (offsets `42366..42667`, hash `fcd1a40201c8`)

</details>

### `emitSwiftTestContent` (function)

- **Inputs:** `spec: NativeModuleSpec`, `specTy: string`, `errorTy: string`, `bridgeTy: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", `public en…`.

<details>
<summary>Details & Provenance (`swift.ts:L1049-L1080`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:1049-1080` (offsets `42669..43975`, hash `6c5605a9ac37`)

</details>

### `swiftBoundsExpr` (function)

- **Inputs:** `t: NativeType`, `expr: string`, `spec: NativeModuleSpec`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `t.kind === "int64"`:
   1. Stores as `bounds`: Calls `nativeIntBounds(t.numericKind)`.
   2. **If** `!bounds`:
      1. Returns `undefined`.
   3. Sets `minLit` to `bounds[0] === INT64_MIN ? "Int64.min" : `Int64(${bounds[0]})``.
   4. Sets `maxLit` to `bounds[1] === INT64_MAX ? "Int64.max" : `Int64(${bounds[1]})``.
   5. Returns ``((${expr}) >= ${minLit} && (${expr}) <= ${maxLit})``.
2. **If** `t.kind === "list" || t.kind === "set"`:
   1. Stores as `inner`: Calls `swiftBoundsExpr(t.elem, "$0", spec)`.
   2. Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
3. **If** `t.kind === "map"`:
   1. Stores as `inner`: Calls `swiftBoundsExpr(t.value, "$0.value", spec)`.
   2. Returns `inner ? `(${expr}).allSatisfy { ${inner} }` : undefined`.
4. **If** `t.kind === "named" && t.target === "record"`:
   1. Stores as `rec`: Calls `spec.records.find((r) => r.name === t.name)`.
   2. **If** `!rec`:
      1. Returns `undefined`.
   3. Stores as `checks`: Calls `rec.fields .map((f) => swiftBoundsExpr(f.type, `(${expr}).${swiftIdent(f.name)}`, spec)…`.
   4. Returns `checks.length ? `(${checks.join(" && ")})` : undefined`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`swift.ts:L1082-L1107`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/swift.ts:1082-1107` (offsets `43977..45157`, hash `5a22c398bcc7`)

</details>

### `emitSwiftModule` (exported function)

- **Inputs:** `ir: ModuleIR`
- **Contract (declared/inferred):** Returns `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`

**Execution sequence:**
1. Stores as `spec`: Calls `extractNativeModuleSpec(ir)`.
2. Stores as `dialect`: Calls `swiftExprDialect()`.
3. Stores as `{ stateTy, eventTy, errorTy, specTy, br…`: Calls `deriveNativeNames(spec, swiftTypeStr, "Int64")`.
4. Sets `senderDecl` to `spec.senderType ? `, by: ${swiftTypeStr(spec.senderType)}` : ""`.
5. Sets `senderCall` to `spec.senderType ? ", by: by" : ""`.
6. Sets `noopReturn` to `spec.hasOutput && spec.stepOutTypeName ? `${spec.stepOutTypeName}(state: state, out…`.
7. Sets `lines` to `[ `// GENERATED from ${spec.source}; do not edit.`, "import Foundation", "", "priva…`.
8. **Loops (for-of)** over `const e of spec.enums`:
   1. Calls `lines.push(`public enum ${e.name}: String, Codable, Equatable, Hashable, Sendable {`)`.
   2. **Loops (for-of)** over `const v of e.variants`:
      1. Calls `lines.push(` case ${swiftIdent(toNativeCamel(v))} = ${JSON.stringify(v)}`)`.
   3. Calls `lines.push("}", "")`.
9. **Loops (for-of)** over `const u of spec.taggedUnions`:
   1. Calls `lines.push(...emitSwiftTaggedUnion(u))`.
10. **Loops (for-of)** over `const r of spec.records`:
   1. Calls `lines.push(`public struct ${r.name}: Codable, Equatable, Hashable, Sendable {`)`.
   2. **Loops (for-of)** over `const f of r.fields`:
      1. Calls `lines.push(` public var ${swiftIdent(f.name)}: ${swiftTypeStr(f.type)}`)`.
   3. Calls `lines.push( ` public init(${r.fields.map((f) => `${swiftIdent(f.name)}: ${swiftTypeStr(…`.
11. Calls `lines.push(...emitSwiftEventEnum(spec))`.
12. Calls `lines.push(`public enum ${specTy} {`)`.
13. **Loops (for-of)** over `const h of spec.helpers`:
   1. Sets `locals` to `new Map(h.params.map((p) => [p.name, swiftIdent(p.name)]))`.
   2. Stores as `paramsStr`: Calls `h.params.map((p) => `_ ${swiftIdent(p.name)}: ${swiftTypeStr(p.type)}`).join(", ")`.
   3. Calls `lines.push( ` public static func ${swiftIdent(h.name)}(${paramsStr}) -> ${swiftTypeStr(…`.
14. **If** `spec.initialExpr`:
   1. Calls `lines.push( ` public static func initial() -> ${stateTy} {`, ` return ${translateNative…`.
15. Stores as `invChecks`: Calls `formatRuleChecks(spec.invariants, ["state"], spec, dialect)`.
16. Calls `lines.push( ` public static func inv(_ state: ${stateTy}) -> Bool {`, ...(invChecks.len…`.
17. Stores as `stepInvChecks`: Calls `formatRuleChecks(spec.stepInvariants, ["prev", "next"], spec, dialect)`.
18. Calls `lines.push( ` public static func stepInv(_ prev: ${stateTy}, _ next: ${stateTy}) -> Boo…`.
19. Calls `lines.push(` public static func enabled(_ state: ${stateTy}, _ event: ${eventTy}${sende…`.
20. **If** `!spec.transitions.length`:
   1. Calls `lines.push(" _ = (state, event)", " return false")`.
   **Otherwise:**
      1. Calls `lines.push(" switch event {")`.
      2. **Loops (for-of)** over `const t of spec.transitions`:
         1. Calls `lines.push(swiftCaseHeader(t))`.
         2. Sets `expr` to `t.guardExpr ? translateNativeExpr(t.guardExpr, spec, dialect, swiftTransitionLocals…`.
         3. Calls `lines.push(` return ${expr}`)`.
      3. Calls `lines.push(" }")`.
21. Calls `lines.push(" }", "")`.
22. Calls `lines.push(` public static func step(_ state: ${stateTy}, _ event: ${eventTy}${senderDe…`.
23. **If** `!spec.transitions.length`:
   1. Calls `lines.push(` return ${noopReturn}`)`.
   **Otherwise:**
      1. Calls `lines.push( ` guard enabled(state, event${senderCall}) else { return ${noopReturn} }`, …`.
      2. **Loops (for-of)** over `const t of spec.transitions`:
         1. Calls `lines.push(swiftCaseHeader(t))`.
         2. Sets `expr` to `t.bodyExpr ? translateNativeExpr(t.bodyExpr, spec, dialect, swiftTransitionLocals(t…`.
         3. Calls `lines.push(` return ${expr}`)`.
      3. Calls `lines.push(" }")`.
24. Sets `stateBoundsCheck` to `spec.stateType ? swiftBoundsExpr(spec.stateType, "decoded", spec) : undefined`.
25. Calls `lines.push( " }", "", ` public static func parseState(_ data: Data) -> ${stateTy}? {`, …`.
26. Sets `bridgePath` to ``${spec.pascalName}Bridge.swift``.
27. Sets `testPath` to ``Tests/${spec.pascalName}Tests.swift``.
28. Stores as `bridgeContent`: Calls `lines.join("\n")`.
29. Stores as `testContent`: Calls `emitSwiftTestContent(spec, specTy, errorTy, bridgeTy)`.
30. Returns `{ bridgePath, bridgeContent, testPath, testContent, files: [ { path: bridgePath, content:…`.

<details>
<summary>Details & Provenance (`swift.ts:L1109-L1291`, status: explained)</summary>

- Raw return type: `{ readonly bridgePath: string; readonly bridgeContent: string; readonly testPath: string; readonly testContent: string; readonly files: readonly EmittedFile[]; }`
- Source span: `packages/vibestack/src/targets/swift.ts:1109-1291` (offsets `45159..52705`, hash `261910f70893`)

</details>

### `emitSwiftOwner` (exported function)

- **Inputs:** `ctx: EmitContext`
- **Contract (declared/inferred):** Returns `EmitResult`

**Execution sequence:**
1. Sets `files` to `[]`.
2. **Loops (for-of)** over `const { model } of selectEmittableNativeModels(ctx)`:
   1. Calls `files.push(...emitSwiftModule(model.ir).files)`.
3. Returns `{ files }`.

<details>
<summary>Details & Provenance (`swift.ts:L1293-L1299`, status: explained)</summary>

- Raw return type: `EmitResult`
- Source span: `packages/vibestack/src/targets/swift.ts:1293-1299` (offsets `52707..52944`, hash `b042434f6284`)

</details>

### `isSwiftFile` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith(".swift") || name === "Package.swift" || name === "Package.resolved"`.

<details>
<summary>Details & Provenance (`swift.ts:L1307-L1308`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/swift.ts:1307-1308` (offsets `53295..53427`, hash `ed63e8827247`)

</details>

### `collectSwiftFiles` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `collectOwnerFiles(dir, SWIFT_SKIP_DIRS, isSwiftFile)`.

<details>
<summary>Details & Provenance (`swift.ts:L1310-L1312`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/swift.ts:1310-1312` (offsets `53429..53545`, hash `4a711ca82309`)

</details>

### `swiftFastStamps` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFastStamps( root, collectSwiftFiles(ownerDir), clock, ["swift", "swiftc"].m…`.

<details>
<summary>Details & Provenance (`swift.ts:L1314-L1321`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/swift.ts:1314-1321` (offsets `53547..53837`, hash `beff03d6ba55`)

</details>

### `swiftInputFingerprint` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `computeOwnerFingerprint(ownerDir, collectSwiftFiles(ownerDir), "swift-v1", kind, mode)`.

<details>
<summary>Details & Provenance (`swift.ts:L1323-L1325`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/swift.ts:1323-1325` (offsets `53839..54063`, hash `101442d92328`)

</details>

### `fingerprintSwift` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `cwd` to `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
2. Stores as `[swiftVer, swiftcVer]`: **Runs concurrently**: `probeToolVersion(findBinaryIn("swift"), ["--version"], cwd)`, `probeToolVersion(findBinaryIn("swiftc"), ["--version"], cwd)`
3. Sets `extra` to `{}`.
4. **If** `swiftcVer`:
   1. Mutates state: extra.swiftc = swiftcVer.
5. **Loops (for-of)** over `const m of ["Package.swift", "Package.resolved"]`:
   1. Stores as `full`: Calls `path.join(ownerDir, m)`.
   2. **If** `fs.existsSync(full)`:
      1. Mutates state: extra[m] = fileDigestIfExists(full).
6. Returns `{ id: "swift", version: swiftVer ?? swiftcVer ?? "unknown", extra }`.

<details>
<summary>Details & Provenance (`swift.ts:L1327-L1340`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/targets/swift.ts:1327-1340` (offsets `54065..54736`, hash `3467e65d715d`)

</details>

### `buildSwiftReplayRunner` (function)

- **Inputs:** `spec: NativeModuleSpec`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `specTy` to ``${spec.pascalName}Spec``.
2. Sets `senderExtract` to `spec.senderType ? [ ' guard let byRaw = evObj["by"], let byData = try? JSONSerializ…`.
3. Sets `byCall` to `spec.senderType ? ", by: by" : ""`.
4. Sets `nextState` to `spec.hasOutput ? "nextRes.state" : "nextRes"`.
5. Returns result of: Calls `[ "import Foundation", "", "@main struct ReplayMain {", " static func main() {", ' guar…`.

<details>
<summary>Details & Provenance (`swift.ts:L1342-L1417`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/swift.ts:1342-1417` (offsets `54738..59251`, hash `7bfb93e90d74`)

</details>

### `collectUserNativeFiles` (exported function)

- **Inputs:** `ownerDir: string`, `allFiles: readonly string[]`, `ext: string`, `isTest: (relPosix: string) => boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `allFiles.filter((abs) => { if (!abs.endsWith(ext)) return false; const rel = path.relat…`.

<details>
<summary>Details & Provenance (`swift.ts:L1419-L1430`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/swift.ts:1419-1430` (offsets `59253..59623`, hash `6da027f47ed7`)

</details>

### `isSwiftTestPath` (function)

- **Inputs:** `relPosixPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/(?:^|\/)Tests\/.*\.swift$/.test(relPosixPath) || /Tests\.swift$/.test(relPosixPath)`.

<details>
<summary>Details & Provenance (`swift.ts:L1432-L1434`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/swift.ts:1432-1434` (offsets `59625..59779`, hash `03f0d4b1b14b`)

</details>

### `typecheckSwiftOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `genDir`: Calls `path.join(req.ownerDir, "gen")`.
2. Sets `bridgeFiles` to `fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith("Bridge.swi…`.
3. Stores as `allSwiftFiles`: Calls `collectSwiftFiles(req.ownerDir)`.
4. Stores as `userSwiftFiles`: Calls `collectUserNativeFiles(req.ownerDir, allSwiftFiles, ".swift", isSwiftTestPath)`.
5. Stores as `hasPkg`: Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))`.
6. **If** `!hasPkg && !bridgeFiles.length && !userSwiftFiles.length`:
   1. Returns `undefined`.
7. Stores as `policyFailure`: Awaits `policyLintStageFailure(req.ownerDir, "swift")`.
8. **If** `policyFailure`:
   1. Returns `policyFailure`.
9. Stores as `swiftcExe`: Calls `findBinaryIn("swiftc")`.
10. Stores as `swiftExe`: Calls `findBinaryIn("swift")`.
11. **If** `!swiftcExe`:
   1. Returns result of: Calls `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
12. Stores as `fp`: Awaits `fingerprintSwift(req.ownerDir)`.
13. Stores as `inputs`: Calls `swiftInputFingerprint(req.ownerDir, "types", "normal")`.
14. Sets `kept` to `inputs ? await entry(req.root, "types", req.dirPrefix, { format: "swift-types-v2", …`.
15. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck (cached)", detail: "",…`.
16. Sets `tasks` to `[]`.
17. **If** `hasPkg && swiftExe`:
   1. **Loops (for-of)** over `const file of bridgeFiles`:
      1. Calls `tasks.push(runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck", file], cwd: req.…`.
   2. Calls `tasks.push(runNativeExecOutcome({ exe: swiftExe, args: ["build"], cwd: req.ownerDir, ok…`.
   **Otherwise:**
      1. Sets `checkFiles` to `[...bridgeFiles, ...userSwiftFiles]`.
      2. **If** `checkFiles.length`:
         1. Calls `tasks.push(runNativeExecOutcome({ exe: swiftcExe, args: ["-typecheck", ...checkFiles], …`.
18. Stores as `outcomes`: **Runs concurrently**: `tasks`
19. Stores as `failed`: Calls `outcomes.find((o) => !o.ok)`.
20. **If** `failed`:
   1. Returns `failed`.
21. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
22. Returns `{ ok: true, summary: "Swift targets pass policy lint and typecheck", detail: "", cacheabl…`.

<details>
<summary>Details & Provenance (`swift.ts:L1436-L1504`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/swift.ts:1436-1504` (offsets `59781..62526`, hash `9954c34a426f`)

</details>

### `replaySwiftOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `swiftcExe`: Calls `findBinaryIn("swiftc")`.
2. **If** `!swiftcExe`:
   1. Returns result of: Calls `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
3. Stores as `prep`: Awaits `prepareNativeReplayContext({ req, langLabel: "Swift", cacheTag: "swift-replay", bridgeE…`.
4. **If** `"immediate" in prep`:
   1. Returns `prep.immediate`.
5. Stores as `mainPath`: Calls `path.join(prep.workDir, "ReplayMain.swift")`.
6. Stores as `binPath`: Calls `path.join(prep.workDir, `replay_bin${EXE_SUFFIX}`)`.
7. Calls `writeWhole(mainPath, buildSwiftReplayRunner(prep.spec))`.
8. Stores as `comp`: Awaits `runNativeExecOutcome({ exe: swiftcExe, args: [prep.bridgeFile, mainPath, "-o", binPath]…`.
9. **If** `!comp.ok`:
   1. Returns `comp`.
10. Returns result of: Calls `executeNativeReplayBinary({ req, exe: binPath, args: [], cwd: prep.workDir, tracePath: …`.

<details>
<summary>Details & Provenance (`swift.ts:L1506-L1544`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/swift.ts:1506-1544` (offsets `62528..63784`, hash `5fd9367f54ce`)

</details>

### `runNativeSelfTestBatch` (exported function)

- **Inputs:** `testFiles: readonly string[]`, `runOne: (testFile: string) => Promise<StageOutcome | un…`, `passSummary: string`, `kept: Awaited<ReturnType<typeof entry>> | undefined`, `memory: TestRequest["memory"]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `outcomes`: **Runs concurrently**: `testFiles.map(runOne)`
2. Stores as `failed`: Calls `outcomes.find((o) => o && !o.ok)`.
3. **If** `failed`:
   1. Returns `failed`.
4. **If** `kept`:
   1. Calls `store(memory, kept, true)`.
5. Returns `{ ok: true, summary: passSummary, detail: "", cacheable: true }`.

<details>
<summary>Details & Provenance (`swift.ts:L1546-L1558`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/swift.ts:1546-1558` (offsets `63786..64324`, hash `f06bc0201594`)

</details>

### `testSwiftOwner` (function)

- **Inputs:** `req: TestRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. **If** `req.owner.testCommand`:
   1. Returns result of: Calls `runOwnerCustomTestCommand(req, "Swift")`.
2. Stores as `hasPkg`: Calls `fs.existsSync(path.join(req.ownerDir, "Package.swift"))`.
3. Stores as `genTestsDir`: Calls `path.join(req.ownerDir, "gen", "Tests")`.
4. Sets `genTests` to `fs.existsSync(genTestsDir) ? fs.readdirSync(genTestsDir).filter((f) => f.endsWith("…`.
5. **If** `!hasPkg && !genTests.length`:
   1. Returns `undefined`.
6. Stores as `swiftExe`: Calls `findBinaryIn("swift")`.
7. Stores as `swiftcExe`: Calls `findBinaryIn("swiftc")`.
8. **If** `!swiftExe && !swiftcExe`:
   1. Returns result of: Calls `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.
9. Stores as `fp`: Awaits `fingerprintSwift(req.ownerDir)`.
10. Stores as `inputs`: Calls `swiftInputFingerprint(req.ownerDir, "tests", req.mode)`.
11. Sets `kept` to `!req.fresh && inputs ? await entry(req.root, "tests", req.dirPrefix, { format: "swi…`.
12. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ ok: true, summary: "Swift tests pass (cached)", detail: "", cacheable: true }`.
13. **If** `hasPkg && swiftExe`:
   1. Stores as `res`: Awaits `runNativeExecOutcome({ exe: swiftExe, args: ["test"], cwd: req.ownerDir, okSummary: "Sw…`.
   2. **If** `res.ok && kept`:
      1. Calls `store(req.memory, kept, true)`.
   3. Returns `res`.
14. **If** `swiftcExe && genTests.length`:
   1. Stores as `workDir`: Calls `path.join(cacheDirectory(req.root), `swift-selftests-${digest(req.ownerDir).slice(0, 8)…`.
   2. Calls `fs.mkdirSync(workDir, { recursive: true })`.
   3. Returns result of: Calls `runNativeSelfTestBatch(genTests, async (testFile): Promise<StageOutcome | undefined> =>…`.
15. Returns result of: Calls `nativeMissingToolOutcome("Swift", "Install Xcode or the Swift toolchain (https://swift.…`.

<details>
<summary>Details & Provenance (`swift.ts:L1560-L1631`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/swift.ts:1560-1631` (offsets `64326..67450`, hash `927f2f76ab3b`)

</details>

### `swiftTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Sets `swiftTarget` to `{ id: "swift", label: "Swift", mode: "native-core", extensions: SWIFT_EXTENSIONS, m…`.

<details>
<summary>Details & Provenance (`swift.ts:L1633-L1649`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/swift.ts:1633-1649` (offsets `67452..67940`, hash `6872f06ee7a1`)

</details>
