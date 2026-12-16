# solana-idl.ts

*Source: [packages/vibestack/src/targets/solana-idl.ts](../../../../../packages/vibestack/src/targets/solana-idl.ts) · TypeScript · rev `2107cd4f2c50`*

## Types & Contracts

- **`CodamaParityCode`** *(type)* — "invalid-idl" | "instruction-missing" | "instruction-undocumented" | "arg-unbounded-int" | "arg-missing" | "arg-extra" | "arg-type-mismatch" | "signer-missin… · [solana-idl.ts:8–23](../../../../../packages/vibestack/src/targets/solana-idl.ts#L8-L23)
- **`CodamaParityIssue`** *(interface)* — readonly `code: CodamaParityCode`, readonly `severity: "error" | "warning"`, readonly `subject: string`, readonly `message: string` · [solana-idl.ts:25–30](../../../../../packages/vibestack/src/targets/solana-idl.ts#L25-L30)
- **`CodamaTypeNode`** *(interface)* — readonly `kind: string`, readonly `format?: string`, readonly `name?: string`, readonly `item?: CodamaTypeNode`, readonly `type?: CodamaTypeNode`, readonly `fields?: readonly CodamaStructFieldNode[]`, readonly `variants?: readonly CodamaEnumVariantNode[]` · [solana-idl.ts:32–40](../../../../../packages/vibestack/src/targets/solana-idl.ts#L32-L40)
- **`CodamaStructFieldNode`** *(interface)* — readonly `kind?: "structFieldTypeNode"`, readonly `name: string`, readonly `type: CodamaTypeNode` · [solana-idl.ts:42–46](../../../../../packages/vibestack/src/targets/solana-idl.ts#L42-L46)
- **`CodamaEnumVariantNode`** *(interface)* — readonly `kind?: string`, readonly `name: string`, readonly `struct?: CodamaTypeNode` · [solana-idl.ts:48–52](../../../../../packages/vibestack/src/targets/solana-idl.ts#L48-L52)
- **`CodamaInstructionAccountNode`** *(interface)* — readonly `kind?: "instructionAccountNode"`, readonly `name: string`, readonly `isWritable?: boolean`, readonly `isSigner?: boolean | "either"`, readonly `isOptional?: boolean` · [solana-idl.ts:54–60](../../../../../packages/vibestack/src/targets/solana-idl.ts#L54-L60)
- **`CodamaInstructionArgumentNode`** *(interface)* — readonly `kind?: "instructionArgumentNode"`, readonly `name: string`, readonly `type: CodamaTypeNode` · [solana-idl.ts:62–66](../../../../../packages/vibestack/src/targets/solana-idl.ts#L62-L66)
- **`CodamaInstructionNode`** *(interface)* — readonly `kind?: "instructionNode"`, readonly `name: string`, readonly `accounts: readonly CodamaInstructionAccountNode[]`, readonly `arguments: readonly CodamaInstructionArgumentNode[]` · [solana-idl.ts:68–73](../../../../../packages/vibestack/src/targets/solana-idl.ts#L68-L73)
- **`CodamaAccountNode`** *(interface)* — readonly `kind?: "accountNode"`, readonly `name: string`, readonly `data: CodamaTypeNode` · [solana-idl.ts:75–79](../../../../../packages/vibestack/src/targets/solana-idl.ts#L75-L79)
- **`CodamaDefinedTypeNode`** *(interface)* — readonly `kind?: "definedTypeNode"`, readonly `name: string`, readonly `type: CodamaTypeNode` · [solana-idl.ts:81–85](../../../../../packages/vibestack/src/targets/solana-idl.ts#L81-L85)
- **`CodamaErrorNode`** *(interface)* — readonly `kind?: "errorNode"`, readonly `name: string`, readonly `code: number`, readonly `message?: string` · [solana-idl.ts:87–92](../../../../../packages/vibestack/src/targets/solana-idl.ts#L87-L92)
- **`CodamaProgramNode`** *(interface)* — readonly `kind?: "programNode"`, readonly `name: string`, readonly `publicKey?: string`, readonly `instructions: readonly CodamaInstructionNode[]`, readonly `accounts: readonly CodamaAccountNode[]`, readonly `definedTypes: readonly CodamaDefinedTypeNode[]`, readonly `errors: readonly CodamaErrorNode[]` · [solana-idl.ts:94–102](../../../../../packages/vibestack/src/targets/solana-idl.ts#L94-L102)
- **`CodamaRootNode`** *(interface)* — readonly `kind: "rootNode"`, readonly `standard?: string`, readonly `version?: string`, readonly `program: CodamaProgramNode` · [solana-idl.ts:104–109](../../../../../packages/vibestack/src/targets/solana-idl.ts#L104-L109)
- **`CodamaParityOptions`** *(interface)* — readonly `unmodeledInstructions?: ReadonlySet<string> | readonly string[]`, readonly `allowOptionalSigner?: boolean`, readonly `sdkHash?: string`, readonly `sdkDir?: string` · [solana-idl.ts:111–116](../../../../../packages/vibestack/src/targets/solana-idl.ts#L111-L116)
- **`ScalarSolanaExpectation`** *(type)* — { readonly kind: "int"; readonly format: string } | { readonly kind: "pubkey" } | { readonly kind: "bytes" } | { readonly kind: "unbounded-int"; readonly label: string } | { readonly kind: "bool" } | { readonly kind: "str" } · [solana-idl.ts:472–478](../../../../../packages/vibestack/src/targets/solana-idl.ts#L472-L478)

## Behavior

### `SOLANA_INT_FORMATS`

*Returns `Readonly<Record<string, string>>`.*

Sets `SOLANA_INT_FORMATS` to `{ U8: "u8", I8: "i8", U16: "u16", I16: "i16", U32: "u32", I32: "i32", U64: "u64", I…`.

*Source: [solana-idl.ts:118–129](../../../../../packages/vibestack/src/targets/solana-idl.ts#L118-L129)*

### `PUBKEY_ALIASES`

*Returns `Set<string>`.*

Sets `PUBKEY_ALIASES` to `new Set(["Pubkey", "PublicKey", "Address"])`.

*Source: [solana-idl.ts:131](../../../../../packages/vibestack/src/targets/solana-idl.ts#L131)*

### `BYTES_ALIASES`

*Returns `Set<string>`.*

Sets `BYTES_ALIASES` to `new Set(["Bytes", "Bytes32", "Bytes64"])`.

*Source: [solana-idl.ts:132](../../../../../packages/vibestack/src/targets/solana-idl.ts#L132)*

### `normalizeName(name)`

*Takes `name` (`string`); returns `string`.*

Sets `stripped` to `name.slice(5)` when `name` starts with `"step_"`, otherwise `name`, then returns the result of `stripped .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2") .replace(/([a-z0-9])([A-Z])/g, "$1_…`.

*Source: [solana-idl.ts:134–142](../../../../../packages/vibestack/src/targets/solana-idl.ts#L134-L142)*

### `isObject(v)`

*Takes `v`; returns `boolean`.*

Returns `typeof v === "object" && v !== null && !Array.isArray(v)`.

*Source: [solana-idl.ts:144–146](../../../../../packages/vibestack/src/targets/solana-idl.ts#L144-L146)*

### `normalizeAnchorStructFields(rawFields)`

*Takes `rawFields`; returns `CodamaStructFieldNode[]`.*

Returns `Array.isArray(rawFields) ? rawFields.filter(isObject).map((f) => ({ kind: "structFieldTyp…`.

*Source: [solana-idl.ts:148–156](../../../../../packages/vibestack/src/targets/solana-idl.ts#L148-L156)*

### `normalizeAnchorEnumVariants(rawVariants)`

*Takes `rawVariants`; returns `CodamaEnumVariantNode[]`.*

Returns `Array.isArray(rawVariants) ? rawVariants.filter(isObject).map((v) => ({ name: String(v.na…`.

*Source: [solana-idl.ts:158–167](../../../../../packages/vibestack/src/targets/solana-idl.ts#L158-L167)*

### `collectQuintErrorVariants(ir)`

*Takes `ir` (`ModuleIR`); returns `readonly { readonly base: string; readonly variant: string; }[]`.*

- Sets `out` to `[]`.
- **For each `def` in `ir.localTypedefs`:**
  - Sets `base` to `def.base ?? def.name`.
  - If `!/(?:Error|Refusal)$/.test(base)`, skips to the next iteration.
  - Calls `ir.types.resolve(def.type)` (as `resolved`).
  - If `resolved.kind` is not "sum", skips to the next iteration.
  - **For each `v` in `ir.types.fields(resolved)`:**
    - Appends `{ base, variant: v.fieldName }` to `out`.
- Returns `out`.

*Source: [solana-idl.ts:169–179](../../../../../packages/vibestack/src/targets/solana-idl.ts#L169-L179)*

### `normalizeAnchorType(raw)`

*Takes `raw`; returns `CodamaTypeNode`.*

- **If** `raw` is a string:
  - **Branches on `raw`:**
    **When `"bool"`:**
      - Returns `{ kind: "booleanTypeNode" }`.
    **When `"string"`:**
      - Returns `{ kind: "stringTypeNode" }`.
    **When `"bytes"`:**
      - Returns `{ kind: "bytesTypeNode" }`.
    **When `"pubkey"`:**
    **When `"publicKey"`:**
      - Returns `{ kind: "publicKeyTypeNode" }`.
    **When `"u8"`:**
    **When `"i8"`:**
    **When `"u16"`:**
    **When `"i16"`:**
    **When `"u32"`:**
    **When `"i32"`:**
    **When `"u64"`:**
    **When `"i64"`:**
    **When `"u128"`:**
    **When `"i128"`:**
    **When `"f32"`:**
    **When `"f64"`:**
      - Returns `{ kind: "numberTypeNode", format: raw }`.
    **Default:**
      - Returns `{ kind: "definedTypeLinkNode", name: raw }`.
- Returns `{ kind: "unknownTypeNode" }` if `!isObject(raw)`.
- Returns `raw` if `raw.kind` is a string.
- Returns `{ kind: "arrayTypeNode", item: normalizeAnchorType(raw.vec) }` if `"vec" in raw`.
- Returns `{ kind: "optionTypeNode", item: normalizeAnchorType(raw.option ?? raw.coption) }` if `"option" in raw` or `"coption" in raw`.
- **If** `"array" in raw` and `Array.isArray(raw.array)`:
  - Sets `[elem]` to `raw.array`.
  - Returns `elem === "u8" ? { kind: "bytesTypeNode" } : { kind: "arrayTypeNode", item: normalizeAncho…`.
- **If** `"defined" in raw`:
  - Sets `def` to `raw.defined`.
  - Sets `name` to `def` when `def` is a string, otherwise `isObject(def) && typeof def.name === "string" ? def…`.
  - Returns `{ kind: "definedTypeLinkNode", name }`.
- Returns `{ kind: "structTypeNode", fields: normalizeAnchorStructFields(raw.fields) }` if `raw.kind` is "struct" or `Array.isArray(raw.fields)`.
- Returns `{ kind: "enumTypeNode", variants: normalizeAnchorEnumVariants(raw.variants) }` if `raw.kind` is "enum" or `Array.isArray(raw.variants)`.
- Returns `{ kind: "unknownTypeNode" }`.

*Source: [solana-idl.ts:181–228](../../../../../packages/vibestack/src/targets/solana-idl.ts#L181-L228)*

### `flattenAnchorAccounts(rawAccounts)`

*Takes `rawAccounts`; returns `CodamaInstructionAccountNode[]`.*

- Returns `[]` if `!Array.isArray(rawAccounts)`.
- Sets `out` to `[]`.
- **For each `item` in `rawAccounts`:**
  - If `!isObject(item)`, skips to the next iteration.
  - **If** `Array.isArray(item.accounts)`:
    - Appends `...flattenAnchorAccounts(item.accounts)` to `out`.
    - Skips to the next iteration.
  - Sets `rawSigner` to `item.isSigner ?? item.signer`.
  - Sets `isSigner` to `"either"` when `rawSigner` is "either", otherwise `Boolean(rawSigner)`.
  - Calls `Boolean(item.isWritable ?? item.writable ?? item.isMut)` (as `isWritable`).
  - Appends `{ kind: "instructionAccountNode", name: String(item.name ??…` to `out`.
- Returns `out`.

*Source: [solana-idl.ts:230–251](../../../../../packages/vibestack/src/targets/solana-idl.ts#L230-L251)*

### `normalizeAnchorStructDef(rawType)`

*Takes `rawType`; returns `CodamaTypeNode`.*

Returns `{ kind: "structTypeNode", fields: [] }` if `!isObject(rawType)`, returns `{ kind: "structTypeNode", fields: normalizeAnchorStructFields(rawType.fields) }` if `rawType.kind` is "struct", returns `{ kind: "enumTypeNode", variants: normalizeAnchorEnumVariants(rawType.variants) }` if `rawType.kind` is "enum", and returns the result of `normalizeAnchorType(rawType)`.

*Source: [solana-idl.ts:253–262](../../../../../packages/vibestack/src/targets/solana-idl.ts#L253-L262)*

### `normalizeToCodama(idl)`

*Takes `idl`; returns `CodamaRootNode`.*

- Throws `Error` if `!isObject(idl)`.
- **If** `idl.kind` is "rootNode" and `isObject(idl.program)`:
  - Sets `prog` to `idl.program`.
  - Sets `instructions` to `Array.isArray(prog.instructions) ? prog.instructions.filter(isObject).map((ix) => (…`.
  - Sets `accounts` to `Array.isArray(prog.accounts) ? prog.accounts.filter(isObject).map((acc) => ({ kind:…`.
  - Sets `definedTypes` to `Array.isArray(prog.definedTypes) ? prog.definedTypes.filter(isObject).map((dt) => (…`.
  - Sets `errors` to `Array.isArray(prog.errors) ? prog.errors.filter(isObject).map((err) => ({ kind: "er…`.
  - Returns `{ kind: "rootNode", ...(typeof idl.standard === "string" ? { standard: idl.standard } : {…`.
- **If** `Array.isArray(idl.instructions)`:
  - Sets `meta` to `idl.metadata` when `isObject(idl.metadata)`, otherwise `{}`.
  - Calls `String(meta.name ?? idl.name ?? "program")` (as `progName`).
  - Sets `typeMap` to `new Map<string, CodamaTypeNode>()`.
  - Sets `definedTypes` to `[]`.
  - **If** `Array.isArray(idl.types)`:
    - **For each `t` in `idl.types`:**
      - If `!isObject(t)` or `t.name` is not a string, skips to the next iteration.
      - Calls `normalizeAnchorStructDef(t.type)` (as `normalized`).
      - Saves `t.name` in `typeMap`.
      - Appends `{ kind: "definedTypeNode", name: t.name, type: normalized }` to `definedTypes`.
  - Calls `idl.instructions.filter(isObject).map((ix) => ({ kind: "instructionNode", name: String(…` (as `instructions`).
  - Sets `accounts` to `Array.isArray(idl.accounts) ? idl.accounts.filter(isObject).map((acc) => { const na…`.
  - Sets `errors` to `Array.isArray(idl.errors) ? idl.errors.filter(isObject).map((err) => ({ kind: "erro…`.
  - Returns `{ kind: "rootNode", standard: "codama", version: "1.0.0", program: { kind: "programNode",…`.
- Throws `Error`.

*Source: [solana-idl.ts:264–384](../../../../../packages/vibestack/src/targets/solana-idl.ts#L264-L384)*

### `canonicalJson(value)`

*Takes `value`; returns `string`.*

- Returns ``[${value.map(canonicalJson).join(",")}]`` if `Array.isArray(value)`.
- **If** `isObject(value)`:
  - Calls `Object.keys(value).sort()` (as `keys`).
  - Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}``.
- Returns the result of `JSON.stringify(value)`.

*Source: [solana-idl.ts:386–393](../../../../../packages/vibestack/src/targets/solana-idl.ts#L386-L393)*

### `computeIdlHash(idl)`

*Takes `idl`; returns `string`.*

Calls `normalizeToCodama(idl)` (as `normalized`), then returns the result of `createHash("sha256").update(canonicalJson(normalized)).digest("hex")`.

*Source: [solana-idl.ts:395–398](../../../../../packages/vibestack/src/targets/solana-idl.ts#L395-L398)*

### `aliasBaseName(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `string | undefined`.*

Returns `undefined` if `t` is missing or false or `t` is not an object or `t.kind` is not "const", finds the matching item in `ir.typedefs` ((d) => d.name === t.name || d.base === t.name) (as `def`), sets `raw` to `def?.base ?? String(t.name)`, and returns `raw.includes("::") ? raw.split("::").pop() : raw`.

*Source: [solana-idl.ts:400–405](../../../../../packages/vibestack/src/targets/solana-idl.ts#L400-L405)*

### `resolveSolanaIntFormat(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `string | undefined`.*

- Returns `undefined` if `t` is missing or false or `t` is not an object.
- **If** `t.kind` is "const":
  - Calls `aliasBaseName(ir, t)` (as `base`).
  - Returns `SOLANA_INT_FORMATS[base]` if `base` and `SOLANA_INT_FORMATS[base]`.
  - Finds the matching item in `ir.typedefs` ((d) => d.name === t.name || d.base === t.name) (as `def`).
  - If `def`, returns the result of `resolveSolanaIntFormat(ir, def.type)`.
- Calls `ir.types.numericKind(t)` (as `nk`).
- Returns `SOLANA_INT_FORMATS[nk]` if `nk` and `SOLANA_INT_FORMATS[nk]`.
- Returns `undefined`.

*Source: [solana-idl.ts:407–418](../../../../../packages/vibestack/src/targets/solana-idl.ts#L407-L418)*

### `isPubkeyType(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `boolean`.*

- Returns `false` if `t` is missing or false or `t` is not an object or `t.kind` is not "const".
- Calls `aliasBaseName(ir, t)` (as `base`).
- Returns `true` if `base` and `PUBKEY_ALIASES` already contains `base`.
- Finds the matching item in `ir.typedefs` ((d) => d.name === t.name || d.base === t.name) (as `def`).
- Returns `def ? isPubkeyType(ir, def.type) : false`.

*Source: [solana-idl.ts:420–426](../../../../../packages/vibestack/src/targets/solana-idl.ts#L420-L426)*

### `isBytesType(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `boolean`.*

- Returns `false` if `t` is missing or false or `t` is not an object or `t.kind` is not "const".
- Calls `aliasBaseName(ir, t)` (as `base`).
- Returns `true` if `base` and `BYTES_ALIASES` already contains `base`.
- Finds the matching item in `ir.typedefs` ((d) => d.name === t.name || d.base === t.name) (as `def`).
- Returns `def ? isBytesType(ir, def.type) : false`.

*Source: [solana-idl.ts:428–434](../../../../../packages/vibestack/src/targets/solana-idl.ts#L428-L434)*

### `unwrapCodamaType(node, definedTypes, depth?)`

*Takes `node` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and optional `depth` (`number`); returns `CodamaTypeNode`.*

- Returns `node` if `depth` exceeds `12`.
- **If** `node.kind` is "definedTypeLinkNode" and `node.name`:
  - Sets `target` to `definedTypes.get(node.name) ?? definedTypes.get(normalizeName(node.name))`.
  - Returns `target ? unwrapCodamaType(target, definedTypes, depth + 1) : node`.
- If `node.kind` is "sizePrefixTypeNode" or `node.kind` is "fixedSizeTypeNode" and `node.type`, returns the result of `unwrapCodamaType(node.type, definedTypes, depth + 1)`.
- Returns `node`.

*Source: [solana-idl.ts:436–450](../../../../../packages/vibestack/src/targets/solana-idl.ts#L436-L450)*

### `describeCodamaType(node)`

*Takes `node` (`CodamaTypeNode`); returns `string`.*

- Returns `node.format ?? "number"` if `node.kind` is "numberTypeNode".
- Returns `"publicKey"` if `node.kind` is "publicKeyTypeNode".
- Returns `"bool"` if `node.kind` is "booleanTypeNode".
- Returns `"string"` if `node.kind` is "stringTypeNode".
- Returns `"bytes"` if `node.kind` is "bytesTypeNode".
- Returns ``array<${node.item ? describeCodamaType(node.item) : "unknown"}>`` if `node.kind` is "arrayTypeNode".
- Returns `node.name ?? "defined"` if `node.kind` is "definedTypeLinkNode".
- Returns `node.kind`.

*Source: [solana-idl.ts:452–461](../../../../../packages/vibestack/src/targets/solana-idl.ts#L452-L461)*

### `indexDefinedTypes(program)`

*Takes `program` (`CodamaRootNode["program"]`); returns `Map<string, CodamaTypeNode>`.*

- Sets `definedTypes` to `new Map<string, CodamaTypeNode>()`.
- **For each `dt` in `program.definedTypes`:**
  - Saves `dt.name` in `definedTypes`.
  - Saves `normalizeName(dt.name)` in `definedTypes`.
- Returns `definedTypes`.

*Source: [solana-idl.ts:463–470](../../../../../packages/vibestack/src/targets/solana-idl.ts#L463-L470)*

### `checkScalarCodamaParity(expected, actual, subject, unboundedCode, mismatchCode, issues)`

*Takes `expected` (`ScalarSolanaExpectation`), `actual` (`CodamaTypeNode`), `subject` (`string`), `unboundedCode` (`"arg-unbounded-int" | "account-unbounded-int"`), `mismatchCode` (`"arg-type-mismatch" | "account-field-type-mismatch"`), and `issues` (`CodamaParityIssue[]`).*

- Sets `mismatch` to `(expectedDesc: string) => { issues.push({ code: mismatchCode, severity: "error", su…`.
- **Branches on `expected.kind`:**
  **When `"int"`:**
    - If `actual.kind` is not "numberTypeNode" or `actual.format` is not `expected.format`, calls `mismatch(expected.format)`.
    - Returns.
  **When `"pubkey"`:**
    - If `actual.kind` is not "publicKeyTypeNode", calls `mismatch("Pubkey (publicKeyTypeNode)")`.
    - Returns.
  **When `"bytes"`:**
    - If `actual.kind` is not "bytesTypeNode" and `!(actual.kind === "arrayTypeNode" && actual.item?.format === "u8")`, calls `mismatch("Bytes (bytesTypeNode)")`.
    - Returns.
  **When `"unbounded-int"`:**
    - Appends `{ code: unboundedCode, severity: "error", subject, message:…` to `issues`.
    - Returns.
  **When `"bool"`:**
    - If `actual.kind` is not "booleanTypeNode", calls `mismatch("bool")`.
    - Returns.
  **When `"str"`:**
    - If `actual.kind` is not "stringTypeNode", calls `mismatch("str (stringTypeNode)")`.
    - Returns.

*Source: [solana-idl.ts:480–523](../../../../../packages/vibestack/src/targets/solana-idl.ts#L480-L523)*

### `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`

*Takes `actual` (`CodamaTypeNode`), `subject` (`string`), `mismatchCode` (`"arg-type-mismatch" | "account-field-type-mismatch"`), and `issues` (`CodamaParityIssue[]`); returns `CodamaTypeNode | undefined`.*

Returns `actual.item` if `actual.kind` is "arrayTypeNode" and `actual.item`, appends `{ code: mismatchCode, severity: "error", subject, message: …` to `issues`, and returns `undefined`.

*Source: [solana-idl.ts:525–539](../../../../../packages/vibestack/src/targets/solana-idl.ts#L525-L539)*

### `resolveAccountFieldsOrReport(accountName, idlAcc, definedTypes, issues)`

*Takes `accountName` (`string`), `idlAcc` (`CodamaAccountNode | undefined`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and `issues` (`CodamaParityIssue[]`); returns `{ readonly idlAcc: CodamaAccountNode; readonly fields: Map<string, CodamaStructFieldNode>; } | undefined`.*

- **If** `idlAcc` is missing or false:
  - Appends `{ code: "account-missing", severity: "error", subject: acco…` to `issues`.
  - Returns `undefined`.
- Calls `unwrapCodamaType(idlAcc.data, definedTypes)` (as `dataStruct`).
- Sets `fields` to `new Map((dataStruct.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
- Returns `{ idlAcc, fields }`.

*Source: [solana-idl.ts:541–559](../../../../../packages/vibestack/src/targets/solana-idl.ts#L541-L559)*

### `checkTypeParity(ir, quintType, codamaNode, definedTypes, subject, unboundedCode, mismatchCode, issues)`

*Takes `ir` (`ModuleIR`), `quintType` (`Json`), `codamaNode` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), `subject` (`string`), `unboundedCode` (`"arg-unbounded-int" | "account-unbounded-int"`), `mismatchCode` (`"arg-type-mismatch" | "account-field-type-mismatch"`), and `issues` (`CodamaParityIssue[]`).*

- Calls `unwrapCodamaType(codamaNode, definedTypes)` (as `actual`).
- Calls `resolveSolanaIntFormat(ir, quintType)` (as `intFmt`).
- If `intFmt`, returns the result of `checkScalarCodamaParity({ kind: "int", format: intFmt }, actual, subject, unboundedCode…`.
- If `isPubkeyType(ir, quintType)`, returns the result of `checkScalarCodamaParity({ kind: "pubkey" }, actual, subject, unboundedCode, mismatchCod…`.
- If `isBytesType(ir, quintType)`, returns the result of `checkScalarCodamaParity({ kind: "bytes" }, actual, subject, unboundedCode, mismatchCode…`.
- Calls `ir.types.resolve(quintType)` (as `resolved`).
- If `resolved.kind` is "int", returns the result of `checkScalarCodamaParity({ kind: "unbounded-int", label: ir.types.numericKind(quintType)…`.
- If `resolved.kind` is "bool", returns the result of `checkScalarCodamaParity({ kind: "bool" }, actual, subject, unboundedCode, mismatchCode,…`.
- If `resolved.kind` is "str", returns the result of `checkScalarCodamaParity({ kind: "str" }, actual, subject, unboundedCode, mismatchCode, …`.
- **If** `resolved.kind` is "list" or `resolved.kind` is "set":
  - Calls `checkCodamaArrayNode(actual, subject, mismatchCode, issues)` (as `item`).
  - If `item`, calls `checkTypeParity(ir, resolved.elem, item, definedTypes, `${subject}[]`, unboundedCode, m…`.
  - Returns.
- **If** `resolved.kind` is "rec":
  - **If** `actual.kind` is not "structTypeNode":
    - Appends `{ code: mismatchCode, severity: "error", subject, message: …` to `issues`.
    - Returns.
  - Sets `idlFields` to `new Map((actual.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
  - **For each `qf` in `ir.types.fields(resolved)`:**
    - Calls `idlFields.get(normalizeName(qf.fieldName))` (as `match`).
    - **If** `match` is missing or false:
      - Appends `{ code: mismatchCode, severity: "error", subject: `${subjec…` to `issues`.
    - **Otherwise:**
      - Calls `checkTypeParity(ir, qf.fieldType, match.type, definedTypes, `${subject}.${qf.fieldName}…`.
  - Returns.
- **If** `resolved.kind` is "sum":
  - **If** `actual.kind` is not "enumTypeNode":
    - Appends `{ code: mismatchCode, severity: "error", subject, message: …` to `issues`.
    - Returns.
  - Sets `idlVariants` to `new Set((actual.variants ?? []).map((v) => normalizeName(v.name)))`.
  - **For each `qv` in `ir.types.fields(resolved)`:**
    - If `!idlVariants.has(normalizeName(qv.fieldName))`, appends `{ code: mismatchCode, severity: "error", subject: `${subjec…` to `issues`.

*Source: [solana-idl.ts:561–636](../../../../../packages/vibestack/src/targets/solana-idl.ts#L561-L636)*

### `readRecordedSdkHash(sdkDir)`

*Takes `sdkDir` (`string`); returns `string | undefined`.*

- **For each `name` in `[".vibestack-idl-hash", "codama.hash", ".idl-hash"]`:**
  - Calls `path.join(sdkDir, name)` (as `file`).
  - **If** `fs.existsSync(file)`:
    - Calls `fs.readFileSync(file, "utf8").trim()` (as `text`).
    - Returns `text` if `text`.
- **For each `name` in `["index.ts", "index.js"]`:**
  - Calls `path.join(sdkDir, name)` (as `file`).
  - If `!fs.existsSync(file)`, skips to the next iteration.
  - Calls `fs.readFileSync(file, "utf8").match(/vibestack-idl-hash:\s*([0-9a-f]{64})/i)` (as `match`).
  - Returns `match[1]` if `match?.[1]`.
- Returns `undefined`.

*Source: [solana-idl.ts:638–653](../../../../../packages/vibestack/src/targets/solana-idl.ts#L638-L653)*

### `checkCodamaSdkHash(idl, opts)`

*Takes `idl` and `opts` (`{ readonly sdkHash?: string; readonly sdkDir?: string; read…`); returns `CodamaParityIssue | undefined`.*

- Returns `undefined` if `opts.sdkHash` is missing and `opts.sdkDir` is missing.
- Calls `computeIdlHash(idl)` (as `expectedHash`).
- Sets `actualHash` to `opts.sdkHash ?? (opts.sdkDir ? readRecordedSdkHash(opts.sdkDir) : undefined)`.
- Returns `{ code: "sdk-stale", severity: "error", subject: opts.sdkDir ?? opts.subject, message: `C…` if `actualHash` is missing or false or `actualHash` is not `expectedHash`.
- Returns `undefined`.

*Source: [solana-idl.ts:655–671](../../../../../packages/vibestack/src/targets/solana-idl.ts#L655-L671)*

### `declaredRec(ir, t0)`

*Takes `ir` (`ModuleIR`) and `t0` (`Json`).*

Calls `ir.types.resolve(t0)` (as `resolved`), returns `resolved` if `resolved.kind` is not "rec", sets `decl` to `ir.types.typedef(t0.name)` when `t0.kind` is "const", otherwise `ir.types.named(t0, "rec")`, and returns `decl ? ir.types.resolve(decl.type) : resolved`.

*Source: [solana-idl.ts:673–678](../../../../../packages/vibestack/src/targets/solana-idl.ts#L673-L678)*

### `checkAccountsParity(ir, program, definedTypes, issues)`

*Takes `ir` (`ModuleIR`), `program` (`CodamaProgramNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and `issues` (`CodamaParityIssue[]`).*

- Returns if `ir.roles.stateType` is missing or false.
- Calls `declaredRec(ir, ir.roles.stateType)` (as `resolvedState`).
- Returns if `resolvedState.kind` is not "rec".
- Sets `accountsByNorm` to `new Map<string, CodamaAccountNode>()`.
- **For each `acc` in `program.accounts`:**
  - Saves `normalizeName(acc.name)` in `accountsByNorm`.
- Sets `accountSpecs` to `[]`.
- **For each `field` in `ir.types.fields(resolvedState)`:**
  - Calls `ir.types.resolve(field.fieldType)` (as `fResolved`).
  - **If** `fResolved.kind` is "fun":
    - Calls `declaredRec(ir, fResolved.res)` (as `valResolved`).
    - **If** `valResolved.kind` is "rec":
      - Sets `named` to `ir.types.typedef(fResolved.res.name)` when `fResolved.res.kind` is "const", otherwise `ir.types.na…`.
      - Appends `{ name: named?.base ?? named?.name ?? field.fieldName, reco…` to `accountSpecs`.
- If `accountSpecs.length` is missing or false and `program.accounts.length` is `1`, appends `{ name: program.accounts[0].name, record: resolvedState }` to `accountSpecs`.
- **For each `specAcc` in `accountSpecs`:**
  - Calls `normalizeName(specAcc.name)` (as `normAcc`).
  - Sets `idlAcc` to `accountsByNorm.get(normAcc) ?? (program.accounts.length === 1 ? program.accounts[0]…`.
  - Calls `resolveAccountFieldsOrReport(specAcc.name, idlAcc, definedTypes, issues)` (as `matchedAcc`).
  - If `matchedAcc` is missing or false, skips to the next iteration.
  - Sets `{ idlAcc: resolvedAcc, fields: idlField…` to `matchedAcc`.
  - **For each `qf` in `ir.types.fields(specAcc.record)`:**
    - Calls `normalizeName(qf.fieldName)` (as `fNorm`).
    - Calls `idlFields.get(fNorm)` (as `idlField`).
    - **If** `idlField` is missing or false:
      - Appends `{ code: "account-field-missing", severity: "error", subject…` to `issues`.
      - Skips to the next iteration.
    - Calls `checkTypeParity( ir, qf.fieldType, idlField.type, definedTypes, `${specAcc.name}.${qf.f…`.

*Source: [solana-idl.ts:680–745](../../../../../packages/vibestack/src/targets/solana-idl.ts#L680-L745)*

### `checkErrorsParity(ir, program, issues)`

*Takes `ir` (`ModuleIR`), `program` (`CodamaProgramNode`), and `issues` (`CodamaParityIssue[]`).*

- Sets `idlErrors` to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
- **For each `t` in `ir.roles.transitions`:**
  - If `t.guard` is missing or false, skips to the next iteration.
  - Calls `normalizeName(t.guard)` (as `guardNorm`).
  - Calls `guardNorm.replace(/^can_/, "")` (as `strippedGuard`).
  - Sets `candidates` to `[ guardNorm, `${guardNorm}_failed`, strippedGuard, `${strippedGuard}_failed`, `${st…`.
  - If `!candidates.some((c) => idlErrors.has(c))`, appends `{ code: "error-missing", severity: "error", subject: t.guar…` to `issues`.
- **For each `{ base, variant }` in `collectQuintErrorVariants(ir)`:**
  - If `!idlErrors.has(normalizeName(variant))`, appends `{ code: "error-missing", severity: "error", subject: `${bas…` to `issues`.

*Source: [solana-idl.ts:747–781](../../../../../packages/vibestack/src/targets/solana-idl.ts#L747-L781)*

### `validateCodamaParity(ir, idl, options?)`

*Takes `ir` (`ModuleIR`), `idl`, and optional `options` (`CodamaParityOptions`); returns `CodamaParityIssue[]`.*

- Sets `root` to `undefined`.
- Tries to updates `root = normalizeToCodama(idl)`; if that fails, returns `[{ code: "invalid-idl", severity: "error", subject: ir.name, message: error instanceof Er…`.
- Sets `issues` to `[]`.
- Sets `program` to `root.program`.
- Calls `indexDefinedTypes(program)` (as `definedTypes`).
- Sets `unmodeled` to `new Set( [...(options.unmodeledInstructions ?? [])].map((n) => normalizeName(n)), )`.
- Sets `ixByNorm` to `new Map<string, CodamaInstructionNode>()`.
- **For each `ix` in `program.instructions`:**
  - Saves `normalizeName(ix.name)` in `ixByNorm`.
- Sets `matchedIxs` to `new Set<string>()`.
- **For each `t` in `ir.roles.transitions`:**
  - Calls `normalizeName(t.name)` (as `tNorm`).
  - Calls `ixByNorm.get(tNorm)` (as `ix`).
  - **If** `ix` is missing or false:
    - Appends `{ code: "instruction-missing", severity: "error", subject: …` to `issues`.
    - Skips to the next iteration.
  - Calls `matchedIxs.add(tNorm)`.
  - Calls `t.params.some((p) => p.name === SENDER)` (as `hasSender`).
  - **If** `hasSender`:
    - Calls `ix.accounts.some((acc) => acc.isSigner === true)` (as `hasRequiredSigner`).
    - **If** `hasRequiredSigner` is missing or false:
      - Calls `ix.accounts.some((acc) => acc.isSigner === "either")` (as `hasOptionalSigner`).
      - **If** `hasOptionalSigner` and `options.allowOptionalSigner` is missing or false:
        - Appends `{ code: "signer-ambiguous", severity: "error", subject: t.n…` to `issues`.
      - **Otherwise:**
        - If `hasOptionalSigner` is missing or false, appends `{ code: "signer-missing", severity: "error", subject: t.nam…` to `issues`.
  - Sets `ixAccountNames` to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
  - Sets `ixArgsByNorm` to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
  - Sets `matchedArgs` to `new Set<string>()`.
  - **For each `p` in `t.params`:**
    - If `p.name` is `SENDER`, skips to the next iteration.
    - Calls `normalizeName(p.name)` (as `pNorm`).
    - Calls `ixArgsByNorm.get(pNorm)` (as `idlArg`).
    - **If** `idlArg` is missing or false:
      - If `isPubkeyType(ir, p.type)` and `ixAccountNames` already contains `pNorm`, skips to the next iteration.
      - Calls `ir.types.resolve(p.type)` (as `resolved`).
      - If `resolved.kind` is "int" and `!resolveSolanaIntFormat(ir, p.type)`, appends `{ code: "arg-unbounded-int", severity: "error", subject: `$…` to `issues`.
      - Appends `{ code: "arg-missing", severity: "error", subject: `${t.nam…` to `issues`.
      - Skips to the next iteration.
    - Calls `matchedArgs.add(pNorm)`.
    - Calls `checkTypeParity( ir, p.type, idlArg.type, definedTypes, `${t.name}.${p.name}`, "arg-unb…`.
  - **For each `[argNorm, idlArg]` in `ixArgsByNorm`:**
    - If `matchedArgs` does not contain `argNorm` and `argNorm` is not "discriminator", appends `{ code: "arg-extra", severity: "error", subject: `${ix.name…` to `issues`.
- **For each `[ixNorm, ix]` in `ixByNorm`:**
  - If `matchedIxs` does not contain `ixNorm` and `unmodeled` does not contain `ixNorm`, appends `{ code: "instruction-undocumented", severity: "error", subj…` to `issues`.
- Calls `checkAccountsParity(ir, program, definedTypes, issues)`.
- Calls `checkErrorsParity(ir, program, issues)`.
- Calls `checkCodamaSdkHash(root, { sdkHash: options.sdkHash, sdkDir: options.sdkDir, subject: i…` (as `sdkIssue`).
- If `sdkIssue`, appends `sdkIssue` to `issues`.
- Returns `issues`.

*Source: [solana-idl.ts:783–924](../../../../../packages/vibestack/src/targets/solana-idl.ts#L783-L924)*
