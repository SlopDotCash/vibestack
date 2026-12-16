# solana-idl.ts

*Source: [packages/vibestack/src/targets/solana-idl.ts](../../../../../packages/vibestack/src/targets/solana-idl.ts) · TypeScript · rev `2107cd4f2c50`*

## Overview

```mermaid
flowchart LR
    normalizeAnchorStructDef["normalizeAnchorStructDef"]
    normalizeAnchorType["normalizeAnchorType"]
    normalizeToCodama["normalizeToCodama"]
    isObject["isObject"]
    computeIdlHash["computeIdlHash"]
    canonicalJson["canonicalJson"]
    resolveSolanaIntFormat["resolveSolanaIntFormat"]
    aliasBaseName["aliasBaseName"]
    isPubkeyType["isPubkeyType"]
    isBytesType["isBytesType"]
    indexDefinedTypes["indexDefinedTypes"]
    normalizeName["normalizeName"]
    resolveAccountFieldsOrReport["resolveAccountFieldsOrReport"]
    unwrapCodamaType["unwrapCodamaType"]
    checkTypeParity["checkTypeParity"]
    checkScalarCodamaParity["checkScalarCodamaParity"]
    checkCodamaArrayNode["checkCodamaArrayNode"]
    checkCodamaSdkHash["checkCodamaSdkHash"]
    checkAccountsParity["checkAccountsParity"]
    declaredRec["declaredRec"]
    checkErrorsParity["checkErrorsParity"]
    validateCodamaParity["validateCodamaParity"]
    normalizeAnchorStructDef --> normalizeAnchorType
    normalizeToCodama --> normalizeAnchorStructDef
    normalizeToCodama --> isObject
    computeIdlHash --> normalizeToCodama
    computeIdlHash --> canonicalJson
    resolveSolanaIntFormat --> aliasBaseName
    isPubkeyType --> aliasBaseName
    isBytesType --> aliasBaseName
    indexDefinedTypes --> normalizeName
    resolveAccountFieldsOrReport --> unwrapCodamaType
    checkTypeParity --> unwrapCodamaType
    checkTypeParity --> resolveSolanaIntFormat
    checkTypeParity --> checkScalarCodamaParity
    checkTypeParity --> checkCodamaArrayNode
    checkTypeParity --> normalizeName
    checkCodamaSdkHash --> computeIdlHash
    checkAccountsParity --> declaredRec
    checkAccountsParity --> normalizeName
    checkAccountsParity --> resolveAccountFieldsOrReport
    checkAccountsParity --> checkTypeParity
    checkErrorsParity --> normalizeName
    validateCodamaParity --> normalizeToCodama
    validateCodamaParity --> indexDefinedTypes
    validateCodamaParity --> normalizeName
    validateCodamaParity --> checkTypeParity
    validateCodamaParity --> checkAccountsParity
    validateCodamaParity --> checkErrorsParity
    validateCodamaParity --> checkCodamaSdkHash
```

## Data Shapes & Contracts

### `CodamaParityIssue` *(Data Shape)* · [solana-idl.ts:25–30](../../../../../packages/vibestack/src/targets/solana-idl.ts#L25-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **code** | `CodamaParityCode` | required, read-only |
| **severity** | "error" or "warning" | required, read-only |
| **subject** | text | required, read-only |
| **message** | text | required, read-only |

### `CodamaTypeNode` *(Data Shape)* · [solana-idl.ts:32–40](../../../../../packages/vibestack/src/targets/solana-idl.ts#L32-L40)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | text | required, read-only |
| **format** | text | optional, read-only |
| **name** | text | optional, read-only |
| **item** | `CodamaTypeNode` | optional, read-only |
| **type** | `CodamaTypeNode` | optional, read-only |
| **fields** | list of `CodamaStructFieldNode` | optional, read-only |
| **variants** | list of `CodamaEnumVariantNode` | optional, read-only |

### `CodamaStructFieldNode` *(Data Shape)* · [solana-idl.ts:42–46](../../../../../packages/vibestack/src/targets/solana-idl.ts#L42-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"structFieldTypeNode"` | optional, read-only |
| **name** | text | required, read-only |
| **type** | `CodamaTypeNode` | required, read-only |

### `CodamaEnumVariantNode` *(Data Shape)* · [solana-idl.ts:48–52](../../../../../packages/vibestack/src/targets/solana-idl.ts#L48-L52)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | text | optional, read-only |
| **name** | text | required, read-only |
| **struct** | `CodamaTypeNode` | optional, read-only |

### `CodamaInstructionAccountNode` *(Data Shape)* · [solana-idl.ts:54–60](../../../../../packages/vibestack/src/targets/solana-idl.ts#L54-L60)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"instructionAccountNode"` | optional, read-only |
| **name** | text | required, read-only |
| **isWritable** | yes/no flag | optional, read-only |
| **isSigner** | yes/no flag or `"either"` | optional, read-only |
| **isOptional** | yes/no flag | optional, read-only |

### `CodamaInstructionArgumentNode` *(Data Shape)* · [solana-idl.ts:62–66](../../../../../packages/vibestack/src/targets/solana-idl.ts#L62-L66)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"instructionArgumentNode"` | optional, read-only |
| **name** | text | required, read-only |
| **type** | `CodamaTypeNode` | required, read-only |

