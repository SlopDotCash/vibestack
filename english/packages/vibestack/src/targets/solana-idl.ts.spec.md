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

Sets the solana int formats (`SOLANA_INT_FORMATS`) to `{ U8: "u8", I8: "i8", U16: "u16", I16: "i16", U32: "u32", I32: "i32", U64: "u64", I…`.

*Source: [solana-idl.ts:118–129](../../../../../packages/vibestack/src/targets/solana-idl.ts#L118-L129)*

### `PUBKEY_ALIASES`

*Returns `Set<string>`.*

Sets the pubkey aliases (`PUBKEY_ALIASES`) to `new Set(["Pubkey", "PublicKey", "Address"])`.

*Source: [solana-idl.ts:131](../../../../../packages/vibestack/src/targets/solana-idl.ts#L131)*

### `BYTES_ALIASES`

*Returns `Set<string>`.*

Sets the bytes aliases (`BYTES_ALIASES`) to `new Set(["Bytes", "Bytes32", "Bytes64"])`.

*Source: [solana-idl.ts:132](../../../../../packages/vibestack/src/targets/solana-idl.ts#L132)*

### `normalizeName(name)`

*Takes `name` (`string`); returns `string`.*

Sets the stripped to `name.slice(5)` when the name starts with "step_", otherwise the name, then delegates to `stripped .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2") .replace(/([a-z0-9])([A-Z])/g, "$1_…`.

*Source: [solana-idl.ts:134–142](../../../../../packages/vibestack/src/targets/solana-idl.ts#L134-L142)*

### `isObject(v)`

*Takes `v`; returns `boolean`.*

Returns whether the v is an object and the v is set and `!Array.isArray(v)`.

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

- Sets the out to an empty list.
- Walks through each def in the ir's local typedefs:
  - Sets the base to `def.base ?? def.name`.
  - When `/(?:Error|Refusal)$/.test(base)`:
    - Calls `ir.types.resolve(def.type)`.
    - When the resolved is a sum:
      - Walks through each v in `ir.types.fields(resolved)`:
        - Appends `{ base, variant: v.fieldName }` to the out.
- Returns the out.

*Source: [solana-idl.ts:169–179](../../../../../packages/vibestack/src/targets/solana-idl.ts#L169-L179)*

### `normalizeAnchorType(raw)`

*Takes `raw`; returns `CodamaTypeNode`.*

- When the raw is a string:
  - Branches on the raw:
    When `"bool"`:
      - Returns `{ kind: "booleanTypeNode" }`.
    When `"string"`:
      - Returns `{ kind: "stringTypeNode" }`.
    When `"bytes"`:
      - Returns `{ kind: "bytesTypeNode" }`.
    When `"pubkey"`:
    When `"publicKey"`:
      - Returns `{ kind: "publicKeyTypeNode" }`.
    When `"u8"`:
    When `"i8"`:
    When `"u16"`:
    When `"i16"`:
    When `"u32"`:
    When `"i32"`:
    When `"u64"`:
    When `"i64"`:
    When `"u128"`:
    When `"i128"`:
    When `"f32"`:
    When `"f64"`:
      - Returns `{ kind: "numberTypeNode", format: raw }`.
    Default:
      - Returns `{ kind: "definedTypeLinkNode", name: raw }`.
- Returns `{ kind: "unknownTypeNode" }` if `!isObject(raw)`.
- Returns the raw if the raw's kind is a string.
- Returns `{ kind: "arrayTypeNode", item: normalizeAnchorType(raw.vec) }` if `"vec" in raw`.
- Returns `{ kind: "optionTypeNode", item: normalizeAnchorType(raw.option ?? raw.coption) }` if `"option" in raw` or `"coption" in raw`.
- When `"array" in raw` and `Array.isArray(raw.array)`:
  - Sets `[elem]` to the raw's array.
  - Returns whether the element is `"u8" ? { kind: "bytesTypeNode" } : { kind: "arrayTypeNode", item: normalizeAncho…`.
- When `"defined" in raw`:
  - Sets the def to the raw's defined.
  - Sets the name to the def when the def is a string, otherwise whether `isObject(def)` and `typeof def.name` is `"string" ? def…`.
  - Returns `{ kind: "definedTypeLinkNode", name }`.
- Returns `{ kind: "structTypeNode", fields: normalizeAnchorStructFields(raw.fields) }` if the raw is a struct or `Array.isArray(raw.fields)`.
- Returns `{ kind: "enumTypeNode", variants: normalizeAnchorEnumVariants(raw.variants) }` when the raw is an enum or `Array.isArray(raw.variants)`, otherwise returns `{ kind: "unknownTypeNode" }`.

*Source: [solana-idl.ts:181–228](../../../../../packages/vibestack/src/targets/solana-idl.ts#L181-L228)*

### `flattenAnchorAccounts(rawAccounts)`

*Takes `rawAccounts`; returns `CodamaInstructionAccountNode[]`.*

- Returns an empty list if `!Array.isArray(rawAccounts)`.
- Sets the out to an empty list.
- Walks through each item in the raw accounts:
  - When `isObject(item)`:
    - When `Array.isArray(item.accounts)`:
      - Appends `...flattenAnchorAccounts(item.accounts)` to the out.
      - Skips to the next iteration.
    - Sets the raw signer to `item.isSigner ?? item.signer`.
    - Sets the is signer to "either" when the raw signer is "either", otherwise `Boolean(rawSigner)`.
    - Calls `Boolean(item.isWritable ?? item.writable ?? item.isMut)`.
    - Appends `{ kind: "instructionAccountNode", name: String(item.name ??…` to the out.
- Returns the out.

*Source: [solana-idl.ts:230–251](../../../../../packages/vibestack/src/targets/solana-idl.ts#L230-L251)*

### `normalizeAnchorStructDef(rawType)`

*Takes `rawType`; returns `CodamaTypeNode`.*

Returns `{ kind: "structTypeNode", fields: [] }` if `!isObject(rawType)`, returns `{ kind: "structTypeNode", fields: normalizeAnchorStructFields(rawType.fields) }` if the raw type is a struct, returns `{ kind: "enumTypeNode", variants: normalizeAnchorEnumVariants(rawType.variants) }` if the raw type is an enum, and delegates to `normalizeAnchorType(rawType)`.

*Source: [solana-idl.ts:253–262](../../../../../packages/vibestack/src/targets/solana-idl.ts#L253-L262)*

### `normalizeToCodama(idl)`

*Takes `idl`; returns `CodamaRootNode`.*

- Throws an error if `!isObject(idl)`.
- When the idl is a rootNode and `isObject(idl.program)`:
  - Sets the prog to the idl's program.
  - Sets the instructions to `Array.isArray(prog.instructions) ? prog.instructions.filter(isObject).map((ix) => (…`.
  - Sets the accounts to `Array.isArray(prog.accounts) ? prog.accounts.filter(isObject).map((acc) => ({ kind:…`.
  - Sets the defined types to `Array.isArray(prog.definedTypes) ? prog.definedTypes.filter(isObject).map((dt) => (…`.
  - Sets the errors to `Array.isArray(prog.errors) ? prog.errors.filter(isObject).map((err) => ({ kind: "er…`.
  - Returns whether `{ kind: "rootNode", ...(typeof idl.standard` is `"string" ? { standard: idl.standard } : {…`.
- When `Array.isArray(idl.instructions)`:
  - Sets the metadata to the idl's metadata when `isObject(idl.metadata)`, otherwise an empty object.
  - Calls `String(meta.name ?? idl.name ?? "program")`.
  - Sets the type map to whether `new Map<string, CodamaTypeNode>()`.
  - Sets the defined types to an empty list.
  - When `Array.isArray(idl.types)`:
    - Walks through each t in the idl's types:
      - When `isObject(t)` or its name is not a string:
        - Calls `normalizeAnchorStructDef(t.type)`.
        - Saves its name in the type map.
        - Appends `{ kind: "definedTypeNode", name: t.name, type: normalized }` to the defined types.
  - Calls `idl.instructions.filter(isObject).map((ix) => ({ kind: "instructionNode", name: String(…`.
  - Sets the accounts to `Array.isArray(idl.accounts) ? idl.accounts.filter(isObject).map((acc) => { const na…`.
  - Sets the errors to `Array.isArray(idl.errors) ? idl.errors.filter(isObject).map((err) => ({ kind: "erro…`.
  - Returns `{ kind: "rootNode", standard: "codama", version: "1.0.0", program: { kind: "programNode",…`.
- Throws an error.

*Source: [solana-idl.ts:264–384](../../../../../packages/vibestack/src/targets/solana-idl.ts#L264-L384)*

### `canonicalJson(value)`

*Takes `value`; returns `string`.*

- Returns ``[${value.map(canonicalJson).join(",")}]`` if `Array.isArray(value)`.
- When `isObject(value)`:
  - Calls `Object.keys(value).sort()`.
  - Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}``.
- Delegates to `JSON.stringify(value)`.

*Source: [solana-idl.ts:386–393](../../../../../packages/vibestack/src/targets/solana-idl.ts#L386-L393)*

### `computeIdlHash(idl)`

*Takes `idl`; returns `string`.*

Calls `normalizeToCodama(idl)`, then delegates to `createHash("sha256").update(canonicalJson(normalized)).digest("hex")`.

*Source: [solana-idl.ts:395–398](../../../../../packages/vibestack/src/targets/solana-idl.ts#L395-L398)*

### `aliasBaseName(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `string | undefined`.*

Returns nothing (`undefined`) if the t is missing or the t is not an object or the t is not a const, finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`, sets the raw to `def?.base ?? String(t.name)`, and returns `raw.includes("::") ? raw.split("::").pop() : raw`.

*Source: [solana-idl.ts:400–405](../../../../../packages/vibestack/src/targets/solana-idl.ts#L400-L405)*

### `resolveSolanaIntFormat(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the t is missing or the t is not an object.
- When the t is a const:
  - Calls `aliasBaseName(ir, t)`.
  - Returns the entry for the base in SOLANA_INT_FORMATS if the base exists and `SOLANA_INT_FORMATS[base]`.
  - Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
  - If the def exists, delegates to `resolveSolanaIntFormat(ir, def.type)`.
- Calls `ir.types.numericKind(t)`.
- Returns the entry for the nk in SOLANA_INT_FORMATS when the nk exists and `SOLANA_INT_FORMATS[nk]`, otherwise returns nothing (`undefined`).

*Source: [solana-idl.ts:407–418](../../../../../packages/vibestack/src/targets/solana-idl.ts#L407-L418)*

### `isPubkeyType(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `boolean`.*

- Returns false if the t is missing or the t is not an object or the t is not a const.
- Calls `aliasBaseName(ir, t)`.
- Returns true if the base exists and the pubkey aliases (`PUBKEY_ALIASES`) already contains the base.
- Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
- Returns `def ? isPubkeyType(ir, def.type) : false`.

*Source: [solana-idl.ts:420–426](../../../../../packages/vibestack/src/targets/solana-idl.ts#L420-L426)*

### `isBytesType(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns `boolean`.*

- Returns false if the t is missing or the t is not an object or the t is not a const.
- Calls `aliasBaseName(ir, t)`.
- Returns true if the base exists and the bytes aliases (`BYTES_ALIASES`) already contains the base.
- Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
- Returns `def ? isBytesType(ir, def.type) : false`.

*Source: [solana-idl.ts:428–434](../../../../../packages/vibestack/src/targets/solana-idl.ts#L428-L434)*

### `unwrapCodamaType(node, definedTypes, depth?)`

*Takes `node` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and optional `depth` (`number`); returns `CodamaTypeNode`.*

- Returns the node if the depth exceeds 12.
- When the node is a definedTypeLinkNode and `node.name`:
  - Sets the target to `definedTypes.get(node.name) ?? definedTypes.get(normalizeName(node.name))`.
  - Returns `target ? unwrapCodamaType(target, definedTypes, depth + 1) : node`.
- If the node is a sizePrefixTypeNode or the node is a fixedSizeTypeNode and `node.type`, delegates to `unwrapCodamaType(node.type, definedTypes, depth + 1)`.
- Returns the node.

*Source: [solana-idl.ts:436–450](../../../../../packages/vibestack/src/targets/solana-idl.ts#L436-L450)*

### `describeCodamaType(node)`

*Takes `node` (`CodamaTypeNode`); returns `string`.*

- Returns node.format ?? "number if the node is a numberTypeNode.
- Returns "publicKey" if the node is a publicKeyTypeNode.
- Returns "bool" if the node is a booleanTypeNode.
- Returns "string" if the node is a stringTypeNode.
- Returns "bytes" if the node is a bytesTypeNode.
- Returns whether ``array<${node.item ? describeCodamaType(node.item) : "unknown"}>`` if the node is an arrayTypeNode.
- Returns node.name ?? "defined when the node is a definedTypeLinkNode, otherwise returns the node's kind.

*Source: [solana-idl.ts:452–461](../../../../../packages/vibestack/src/targets/solana-idl.ts#L452-L461)*

### `indexDefinedTypes(program)`

*Takes `program` (`CodamaRootNode["program"]`); returns `Map<string, CodamaTypeNode>`.*

- Sets the defined types to whether `new Map<string, CodamaTypeNode>()`.
- Walks through each dt in the program's defined types:
  - Saves its name in the defined types.
  - Saves `normalizeName(dt.name)` in the defined types.
- Returns the defined types.

*Source: [solana-idl.ts:463–470](../../../../../packages/vibestack/src/targets/solana-idl.ts#L463-L470)*

### `checkScalarCodamaParity(expected, actual, subject, unboundedCode, mismatchCode, issues)`

*Takes `expected` (`ScalarSolanaExpectation`), `actual` (`CodamaTypeNode`), `subject` (`string`), `unboundedCode` (`"arg-unbounded-int" | "account-unbounded-int"`), `mismatchCode` (`"arg-type-mismatch" | "account-field-type-mismatch"`), and `issues` (`CodamaParityIssue[]`).*

- Sets the mismatch to `(expectedDesc: string) => { issues.push({ code: mismatchCode, severity: "error", su…`.
- Branches on the expected's kind:
  When `"int"`:
    - If the actual is not a numberTypeNode or the actual's format is not the expected's format, calls `mismatch(expected.format)`.
    - Returns.
  When `"pubkey"`:
    - If the actual is not a publicKeyTypeNode, calls `mismatch("Pubkey (publicKeyTypeNode)")`.
    - Returns.
  When `"bytes"`:
    - If the actual is not a bytesTypeNode and `!(actual.kind === "arrayTypeNode" && actual.item?.format === "u8")`, calls `mismatch("Bytes (bytesTypeNode)")`.
    - Returns.
  When `"unbounded-int"`:
    - Appends `{ code: unboundedCode, severity: "error", subject, message:…` to the issues.
    - Returns.
  When `"bool"`:
    - If the actual is not a booleanTypeNode, calls `mismatch("bool")`.
    - Returns.
  When `"str"`:
    - If the actual is not a stringTypeNode, calls `mismatch("str (stringTypeNode)")`.
    - Returns.

*Source: [solana-idl.ts:480–523](../../../../../packages/vibestack/src/targets/solana-idl.ts#L480-L523)*

### `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`

*Takes `actual` (`CodamaTypeNode`), `subject` (`string`), `mismatchCode` (`"arg-type-mismatch" | "account-field-type-mismatch"`), and `issues` (`CodamaParityIssue[]`); returns `CodamaTypeNode | undefined`.*

Returns the actual's item if the actual is an arrayTypeNode and `actual.item`, appends `{ code: mismatchCode, severity: "error", subject, message: …` to the issues, and returns nothing (`undefined`).

*Source: [solana-idl.ts:525–539](../../../../../packages/vibestack/src/targets/solana-idl.ts#L525-L539)*

### `resolveAccountFieldsOrReport(accountName, idlAcc, definedTypes, issues)`

*Takes `accountName` (`string`), `idlAcc` (`CodamaAccountNode | undefined`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and `issues` (`CodamaParityIssue[]`); returns `{ readonly idlAcc: CodamaAccountNode; readonly fields: Map<string, CodamaStructFieldNode>; } | undefined`.*

- When the idl acc is missing:
  - Appends `{ code: "account-missing", severity: "error", subject: acco…` to the issues.
  - Returns nothing (`undefined`).
- Calls `unwrapCodamaType(idlAcc.data, definedTypes)`.
- Sets the fields to `new Map((dataStruct.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
- Returns `idlAcc` and `fields`.

*Source: [solana-idl.ts:541–559](../../../../../packages/vibestack/src/targets/solana-idl.ts#L541-L559)*

### `checkTypeParity(ir, quintType, codamaNode, definedTypes, subject, unboundedCode, mismatchCode, issues)`

*Takes `ir` (`ModuleIR`), `quintType` (`Json`), `codamaNode` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), `subject` (`string`), `unboundedCode` (`"arg-unbounded-int" | "account-unbounded-int"`), `mismatchCode` (`"arg-type-mismatch" | "account-field-type-mismatch"`), and `issues` (`CodamaParityIssue[]`).*

- Calls `unwrapCodamaType(codamaNode, definedTypes)`.
- Calls `resolveSolanaIntFormat(ir, quintType)`.
- If the int fmt exists, delegates to `checkScalarCodamaParity({ kind: "int", format: intFmt }, actual, subject, unboundedCode…`.
- If `isPubkeyType(ir, quintType)`, delegates to `checkScalarCodamaParity({ kind: "pubkey" }, actual, subject, unboundedCode, mismatchCod…`.
- If `isBytesType(ir, quintType)`, delegates to `checkScalarCodamaParity({ kind: "bytes" }, actual, subject, unboundedCode, mismatchCode…`.
- Calls `ir.types.resolve(quintType)`.
- If the resolved is an int, delegates to `checkScalarCodamaParity({ kind: "unbounded-int", label: ir.types.numericKind(quintType)…`.
- If the resolved is a bool, delegates to `checkScalarCodamaParity({ kind: "bool" }, actual, subject, unboundedCode, mismatchCode,…`.
- If the resolved is a str, delegates to `checkScalarCodamaParity({ kind: "str" }, actual, subject, unboundedCode, mismatchCode, …`.
- When the resolved is a list or the resolved is a set:
  - Calls `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`.
  - If the item exists, calls `checkTypeParity(ir, resolved.elem, item, definedTypes, `${subject}[]`, unboundedCode, m…`.
  - Returns.
- When the resolved is a rec:
  - When the actual is not a structTypeNode:
    - Appends `{ code: mismatchCode, severity: "error", subject, message: …` to the issues.
    - Returns.
  - Sets the idl fields to `new Map((actual.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
  - Walks through each qf in `ir.types.fields(resolved)`:
    - Calls `idlFields.get(normalizeName(qf.fieldName))`.
    - When the match is missing:
      - Appends `{ code: mismatchCode, severity: "error", subject: `${subjec…` to the issues.
    - Otherwise:
      - Calls `checkTypeParity(ir, qf.fieldType, match.type, definedTypes, `${subject}.${qf.fieldName}…`.
  - Returns.
- When the resolved is a sum:
  - When the actual is not an enumTypeNode:
    - Appends `{ code: mismatchCode, severity: "error", subject, message: …` to the issues.
    - Returns.
  - Sets the idl variants to `new Set((actual.variants ?? []).map((v) => normalizeName(v.name)))`.
  - Walks through each qv in `ir.types.fields(resolved)`:
    - If `!idlVariants.has(normalizeName(qv.fieldName))`, appends `{ code: mismatchCode, severity: "error", subject: `${subjec…` to the issues.

*Source: [solana-idl.ts:561–636](../../../../../packages/vibestack/src/targets/solana-idl.ts#L561-L636)*

### `readRecordedSdkHash(sdkDir)`

*Takes `sdkDir` (`string`); returns `string | undefined`.*

- Walks through each name in `[".vibestack-idl-hash", "codama.hash", ".idl-hash"]`:
  - Calls `path.join(sdkDir, name)`.
  - When `fs.existsSync(file)`:
    - Calls `fs.readFileSync(file, "utf8").trim()`.
    - Returns the text if the text exists.
- Walks through each name in `["index.ts", "index.js"]`:
  - Calls `path.join(sdkDir, name)`.
  - When `fs.existsSync(file)`:
    - Calls `fs.readFileSync(file, "utf8").match(/vibestack-idl-hash:\s*([0-9a-f]{64})/i)`.
    - Returns `match[1]` if `match?.[1]`.
- Returns nothing (`undefined`).

*Source: [solana-idl.ts:638–653](../../../../../packages/vibestack/src/targets/solana-idl.ts#L638-L653)*

### `checkCodamaSdkHash(idl, opts)`

*Takes `idl` and `opts` (`{ readonly sdkHash?: string; readonly sdkDir?: string; read…`); returns `CodamaParityIssue | undefined`.*

Returns nothing (`undefined`) if the opts' sdk hash is missing and the opts' sdk directory is missing, calls `computeIdlHash(idl)`, sets the actual hash to `opts.sdkHash ?? (opts.sdkDir ? readRecordedSdkHash(opts.sdkDir) : undefined)`, and returns `{ code: "sdk-stale", severity: "error", subject: opts.sdkDir ?? opts.subject, message: `C…` when the actual hash is missing or the actual hash is not the expected hash, otherwise returns nothing (`undefined`).

*Source: [solana-idl.ts:655–671](../../../../../packages/vibestack/src/targets/solana-idl.ts#L655-L671)*

### `declaredRec(ir, t0)`

*Takes `ir` (`ModuleIR`) and `t0` (`Json`).*

Calls `ir.types.resolve(t0)`, returns the resolved if the resolved is not a rec, sets the decl to `ir.types.typedef(t0.name)` when the t0 is a const, otherwise `ir.types.named(t0, "rec")`, and returns `decl ? ir.types.resolve(decl.type) : resolved`.

*Source: [solana-idl.ts:673–678](../../../../../packages/vibestack/src/targets/solana-idl.ts#L673-L678)*

### `checkAccountsParity(ir, program, definedTypes, issues)`

*Takes `ir` (`ModuleIR`), `program` (`CodamaProgramNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and `issues` (`CodamaParityIssue[]`).*

- Returns if the ir's roles state type is missing.
- Calls `declaredRec(ir, ir.roles.stateType)`.
- Returns if the resolved state is not a rec.
- Sets the accounts by norm to whether `new Map<string, CodamaAccountNode>()`.
- Walks through each acc in the program's accounts:
  - Saves `normalizeName(acc.name)` in the accounts by norm.
- Sets the account specs to an empty list.
- Walks through each field in `ir.types.fields(resolvedState)`:
  - Calls `ir.types.resolve(field.fieldType)`.
  - When the f resolved is a fun:
    - Calls `declaredRec(ir, fResolved.res)`.
    - When the value resolved is a rec:
      - Sets the named to `ir.types.typedef(fResolved.res.name)` when the f resolved's response kind is "const", otherwise `ir.types.na…`.
      - Appends `{ name: named?.base ?? named?.name ?? field.fieldName, reco…` to the account specs.
- If the account specs' length is missing and the program's accounts length is 1, appends `{ name: program.accounts[0].name, record: resolvedState }` to the account specs.
- Walks through each spec acc in the account specs:
  - Calls `normalizeName(specAcc.name)`.
  - Sets the idl acc to whether `accountsByNorm.get(normAcc) ?? (program.accounts.length` is `1 ? program.accounts[0]…`.
  - Calls `resolveAccountFieldsOrReport(specAcc.name, idlAcc, definedTypes, issues)`.
  - When the matched acc exists:
    - Sets `{ idlAcc: resolvedAcc, fields: idlField…` to the matched acc.
    - Walks through each qf in `ir.types.fields(specAcc.record)`:
      - Calls `normalizeName(qf.fieldName)`.
      - Looks up the f norm in the idl fields.
      - When the idl field is missing:
        - Appends `{ code: "account-field-missing", severity: "error", subject…` to the issues.
        - Skips to the next iteration.
      - Calls `checkTypeParity( ir, qf.fieldType, idlField.type, definedTypes, `${specAcc.name}.${qf.f…`.

*Source: [solana-idl.ts:680–745](../../../../../packages/vibestack/src/targets/solana-idl.ts#L680-L745)*

### `checkErrorsParity(ir, program, issues)`

*Takes `ir` (`ModuleIR`), `program` (`CodamaProgramNode`), and `issues` (`CodamaParityIssue[]`).*

- Sets the idl errors to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
- Walks through each t in the ir's roles transitions:
  - When `t.guard`:
    - Calls `normalizeName(t.guard)`.
    - Calls `guardNorm.replace(/^can_/, "")`.
    - Sets the candidates to `[ guardNorm, `${guardNorm}_failed`, strippedGuard, `${strippedGuard}_failed`, `${st…`.
    - If `!candidates.some((c) => idlErrors.has(c))`, appends `{ code: "error-missing", severity: "error", subject: t.guar…` to the issues.
- For each `{ base, variant }` in `collectQuintErrorVariants(ir)`:
  - If `!idlErrors.has(normalizeName(variant))`, appends `{ code: "error-missing", severity: "error", subject: `${bas…` to the issues.

*Source: [solana-idl.ts:747–781](../../../../../packages/vibestack/src/targets/solana-idl.ts#L747-L781)*

### `validateCodamaParity(ir, idl, options?)`

*Takes `ir` (`ModuleIR`), `idl`, and optional `options` (`CodamaParityOptions`); returns `CodamaParityIssue[]`.*

- Sets the root to nothing (`undefined`).
- Tries to updates the root to `normalizeToCodama(idl)`; if that fails, returns `[{ code: "invalid-idl", severity: "error", subject: ir.name, message: error instanceof Er…`.
- Sets the issues to an empty list.
- Sets the program to the root's program.
- Calls `indexDefinedTypes(program)`.
- Sets the unmodeled to `new Set( [...(options.unmodeledInstructions ?? [])].map((n) => normalizeName(n)), )`.
- Sets the ix by norm to whether `new Map<string, CodamaInstructionNode>()`.
- Walks through each ix in the program's instructions:
  - Saves `normalizeName(ix.name)` in the ix by norm.
- Sets the matched ixs to whether `new Set<string>()`.
- Walks through each t in the ir's roles transitions:
  - Calls `normalizeName(t.name)`.
  - Looks up the t norm in the ix by norm.
  - When the ix is missing:
    - Appends `{ code: "instruction-missing", severity: "error", subject: …` to the issues.
    - Skips to the next iteration.
  - Adds the t norm to the matched ixs.
  - Calls `t.params.some((p) => p.name === SENDER)`.
  - When the has sender exists:
    - Calls `ix.accounts.some((acc) => acc.isSigner === true)`.
    - When the has required signer is missing:
      - Calls `ix.accounts.some((acc) => acc.isSigner === "either")`.
      - When the has optional signer exists and the options' allow optional signer is missing:
        - Appends `{ code: "signer-ambiguous", severity: "error", subject: t.n…` to the issues.
      - Otherwise:
        - If the has optional signer is missing, appends `{ code: "signer-missing", severity: "error", subject: t.nam…` to the issues.
  - Sets the ix account names to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
  - Sets the ix arguments by norm to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
  - Sets the matched arguments to whether `new Set<string>()`.
  - Walks through each p in its parameters:
    - When its name is not the sender (`SENDER`):
      - Calls `normalizeName(p.name)`.
      - Looks up the p norm in the ix arguments by norm.
      - When the idl argument is missing:
        - When `!(isPubkeyType(ir, p.type) && ixAccountNames.has(pNorm))`:
          - Calls `ir.types.resolve(p.type)`.
          - If the resolved is an int and `!resolveSolanaIntFormat(ir, p.type)`, appends `{ code: "arg-unbounded-int", severity: "error", subject: `$…` to the issues.
          - Appends `{ code: "arg-missing", severity: "error", subject: `${t.nam…` to the issues.
          - Skips to the next iteration.
      - Adds the p norm to the matched arguments.
      - Calls `checkTypeParity( ir, p.type, idlArg.type, definedTypes, `${t.name}.${p.name}`, "arg-unb…`.
  - For each `[argNorm, idlArg]` in `ixArgsByNorm`:
    - If the matched arguments does not contain the argument norm and the argument norm is not "discriminator", appends `{ code: "arg-extra", severity: "error", subject: `${ix.name…` to the issues.
- For each `[ixNorm, ix]` in `ixByNorm`:
  - If the matched ixs does not contain the ix norm and the unmodeled does not contain the ix norm, appends `{ code: "instruction-undocumented", severity: "error", subj…` to the issues.
- Calls `checkAccountsParity(ir, program, definedTypes, issues)`.
- Calls `checkErrorsParity(ir, program, issues)`.
- Calls `checkCodamaSdkHash(root, { sdkHash: options.sdkHash, sdkDir: options.sdkDir, subject: i…`.
- If the sdk issue exists, appends the sdk issue to the issues.
- Returns the issues.

*Source: [solana-idl.ts:783–924](../../../../../packages/vibestack/src/targets/solana-idl.ts#L783-L924)*