### `CodamaInstructionNode` *(Data Shape)* · [solana-idl.ts:68–73](../../../../../packages/vibestack/src/targets/solana-idl.ts#L68-L73)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"instructionNode"` | optional, read-only |
| **name** | text | required, read-only |
| **accounts** | list of `CodamaInstructionAccountNode` | required, read-only |
| **arguments** | list of `CodamaInstructionArgumentNode` | required, read-only |

### `CodamaAccountNode` *(Data Shape)* · [solana-idl.ts:75–79](../../../../../packages/vibestack/src/targets/solana-idl.ts#L75-L79)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"accountNode"` | optional, read-only |
| **name** | text | required, read-only |
| **data** | `CodamaTypeNode` | required, read-only |

### `CodamaDefinedTypeNode` *(Data Shape)* · [solana-idl.ts:81–85](../../../../../packages/vibestack/src/targets/solana-idl.ts#L81-L85)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"definedTypeNode"` | optional, read-only |
| **name** | text | required, read-only |
| **type** | `CodamaTypeNode` | required, read-only |

### `CodamaErrorNode` *(Data Shape)* · [solana-idl.ts:87–92](../../../../../packages/vibestack/src/targets/solana-idl.ts#L87-L92)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"errorNode"` | optional, read-only |
| **name** | text | required, read-only |
| **code** | number | required, read-only |
| **message** | text | optional, read-only |

### `CodamaProgramNode` *(Data Shape)* · [solana-idl.ts:94–102](../../../../../packages/vibestack/src/targets/solana-idl.ts#L94-L102)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"programNode"` | optional, read-only |
| **name** | text | required, read-only |
| **publicKey** | text | optional, read-only |
| **instructions** | list of `CodamaInstructionNode` | required, read-only |
| **accounts** | list of `CodamaAccountNode` | required, read-only |
| **definedTypes** | list of `CodamaDefinedTypeNode` | required, read-only |
| **errors** | list of `CodamaErrorNode` | required, read-only |

### `CodamaRootNode` *(Data Shape)* · [solana-idl.ts:104–109](../../../../../packages/vibestack/src/targets/solana-idl.ts#L104-L109)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"rootNode"` | required, read-only |
| **standard** | text | optional, read-only |
| **version** | text | optional, read-only |
| **program** | `CodamaProgramNode` | required, read-only |

### `CodamaParityOptions` *(Data Shape)* · [solana-idl.ts:111–116](../../../../../packages/vibestack/src/targets/solana-idl.ts#L111-L116)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **unmodeledInstructions** | set of text or list of text | optional, read-only |
| **allowOptionalSigner** | yes/no flag | optional, read-only |
| **sdkHash** | text | optional, read-only |
| **sdkDir** | text | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CodamaParityCode`** | type | `"invalid-idl" \| "instruction-missing" \| "instruction-undocumented" \| "arg-unbounded-int" \| "arg-missing" \| "arg-extra" \| "arg-type-mismatch" \| "signer-missin…` | [solana-idl.ts:8–23](../../../../../packages/vibestack/src/targets/solana-idl.ts#L8-L23) |
| **`ScalarSolanaExpectation`** | type | `{ readonly kind: "int"; readonly format: string } \| { readonly kind: "pubkey" } \| { readonly kind: "bytes" } \| { readonly kind: "unbounded-int"; readonly label: string } \| { readonly kind: "bool" } \| { readonly kind: "str" }` | [solana-idl.ts:472–478](../../../../../packages/vibestack/src/targets/solana-idl.ts#L472-L478) |

## Behavior

### `SOLANA_INT_FORMATS`

| Key | Value |
| :--- | :--- |
| `U8` | "u8" |
| `I8` | "i8" |
| `U16` | "u16" |
| `I16` | "i16" |
| `U32` | "u32" |
| `I32` | "i32" |
| `U64` | "u64" |
| `I64` | "i64" |
| `U128` | "u128" |
| `I128` | "i128" |

*Source: [solana-idl.ts:118–129](../../../../../packages/vibestack/src/targets/solana-idl.ts#L118-L129)*

### `PUBKEY_ALIASES`

*Returns set of text.*

Sets the pubkey aliases (`PUBKEY_ALIASES`) to `new Set(["Pubkey", "PublicKey", "Address"])`.

*Source: [solana-idl.ts:131](../../../../../packages/vibestack/src/targets/solana-idl.ts#L131)*

### `BYTES_ALIASES`

*Returns set of text.*

Sets the bytes aliases (`BYTES_ALIASES`) to `new Set(["Bytes", "Bytes32", "Bytes64"])`.

*Source: [solana-idl.ts:132](../../../../../packages/vibestack/src/targets/solana-idl.ts#L132)*

### `normalizeName(name)`

*Takes `name` (text); returns text.*

Sets the stripped to `name.slice(5)` when the name starts with "step_", otherwise the name, then delegates to `stripped .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2") .replace(/([a-z0-9])([A-Z])/g, "$1_…`.

*Source: [solana-idl.ts:134–142](../../../../../packages/vibestack/src/targets/solana-idl.ts#L134-L142)*

### `isObject(v)`

*Takes `v`; returns yes/no flag.*

Returns whether `v` is an object and `v` is set and `v` is not an array.

*Source: [solana-idl.ts:144–146](../../../../../packages/vibestack/src/targets/solana-idl.ts#L144-L146)*

### `normalizeAnchorStructFields(rawFields)`

*Takes `rawFields`; returns list of `CodamaStructFieldNode`.*

Returns `Array.isArray(rawFields) ? rawFields.filter(isObject).map((f) => ({ kind: "structFieldTyp…`.

*Source: [solana-idl.ts:148–156](../../../../../packages/vibestack/src/targets/solana-idl.ts#L148-L156)*

### `normalizeAnchorEnumVariants(rawVariants)`

*Takes `rawVariants`; returns list of `CodamaEnumVariantNode`.*

Returns `Array.isArray(rawVariants) ? rawVariants.filter(isObject).map((v) => ({ name: String(v.na…`.

*Source: [solana-idl.ts:158–167](../../../../../packages/vibestack/src/targets/solana-idl.ts#L158-L167)*

### `collectQuintErrorVariants(ir)`

*Takes `ir` (`ModuleIR`); returns list of `{ readonly base: string; readonly variant: string; }`.*

```mermaid
flowchart TD
    s1(["collectQuintErrorVariants"])
    s2["Set out"]
    s1 --> s2
    s3["For each def in ir.localTypedefs"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty list.
- Walks through each def in the ir's local typedefs:
  - Sets the base to its base (falling back to its name).
  - When `/(?:Error|Refusal)$/.test(base)`:
    - Calls `ir.types.resolve(def.type)`.
    - When the resolved is a sum:
      - Walks through each `v` in `ir.types.fields(resolved)`:
        - Appends `{ base, variant: v.fieldName }` to the out.
- Returns the out.

*Source: [solana-idl.ts:169–179](../../../../../packages/vibestack/src/targets/solana-idl.ts#L169-L179)*

### `normalizeAnchorType(raw)`

*Takes `raw`; returns `CodamaTypeNode`.*

```mermaid
flowchart TD
    s1(["normalizeAnchorType"])
    s2{"the raw is a string?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the raw is not an object?"}
    s2 --> s4
    s5["Return { kind: unknownTypeNode }"]
    s4 -- "Yes" --> s5
    s6{"the raw's kind is a string?"}
    s4 --> s6
    s7["Return raw"]
    s6 -- "Yes" --> s7
    s8{"vec in raw?"}
    s6 --> s8
    s9["Return { kind: arrayTypeNode, item: normali…"]
    s8 -- "Yes" --> s9
    s10{"option in raw or coption in raw?"}
    s8 --> s10
    s11["Return { kind: optionTypeNode, item: normal…"]
    s10 -- "Yes" --> s11
    s12{"array in raw and the raw's array is an array?"}
    s10 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14{"defined in raw?"}
    s12 --> s14
    s15["Handle branch"]
    s14 -- "Yes" --> s15
    s16{"the raw is a struct or the raw's fields is …?"}
    s14 --> s16
    s17["Return { kind: structTypeNode, fields: norm…"]
    s16 -- "Yes" --> s17
    s18{"the raw is an enum or the raw's variants is…?"}
    s16 --> s18
    s19["Return { kind: enumTypeNode, variants: norm…"]
    s18 -- "Yes" --> s19
    s20(["Return { kind: unknownTypeNode }"])
    s18 --> s20
```

- When the raw is a string:
  - Branches on the raw:
    When `"bool"`:
      - Returns a `"booleanTypeNode"` record.
    When `"string"`:
      - Returns a `"stringTypeNode"` record.
    When `"bytes"`:
      - Returns a `"bytesTypeNode"` record.
    When `"pubkey"`:
    When `"publicKey"`:
      - Returns a `"publicKeyTypeNode"` record.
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
      - Returns a `"numberTypeNode"` record with `format`.
    Default:
      - Returns a `"definedTypeLinkNode"` record with `name`.
- Returns a `"unknownTypeNode"` record if the raw is not an object.
- Returns the raw if the raw's kind is a string.
- Returns a `"arrayTypeNode"` record with `item` if `"vec" in raw`.
- Returns a `"optionTypeNode"` record with `item` if `"option" in raw` or `"coption" in raw`.
- When `"array" in raw` and the raw's array is an array:
  - Sets `[elem]` to the raw's array.
  - Returns whether the element is `"u8" ? { kind: "bytesTypeNode" } : { kind: "arrayTypeNode", item: normalizeAncho…`.
- When `"defined" in raw`:
  - Sets the def to the raw's defined.
  - Sets the name to the def when the def is a string, otherwise whether the def is an object and `typeof def.name` is `"string" ? def…`.
  - Returns a `"definedTypeLinkNode"` record with `name`.
- Returns a `"structTypeNode"` record with `fields` if the raw is a struct or the raw's fields is an array.
- Returns a `"enumTypeNode"` record with `variants` when the raw is an enum or the raw's variants is an array, otherwise returns a `"unknownTypeNode"` record.

*Source: [solana-idl.ts:181–228](../../../../../packages/vibestack/src/targets/solana-idl.ts#L181-L228)*

### `flattenAnchorAccounts(rawAccounts)`

*Takes `rawAccounts`; returns list of `CodamaInstructionAccountNode`.*

```mermaid
flowchart TD
    s1(["flattenAnchorAccounts"])
    s2{"the raw accounts is not an array?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set out"]
    s2 --> s4
    s5["For each item in rawAccounts"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Returns an empty list if the raw accounts is not an array.
- Sets the out to an empty list.
- Walks through each item in the raw accounts:
  - When the item is an object:
    - When its accounts is an array:
      - Appends `...flattenAnchorAccounts(item.accounts)` to the out.
      - Skips to the next iteration.
    - Sets the raw signer to its is signer (falling back to its signer).
    - Sets the is signer to "either" when the raw signer is "either", otherwise `Boolean(rawSigner)`.
    - Calls `Boolean(item.isWritable ?? item.writable ?? item.isMut)`.
    - Appends a `"instructionAccountNode"` record with `name` to the out.
- Returns the out.

*Source: [solana-idl.ts:230–251](../../../../../packages/vibestack/src/targets/solana-idl.ts#L230-L251)*

### `normalizeAnchorStructDef(rawType)`

*Takes `rawType`; returns `CodamaTypeNode`.*

```mermaid
flowchart TD
    s1(["normalizeAnchorStructDef"])
    s2{"the raw type is not an object?"}
    s1 --> s2
    s3["Return { kind: structTypeNode, fields: [] }"]
    s2 -- "Yes" --> s3
    s4{"the raw type is a struct?"}
    s2 --> s4
    s5["Return { kind: structTypeNode, fields: norm…"]
    s4 -- "Yes" --> s5
    s6{"the raw type is an enum?"}
    s4 --> s6
    s7["Return { kind: enumTypeNode, variants: norm…"]
    s6 -- "Yes" --> s7
    s8["normalizeAnchorType(rawType)"]
    s6 --> s8
```

Returns a `"structTypeNode"` record with `fields` if the raw type is not an object, returns a `"structTypeNode"` record with `fields` if the raw type is a struct, returns a `"enumTypeNode"` record with `variants` if the raw type is an enum, and delegates to `normalizeAnchorType(rawType)`.

*Source: [solana-idl.ts:253–262](../../../../../packages/vibestack/src/targets/solana-idl.ts#L253-L262)*

### `normalizeToCodama(idl)`

*Takes `idl`; returns `CodamaRootNode`.*

```mermaid
flowchart TD
    s1(["normalizeToCodama"])
    s2{"the idl is not an object?"}
    s1 --> s2
    s3["Fail: an error"]
    s2 -- "Yes" --> s3
    s4{"the idl is a rootNode and the idl's program…?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the idl's instructions is an array?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Fail: an error"]
    s6 --> s8
```

- Throws an error if the idl is not an object.
- When the idl is a rootNode and the idl's program is an object:
  - Sets the prog to the idl's program.
  - Sets the instructions to `Array.isArray(prog.instructions) ? prog.instructions.filter(isObject).map((ix) => (…`.
  - Sets the accounts to `Array.isArray(prog.accounts) ? prog.accounts.filter(isObject).map((acc) => ({ kind:…`.
  - Sets the defined types to `Array.isArray(prog.definedTypes) ? prog.definedTypes.filter(isObject).map((dt) => (…`.
  - Sets the errors to `Array.isArray(prog.errors) ? prog.errors.filter(isObject).map((err) => ({ kind: "er…`.
  - Returns a `"rootNode"` record with `standard`.
- When the idl's instructions is an array:
  - Sets the metadata to the idl's metadata when the idl's metadata is an object, otherwise an empty object.
  - Calls `String(meta.name ?? idl.name ?? "program")`.
  - Sets the type map to `new Map<string, CodamaTypeNode>()`.
  - Sets the defined types to an empty list.
  - When the idl's types is an array:
    - Walks through each `t` in the idl's types:
      - When `t` is an object or its name is not a string:
        - Calls `normalizeAnchorStructDef(t.type)`.
        - Saves its name in the type map.
        - Appends a `"definedTypeNode"` record with `name` to the defined types.
  - Transforms each item of `idl.instructions.filter(isObject)`.
  - Sets the accounts to `Array.isArray(idl.accounts) ? idl.accounts.filter(isObject).map((acc) => { const na…`.
  - Sets the errors to `Array.isArray(idl.errors) ? idl.errors.filter(isObject).map((err) => ({ kind: "erro…`.
  - Returns a `"rootNode"` record with `standard`, `version` and `program`.
- Throws an error.

*Source: [solana-idl.ts:264–384](../../../../../packages/vibestack/src/targets/solana-idl.ts#L264-L384)*

### `canonicalJson(value)`

*Takes `value`; returns text.*

- Returns ``[${value.map(canonicalJson).join(",")}]`` if the value is an array.
- When the value is an object:
  - Sorts `Object.keys(value)`.
  - Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}``.
- Serializes `value` to JSON.

*Source: [solana-idl.ts:386–393](../../../../../packages/vibestack/src/targets/solana-idl.ts#L386-L393)*

### `computeIdlHash(idl)`

*Takes `idl`; returns text.*

Calls `normalizeToCodama(idl)`, then delegates to `createHash("sha256").update(canonicalJson(normalized)).digest("hex")`.

*Source: [solana-idl.ts:395–398](../../../../../packages/vibestack/src/targets/solana-idl.ts#L395-L398)*

### `aliasBaseName(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns optional text.*

Returns nothing (`undefined`) if `t` is missing or `t` is not an object or `t` is not a const, finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`, sets the raw to `def?.base` (falling back to `String(t.name)`), and returns `raw.includes("::") ? raw.split("::").pop() : raw`.

*Source: [solana-idl.ts:400–405](../../../../../packages/vibestack/src/targets/solana-idl.ts#L400-L405)*

### `resolveSolanaIntFormat(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveSolanaIntFormat"])
    s2{"t is missing or t is not an object?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"t is a const?"}
    s2 --> s4
    s5["aliasBaseName(ir, t)"]
    s4 -- "Yes" --> s5
    s6["ir.types.numericKind(t)"]
    s4 --> s6
    s7{"the nk exists and SOLANA_INT_FORMATS[nk]?"}
    s6 --> s7
    s8["Return SOLANA_INT_FORMATS[nk]"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

- Returns nothing (`undefined`) if `t` is missing or `t` is not an object.
- When `t` is a const:
  - Calls `aliasBaseName(ir, t)`.
  - Returns the entry for the base in SOLANA_INT_FORMATS if the base exists and `SOLANA_INT_FORMATS[base]`.
  - Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
  - If the def exists, delegates to `resolveSolanaIntFormat(ir, def.type)`.
- Calls `ir.types.numericKind(t)`.
- Returns the entry for the nk in SOLANA_INT_FORMATS when the nk exists and `SOLANA_INT_FORMATS[nk]`, otherwise returns nothing (`undefined`).

*Source: [solana-idl.ts:407–418](../../../../../packages/vibestack/src/targets/solana-idl.ts#L407-L418)*

### `isPubkeyType(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns yes/no flag.*

- Returns false if `t` is missing or `t` is not an object or `t` is not a const.
- Calls `aliasBaseName(ir, t)`.
- Returns true if the base exists and the pubkey aliases (`PUBKEY_ALIASES`) already contains the base.
- Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
- Returns `def ? isPubkeyType(ir, def.type) : false`.

*Source: [solana-idl.ts:420–426](../../../../../packages/vibestack/src/targets/solana-idl.ts#L420-L426)*

### `isBytesType(ir, t)`

*Takes `ir` (`ModuleIR`) and `t` (`Json`); returns yes/no flag.*

- Returns false if `t` is missing or `t` is not an object or `t` is not a const.
- Calls `aliasBaseName(ir, t)`.
- Returns true if the base exists and the bytes aliases (`BYTES_ALIASES`) already contains the base.
- Finds the entry in the ir's typedefs whose name matches `t.name || d.base === t.name`.
- Returns `def ? isBytesType(ir, def.type) : false`.

*Source: [solana-idl.ts:428–434](../../../../../packages/vibestack/src/targets/solana-idl.ts#L428-L434)*

### `unwrapCodamaType(node, definedTypes, depth?)`

*Takes `node` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and optional `depth` (number); returns `CodamaTypeNode`.*

```mermaid
flowchart TD
    s1(["unwrapCodamaType"])
    s2{"the depth exceeds 12?"}
    s1 --> s2
    s3["Return node"]
    s2 -- "Yes" --> s3
    s4{"the node is a definedTypeLinkNode and node.…?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the node is a sizePrefixTypeNode or the nod…?"}
    s4 --> s6
    s7["unwrapCodamaType(node.type, definedTypes, d…"]
    s6 -- "Yes" --> s7
    s8(["Return node"])
    s6 --> s8
```

- Returns the node if the depth exceeds 12.
- When the node is a definedTypeLinkNode and `node.name`:
  - Sets the target to `definedTypes.get(node.name)` (falling back to `definedTypes.get(normalizeName(node.name))`).
  - Returns `target ? unwrapCodamaType(target, definedTypes, depth + 1) : node`.
- If the node is a sizePrefixTypeNode or the node is a fixedSizeTypeNode and `node.type`, delegates to `unwrapCodamaType(node.type, definedTypes, depth + 1)`.
- Returns the node.

*Source: [solana-idl.ts:436–450](../../../../../packages/vibestack/src/targets/solana-idl.ts#L436-L450)*

### `describeCodamaType(node)`

*Takes `node` (`CodamaTypeNode`); returns text.*

```mermaid
flowchart TD
    s1(["describeCodamaType"])
    s2{"the node is a numberTypeNode?"}
    s1 --> s2
    s3["Return node.format ?? number"]
    s2 -- "Yes" --> s3
    s4{"the node is a publicKeyTypeNode?"}
    s2 --> s4
    s5["Return publicKey"]
    s4 -- "Yes" --> s5
    s6{"the node is a booleanTypeNode?"}
    s4 --> s6
    s7["Return bool"]
    s6 -- "Yes" --> s7
    s8{"the node is a stringTypeNode?"}
    s6 --> s8
    s9["Return string"]
    s8 -- "Yes" --> s9
    s10{"the node is a bytesTypeNode?"}
    s8 --> s10
    s11["Return bytes"]
    s10 -- "Yes" --> s11
    s12{"the node is an arrayTypeNode?"}
    s10 --> s12
    s13["Return array${node.item ? describeCodamaTyp…"]
    s12 -- "Yes" --> s13
    s14{"the node is a definedTypeLinkNode?"}
    s12 --> s14
    s15["Return node.name ?? defined"]
    s14 -- "Yes" --> s15
    s16(["Return node.kind"])
    s14 --> s16
```

- Returns node.format ?? "number if the node is a numberTypeNode.
- Returns "publicKey" if the node is a publicKeyTypeNode.
- Returns "bool" if the node is a booleanTypeNode.
- Returns "string" if the node is a stringTypeNode.
- Returns "bytes" if the node is a bytesTypeNode.
- Returns whether ``array<${node.item ? describeCodamaType(node.item) : "unknown"}>`` if the node is an arrayTypeNode.
- Returns node.name ?? "defined when the node is a definedTypeLinkNode, otherwise returns the node's kind.

*Source: [solana-idl.ts:452–461](../../../../../packages/vibestack/src/targets/solana-idl.ts#L452-L461)*

### `indexDefinedTypes(program)`

*Takes `program` (`CodamaRootNode["program"]`); returns map from text to `CodamaTypeNode`.*

- Sets the defined types to `new Map<string, CodamaTypeNode>()`.
- Walks through each dt in the program's defined types:
  - Saves its name in the defined types.
  - Saves `normalizeName(dt.name)` in the defined types.
- Returns the defined types.

*Source: [solana-idl.ts:463–470](../../../../../packages/vibestack/src/targets/solana-idl.ts#L463-L470)*

### `checkScalarCodamaParity(expected, actual, subject, unboundedCode, mismatchCode, issues)`

*Takes `expected` (`ScalarSolanaExpectation`), `actual` (`CodamaTypeNode`), `subject` (text), `unboundedCode` ("arg-unbounded-int" or "account-unbounded-int"), `mismatchCode` ("arg-type-mismatch" or "account-field-type-mismatch"), and `issues` (list of `CodamaParityIssue`).*

- Helper **`mismatch(expectedDesc)`** — Appends an object containing `code`, `severity`, and `subject` to the issues.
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
    - Appends an object containing `code`, `severity`, and `subject` to the issues.
    - Returns.
  When `"bool"`:
    - If the actual is not a booleanTypeNode, calls `mismatch("bool")`.
    - Returns.
  When `"str"`:
    - If the actual is not a stringTypeNode, calls `mismatch("str (stringTypeNode)")`.
    - Returns.

*Source: [solana-idl.ts:480–523](../../../../../packages/vibestack/src/targets/solana-idl.ts#L480-L523)*

### `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`

*Takes `actual` (`CodamaTypeNode`), `subject` (text), `mismatchCode` ("arg-type-mismatch" or "account-field-type-mismatch"), and `issues` (list of `CodamaParityIssue`); returns optional `CodamaTypeNode`.*

Returns the actual's item if the actual is an arrayTypeNode and `actual.item`, appends an object containing `code`, `severity`, and `subject` to the issues, and returns nothing (`undefined`).

*Source: [solana-idl.ts:525–539](../../../../../packages/vibestack/src/targets/solana-idl.ts#L525-L539)*

### `resolveAccountFieldsOrReport(accountName, idlAcc, definedTypes, issues)`

*Takes `accountName` (text), `idlAcc` (optional `CodamaAccountNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and `issues` (list of `CodamaParityIssue`); returns optional `{ readonly idlAcc: CodamaAccountNode; readonly fields: Map<string, CodamaStructFieldNode>; }`.*

- When the idl acc is missing:
  - Appends an object containing `code`, `severity`, and `subject` to the issues.
  - Returns nothing (`undefined`).
- Calls `unwrapCodamaType(idlAcc.data, definedTypes)`.
- Sets the fields to `new Map((dataStruct.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
- Returns `idlAcc` and `fields`.

*Source: [solana-idl.ts:541–559](../../../../../packages/vibestack/src/targets/solana-idl.ts#L541-L559)*

### `checkTypeParity(ir, quintType, codamaNode, definedTypes, subject, unboundedCode, mismatchCode, issues)`

*Takes `ir` (`ModuleIR`), `quintType` (`Json`), `codamaNode` (`CodamaTypeNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), `subject` (text), `unboundedCode` ("arg-unbounded-int" or "account-unbounded-int"), `mismatchCode` ("arg-type-mismatch" or "account-field-type-mismatch"), and `issues` (list of `CodamaParityIssue`).*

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
    - Appends an object containing `code`, `severity`, and `subject` to the issues.
    - Returns.
  - Sets the idl fields to `new Map((actual.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
  - Walks through each qf in `ir.types.fields(resolved)`:
    - Calls `idlFields.get(normalizeName(qf.fieldName))`.
    - When the match is missing:
      - Appends an object containing `code`, `severity`, and `subject` to the issues.
    - Otherwise:
      - Calls `checkTypeParity(ir, qf.fieldType, match.type, definedTypes, `${subject}.${qf.fieldName}…`.
  - Returns.
- When the resolved is a sum:
  - When the actual is not an enumTypeNode:
    - Appends an object containing `code`, `severity`, and `subject` to the issues.
    - Returns.
  - Sets the idl variants to `new Set((actual.variants ?? []).map((v) => normalizeName(v.name)))`.
  - Walks through each qv in `ir.types.fields(resolved)`:
    - If `!idlVariants.has(normalizeName(qv.fieldName))`, appends an object containing `code`, `severity`, and `subject` to the issues.

*Source: [solana-idl.ts:561–636](../../../../../packages/vibestack/src/targets/solana-idl.ts#L561-L636)*

### `readRecordedSdkHash(sdkDir)`

*Takes `sdkDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readRecordedSdkHash"])
    s2["For each name in [.vibestack-idl-hash, codama…"]
    s1 --> s2
    s3["For each name in [index.ts, index.js]"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Walks through each name in `[".vibestack-idl-hash", "codama.hash", ".idl-hash"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(file)`:
    - Trims whitespace from `fs.readFileSync(file, "utf8")`.
    - Returns the text if the text exists.
- Walks through each name in `["index.ts", "index.js"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(file)`:
    - Calls `fs.readFileSync(file, "utf8").match(/vibestack-idl-hash:\s*([0-9a-f]{64})/i)`.
    - Returns `match[1]` if `match?.[1]`.
- Returns nothing (`undefined`).

*Source: [solana-idl.ts:638–653](../../../../../packages/vibestack/src/targets/solana-idl.ts#L638-L653)*

### `checkCodamaSdkHash(idl, opts)`

*Takes `idl` and `opts` (`{ readonly sdkHash?: string; readonly sdkDir?: string; read…`); returns optional `CodamaParityIssue`.*

Returns nothing (`undefined`) if the opts' sdk hash is missing and the opts' sdk directory is missing, calls `computeIdlHash(idl)`, sets the actual hash to the opts' sdk hash (falling back to `(opts.sdkDir ? readRecordedSdkHash(opts.sdkDir) : undefined)`), and returns an object containing `code`, `severity`, `subject`, and `message` when the actual hash is missing or the actual hash is not the expected hash, otherwise returns nothing (`undefined`).

*Source: [solana-idl.ts:655–671](../../../../../packages/vibestack/src/targets/solana-idl.ts#L655-L671)*

### `declaredRec(ir, t0)`

*Takes `ir` (`ModuleIR`) and `t0` (`Json`).*

Calls `ir.types.resolve(t0)`, returns the resolved if the resolved is not a rec, sets the decl to `ir.types.typedef(t0.name)` when the t0 is a const, otherwise `ir.types.named(t0, "rec")`, and returns `decl ? ir.types.resolve(decl.type) : resolved`.

*Source: [solana-idl.ts:673–678](../../../../../packages/vibestack/src/targets/solana-idl.ts#L673-L678)*

### `checkAccountsParity(ir, program, definedTypes, issues)`

*Takes `ir` (`ModuleIR`), `program` (`CodamaProgramNode`), `definedTypes` (`ReadonlyMap<string, CodamaTypeNode>`), and `issues` (list of `CodamaParityIssue`).*

```mermaid
flowchart TD
    s1(["checkAccountsParity"])
    s2{"the ir's roles state type is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["declaredRec(ir, ir.roles.stateType)"]
    s2 --> s4
    s5{"the resolved state is not a rec?"}
    s4 --> s5
    s6["Return void"]
    s5 -- "Yes" --> s6
    s7["Set accounts by norm"]
    s5 --> s7
    s8["For each acc in program.accounts"]
    s7 --> s8
    s9["Set account specs"]
    s8 --> s9
    s10["For each field in ir.types.fields(resolvedSta…"]
    s9 --> s10
    s11{"the account specs' length is missing and th…?"}
    s10 --> s11
    s12["Appends { name: program.accounts[0].name, r…"]
    s11 -- "Yes" --> s12
    s13["For each specAcc in accountSpecs"]
    s11 --> s13
```

- Returns if the ir's roles state type is missing.
- Calls `declaredRec(ir, ir.roles.stateType)`.
- Returns if the resolved state is not a rec.
- Sets the accounts by norm to `new Map<string, CodamaAccountNode>()`.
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
- If the account specs' length is missing and the program's accounts length is 1, appends an object containing `name` and `record` to the account specs.
- Walks through each spec acc in the account specs:
  - Calls `normalizeName(specAcc.name)`.
  - Sets the idl acc to `accountsByNorm.get(normAcc)` (falling back to whether `(program.accounts.length` is `1 ? program.accounts[0]…`).
  - Calls `resolveAccountFieldsOrReport(specAcc.name, idlAcc, definedTypes, issues)`.
  - When the matched acc exists:
    - Sets `{ idlAcc: resolvedAcc, fields: idlField…` to the matched acc.
    - Walks through each qf in `ir.types.fields(specAcc.record)`:
      - Calls `normalizeName(qf.fieldName)`.
      - Looks up the f norm in the idl fields.
      - When the idl field is missing:
        - Appends an object containing `code` and `severity` to the issues.
        - Skips to the next iteration.
      - Calls `checkTypeParity( ir, qf.fieldType, idlField.type, definedTypes, `${specAcc.name}.${qf.f…`.

*Source: [solana-idl.ts:680–745](../../../../../packages/vibestack/src/targets/solana-idl.ts#L680-L745)*

### `checkErrorsParity(ir, program, issues)`

*Takes `ir` (`ModuleIR`), `program` (`CodamaProgramNode`), and `issues` (list of `CodamaParityIssue`).*

```mermaid
flowchart TD
    s1(["checkErrorsParity"])
    s2["Set idl errors"]
    s1 --> s2
    s3["For each t in ir.roles.transitions"]
    s2 --> s3
    s4["For each { base, variant } in collectQuintErr…"]
    s3 --> s4
```

- Sets the idl errors to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
- Walks through each `t` in the ir's roles transitions:
  - When `t.guard`:
    - Calls `normalizeName(t.guard)`.
    - Calls `guardNorm.replace(/^can_/, "")`.
    - Sets the candidates to `[ guardNorm, `${guardNorm}_failed`, strippedGuard, `${strippedGuard}_failed`, `${st…`.
    - If `!candidates.some((c) => idlErrors.has(c))`, appends an object containing `code`, `severity`, and `subject` to the issues.
- Walks through each item in `collectQuintErrorVariants(ir)`:
  - If `!idlErrors.has(normalizeName(variant))`, appends an object containing `code`, `severity`, and `subject` to the issues.

*Source: [solana-idl.ts:747–781](../../../../../packages/vibestack/src/targets/solana-idl.ts#L747-L781)*

### `validateCodamaParity(ir, idl, options?)`

*Takes `ir` (`ModuleIR`), `idl`, and optional `options` (`CodamaParityOptions`); returns list of `CodamaParityIssue`.*

- Sets the root to nothing (`undefined`).
- Tries to updates the root to `normalizeToCodama(idl)`; if that fails, returns `[{ code: "invalid-idl", severity: "error", subject: ir.name, message: error instanceof Er…`.
- Sets the issues to an empty list.
- Sets the program to the root's program.
- Calls `indexDefinedTypes(program)`.
- Sets the unmodeled to `new Set( [...(options.unmodeledInstructions ?? [])].map((n) => normalizeName(n)), )`.
- Sets the ix by norm to `new Map<string, CodamaInstructionNode>()`.
- Walks through each ix in the program's instructions:
  - Saves `normalizeName(ix.name)` in the ix by norm.
- Sets the matched ixs to `new Set<string>()`.
- Walks through each `t` in the ir's roles transitions:
  - Calls `normalizeName(t.name)`.
  - Looks up the t norm in the ix by norm.
  - When the ix is missing:
    - Appends an object containing `code`, `severity`, and `subject` to the issues.
    - Skips to the next iteration.
  - Adds the t norm to the matched ixs.
  - Checks whether any item in its parameters has name matches the sender (`SENDER`).
  - When the has sender exists:
    - Checks whether any item in the ix's accounts has is signer matches true.
    - When the has required signer is missing:
      - Checks whether any item in the ix's accounts has is signer matches "either".
      - When the has optional signer exists and the options' allow optional signer is missing:
        - Appends an object containing `code`, `severity`, and `subject` to the issues.
      - Otherwise:
        - If the has optional signer is missing, appends an object containing `code`, `severity`, and `subject` to the issues.
  - Sets the ix account names to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
  - Sets the ix arguments by norm to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
  - Sets the matched arguments to `new Set<string>()`.
  - Walks through each `p` in its parameters:
    - When its name is not the sender (`SENDER`):
      - Calls `normalizeName(p.name)`.
      - Looks up the p norm in the ix arguments by norm.
      - When the idl argument is missing:
        - When `!(isPubkeyType(ir, p.type) && ixAccountNames.has(pNorm))`:
          - Calls `ir.types.resolve(p.type)`.
          - If the resolved is an int and `!resolveSolanaIntFormat(ir, p.type)`, appends an object containing `code`, `severity`, and `subject` to the issues.
          - Appends an object containing `code`, `severity`, and `subject` to the issues.
          - Skips to the next iteration.
      - Adds the p norm to the matched arguments.
      - Calls `checkTypeParity( ir, p.type, idlArg.type, definedTypes, `${t.name}.${p.name}`, "arg-unb…`.
  - Walks through each entry (`argNorm` and `idlArg`) in the ix arguments by norm:
    - If the matched arguments does not contain the argument norm and the argument norm is not "discriminator", appends an object containing `code`, `severity`, and `subject` to the issues.
- Walks through each entry (`ixNorm` and `ix`) in the ix by norm:
  - If the matched ixs does not contain the ix norm and the unmodeled does not contain the ix norm, appends an object containing `code` and `severity` to the issues.
- Calls `checkAccountsParity(ir, program, definedTypes, issues)`.
- Calls `checkErrorsParity(ir, program, issues)`.
- Calls `checkCodamaSdkHash(root, { sdkHash: options.sdkHash, sdkDir: options.sdkDir, subject: i…`.
- If the sdk issue exists, appends the sdk issue to the issues.
- Returns the issues.

*Source: [solana-idl.ts:783–924](../../../../../packages/vibestack/src/targets/solana-idl.ts#L783-L924)*
