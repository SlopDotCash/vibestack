# Module Specification: `solana-idl.ts`

- **Source:** `packages/vibestack/src/targets/solana-idl.ts` (TypeScript, rev `2107cd4f2c50`)
- **Coverage:** 46 explained · 0 partial · 0 opaque (46 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `CodamaParityCode` | \| "invalid-idl" \| "instruction-missing" \| "instruction-undocumented" \| "arg-unbounded-int" \| "arg-missing" \| "arg-extra… | `solana-idl.ts:L8-L23` |
| export interface | `CodamaParityIssue` | readonly `code: CodamaParityCode`, readonly `severity: "error" \| "warning"`, readonly `subject: string`, readonly `message: string` | `solana-idl.ts:L25-L30` |
| export interface | `CodamaTypeNode` | readonly `kind: string`, readonly `format?: string`, readonly `name?: string`, readonly `item?: CodamaTypeNode`, readonly `type?: CodamaTypeNode`, readonly `fields?: readonly CodamaStructFieldNode[]`, readonly `variants?: readonly CodamaEnumVariantNode[]` | `solana-idl.ts:L32-L40` |
| export interface | `CodamaStructFieldNode` | readonly `kind?: "structFieldTypeNode"`, readonly `name: string`, readonly `type: CodamaTypeNode` | `solana-idl.ts:L42-L46` |
| export interface | `CodamaEnumVariantNode` | readonly `kind?: string`, readonly `name: string`, readonly `struct?: CodamaTypeNode` | `solana-idl.ts:L48-L52` |
| export interface | `CodamaInstructionAccountNode` | readonly `kind?: "instructionAccountNode"`, readonly `name: string`, readonly `isWritable?: boolean`, readonly `isSigner?: boolean \| "either"`, readonly `isOptional?: boolean` | `solana-idl.ts:L54-L60` |
| export interface | `CodamaInstructionArgumentNode` | readonly `kind?: "instructionArgumentNode"`, readonly `name: string`, readonly `type: CodamaTypeNode` | `solana-idl.ts:L62-L66` |
| export interface | `CodamaInstructionNode` | readonly `kind?: "instructionNode"`, readonly `name: string`, readonly `accounts: readonly CodamaInstructionAccountNode[]`, readonly `arguments: readonly CodamaInstructionArgumentNode[]` | `solana-idl.ts:L68-L73` |
| export interface | `CodamaAccountNode` | readonly `kind?: "accountNode"`, readonly `name: string`, readonly `data: CodamaTypeNode` | `solana-idl.ts:L75-L79` |
| export interface | `CodamaDefinedTypeNode` | readonly `kind?: "definedTypeNode"`, readonly `name: string`, readonly `type: CodamaTypeNode` | `solana-idl.ts:L81-L85` |
| export interface | `CodamaErrorNode` | readonly `kind?: "errorNode"`, readonly `name: string`, readonly `code: number`, readonly `message?: string` | `solana-idl.ts:L87-L92` |
| export interface | `CodamaProgramNode` | readonly `kind?: "programNode"`, readonly `name: string`, readonly `publicKey?: string`, readonly `instructions: readonly CodamaInstructionNode[]`, readonly `accounts: readonly CodamaAccountNode[]`, readonly `definedTypes: readonly CodamaDefinedTypeNode[]`, readonly `errors: readonly CodamaErrorNode[]` | `solana-idl.ts:L94-L102` |
| export interface | `CodamaRootNode` | readonly `kind: "rootNode"`, readonly `standard?: string`, readonly `version?: string`, readonly `program: CodamaProgramNode` | `solana-idl.ts:L104-L109` |
| export interface | `CodamaParityOptions` | readonly `unmodeledInstructions?: ReadonlySet<string> \| readonly string[]`, readonly `allowOptionalSigner?: boolean`, readonly `sdkHash?: string`, readonly `sdkDir?: string` | `solana-idl.ts:L111-L116` |
| export type | `ScalarSolanaExpectation` | \| { readonly kind: "int"; readonly format: string } \| { readonly kind: "pubkey" } \| { readonly kind: "bytes" } \| { read… | `solana-idl.ts:L472-L478` |

## Behaviors

### `SOLANA_INT_FORMATS` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<Record<string, string>>`

**Execution sequence:**
1. Sets `SOLANA_INT_FORMATS` to `{ U8: "u8", I8: "i8", U16: "u16", I16: "i16", U32: "u32", I32: "i32", U64: "u64", I…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L118-L129`, status: explained)</summary>

- Raw return type: `Readonly<Record<string, string>>`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:118-129` (offsets `3115..3327`, hash `ef74c71dd947`)

</details>

### `PUBKEY_ALIASES` (exported value)

- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `PUBKEY_ALIASES` to `new Set(["Pubkey", "PublicKey", "Address"])`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L131`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:131-131` (offsets `3329..3403`, hash `3f2b559734c1`)

</details>

### `BYTES_ALIASES` (exported value)

- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `BYTES_ALIASES` to `new Set(["Bytes", "Bytes32", "Bytes64"])`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L132`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:132-132` (offsets `3404..3474`, hash `e10f72db7581`)

</details>

### `normalizeName` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `stripped` to `name.startsWith("step_") ? name.slice(5) : name`.
2. Returns result of: Calls `stripped .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2") .replace(/([a-z0-9])([A-Z])/g, "$1_…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L134-L142`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:134-142` (offsets `3476..3793`, hash `e049819c1aed`)

</details>

### `isObject` (function)

- **Inputs:** `v: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof v === "object" && v !== null && !Array.isArray(v)`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L144-L146`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:144-146` (offsets `3795..3925`, hash `b41a237c1ef8`)

</details>

### `normalizeAnchorStructFields` (function)

- **Inputs:** `rawFields: unknown`
- **Contract (declared/inferred):** Returns `CodamaStructFieldNode[]`

**Execution sequence:**
1. Returns `Array.isArray(rawFields) ? rawFields.filter(isObject).map((f) => ({ kind: "structFieldTyp…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L148-L156`, status: explained)</summary>

- Raw return type: `CodamaStructFieldNode[]`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:148-156` (offsets `3927..4230`, hash `1d2fc202c5f8`)

</details>

### `normalizeAnchorEnumVariants` (function)

- **Inputs:** `rawVariants: unknown`
- **Contract (declared/inferred):** Returns `CodamaEnumVariantNode[]`

**Execution sequence:**
1. Returns `Array.isArray(rawVariants) ? rawVariants.filter(isObject).map((v) => ({ name: String(v.na…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L158-L167`, status: explained)</summary>

- Raw return type: `CodamaEnumVariantNode[]`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:158-167` (offsets `4232..4601`, hash `9bf3e5923c5d`)

</details>

### `collectQuintErrorVariants` (exported function)

- **Inputs:** `ir: ModuleIR`
- **Contract (declared/inferred):** Returns `readonly { readonly base: string; readonly variant: string; }[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const def of ir.localTypedefs`:
   1. Sets `base` to `def.base ?? def.name`.
   2. **If** `!/(?:Error|Refusal)$/.test(base)`:
      1. **[Opaque expression]** `continue;` (`solana-idl.ts:L173`).
   3. Stores as `resolved`: Calls `ir.types.resolve(def.type)`.
   4. **If** `resolved.kind !== "sum"`:
      1. **[Opaque expression]** `continue;` (`solana-idl.ts:L175`).
   5. **Loops (for-of)** over `const v of ir.types.fields(resolved)`:
      1. Calls `out.push({ base, variant: v.fieldName })`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L169-L179`, status: explained)</summary>

- Raw return type: `readonly { readonly base: string; readonly variant: string; }[]`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:169-179` (offsets `4603..5111`, hash `e1c90c8c411b`)

</details>

### `normalizeAnchorType` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `CodamaTypeNode`

**Execution sequence:**
1. **If** `typeof raw === "string"`:
   1. **Matches** `raw`:
      **When** `"bool"`:
         1. Returns `{ kind: "booleanTypeNode" }`.
      **When** `"string"`:
         1. Returns `{ kind: "stringTypeNode" }`.
      **When** `"bytes"`:
         1. Returns `{ kind: "bytesTypeNode" }`.
      **When** `"pubkey"`:
      **When** `"publicKey"`:
         1. Returns `{ kind: "publicKeyTypeNode" }`.
      **When** `"u8"`:
      **When** `"i8"`:
      **When** `"u16"`:
      **When** `"i16"`:
      **When** `"u32"`:
      **When** `"i32"`:
      **When** `"u64"`:
      **When** `"i64"`:
      **When** `"u128"`:
      **When** `"i128"`:
      **When** `"f32"`:
      **When** `"f64"`:
         1. Returns `{ kind: "numberTypeNode", format: raw }`.
      **When** `default`:
         1. Returns `{ kind: "definedTypeLinkNode", name: raw }`.
2. **If** `!isObject(raw)`:
   1. Returns `{ kind: "unknownTypeNode" }`.
3. **If** `typeof raw.kind === "string"`:
   1. Returns `raw`.
4. **If** `"vec" in raw`:
   1. Returns `{ kind: "arrayTypeNode", item: normalizeAnchorType(raw.vec) }`.
5. **If** `"option" in raw || "coption" in raw`:
   1. Returns `{ kind: "optionTypeNode", item: normalizeAnchorType(raw.option ?? raw.coption) }`.
6. **If** `"array" in raw && Array.isArray(raw.array)`:
   1. Sets `[elem]` to `raw.array`.
   2. Returns `elem === "u8" ? { kind: "bytesTypeNode" } : { kind: "arrayTypeNode", item: normalizeAncho…`.
7. **If** `"defined" in raw`:
   1. Sets `def` to `raw.defined`.
   2. Sets `name` to `typeof def === "string" ? def : isObject(def) && typeof def.name === "string" ? def…`.
   3. Returns `{ kind: "definedTypeLinkNode", name }`.
8. **If** `raw.kind === "struct" || Array.isArray(raw.fields)`:
   1. Returns `{ kind: "structTypeNode", fields: normalizeAnchorStructFields(raw.fields) }`.
9. **If** `raw.kind === "enum" || Array.isArray(raw.variants)`:
   1. Returns `{ kind: "enumTypeNode", variants: normalizeAnchorEnumVariants(raw.variants) }`.
10. Returns `{ kind: "unknownTypeNode" }`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L181-L228`, status: explained)</summary>

- Raw return type: `CodamaTypeNode`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:181-228` (offsets `5113..6964`, hash `8b33f4e0e9b5`)

</details>

### `flattenAnchorAccounts` (function)

- **Inputs:** `rawAccounts: unknown`
- **Contract (declared/inferred):** Returns `CodamaInstructionAccountNode[]`

**Execution sequence:**
1. **If** `!Array.isArray(rawAccounts)`:
   1. Returns `[]`.
2. Sets `out` to `[]`.
3. **Loops (for-of)** over `const item of rawAccounts`:
   1. **If** `!isObject(item)`:
      1. **[Opaque expression]** `continue;` (`solana-idl.ts:L234`).
   2. **If** `Array.isArray(item.accounts)`:
      1. Calls `out.push(...flattenAnchorAccounts(item.accounts))`.
      2. **[Opaque expression]** `continue;` (`solana-idl.ts:L237`).
   3. Sets `rawSigner` to `item.isSigner ?? item.signer`.
   4. Sets `isSigner` to `rawSigner === "either" ? "either" : Boolean(rawSigner)`.
   5. Stores as `isWritable`: Calls `Boolean(item.isWritable ?? item.writable ?? item.isMut)`.
   6. Calls `out.push({ kind: "instructionAccountNode", name: String(item.name ?? ""), isSigner, isW…`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L230-L251`, status: explained)</summary>

- Raw return type: `CodamaInstructionAccountNode[]`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:230-251` (offsets `6966..7780`, hash `a119533d3982`)

</details>

### `normalizeAnchorStructDef` (function)

- **Inputs:** `rawType: unknown`
- **Contract (declared/inferred):** Returns `CodamaTypeNode`

**Execution sequence:**
1. **If** `!isObject(rawType)`:
   1. Returns `{ kind: "structTypeNode", fields: [] }`.
2. **If** `rawType.kind === "struct"`:
   1. Returns `{ kind: "structTypeNode", fields: normalizeAnchorStructFields(rawType.fields) }`.
3. **If** `rawType.kind === "enum"`:
   1. Returns `{ kind: "enumTypeNode", variants: normalizeAnchorEnumVariants(rawType.variants) }`.
4. Returns result of: Calls `normalizeAnchorType(rawType)`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L253-L262`, status: explained)</summary>

- Raw return type: `CodamaTypeNode`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:253-262` (offsets `7782..8227`, hash `f15fd8ef76fe`)

</details>

### `normalizeToCodama` (exported function)

- **Inputs:** `idl: unknown`
- **Contract (declared/inferred):** Returns `CodamaRootNode`

**Execution sequence:**
1. **If** `!isObject(idl)`:
   1. **Throws** `new Error("Solana IDL must be a JSON object (Codama v1 rootNode or Anchor 0.30+…`.
2. **If** `idl.kind === "rootNode" && isObject(idl.program)`:
   1. Sets `prog` to `idl.program`.
   2. Sets `instructions` to `Array.isArray(prog.instructions) ? prog.instructions.filter(isObject).map((ix) => (…`.
   3. Sets `accounts` to `Array.isArray(prog.accounts) ? prog.accounts.filter(isObject).map((acc) => ({ kind:…`.
   4. Sets `definedTypes` to `Array.isArray(prog.definedTypes) ? prog.definedTypes.filter(isObject).map((dt) => (…`.
   5. Sets `errors` to `Array.isArray(prog.errors) ? prog.errors.filter(isObject).map((err) => ({ kind: "er…`.
   6. Returns `{ kind: "rootNode", ...(typeof idl.standard === "string" ? { standard: idl.standard } : {…`.
3. **If** `Array.isArray(idl.instructions)`:
   1. Sets `meta` to `isObject(idl.metadata) ? idl.metadata : {}`.
   2. Stores as `progName`: Calls `String(meta.name ?? idl.name ?? "program")`.
   3. Sets `typeMap` to `new Map<string, CodamaTypeNode>()`.
   4. Sets `definedTypes` to `[]`.
   5. **If** `Array.isArray(idl.types)`:
      1. **Loops (for-of)** over `const t of idl.types`:
         1. **If** `!isObject(t) || typeof t.name !== "string"`:
            1. **[Opaque expression]** `continue;` (`solana-idl.ts:L330`).
         2. Stores as `normalized`: Calls `normalizeAnchorStructDef(t.type)`.
         3. Mutates state: Stores `t.name` → `normalized` in `typeMap`.
         4. Calls `definedTypes.push({ kind: "definedTypeNode", name: t.name, type: normalized })`.
   6. Stores as `instructions`: Calls `idl.instructions.filter(isObject).map((ix) => ({ kind: "instructionNode", name: String(…`.
   7. Sets `accounts` to `Array.isArray(idl.accounts) ? idl.accounts.filter(isObject).map((acc) => { const na…`.
   8. Sets `errors` to `Array.isArray(idl.errors) ? idl.errors.filter(isObject).map((err) => ({ kind: "erro…`.
   9. Returns `{ kind: "rootNode", standard: "codama", version: "1.0.0", program: { kind: "programNode",…`.
4. **Throws** `new Error("Unrecognized Solana IDL format: expected Codama v1 (`kind: \"rootNod…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L264-L384`, status: explained)</summary>

- Raw return type: `CodamaRootNode`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:264-384` (offsets `8229..12740`, hash `dedcc4973bce`)

</details>

### `canonicalJson` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `Array.isArray(value)`:
   1. Returns ``[${value.map(canonicalJson).join(",")}]``.
2. **If** `isObject(value)`:
   1. Stores as `keys`: Calls `Object.keys(value).sort()`.
   2. Returns ``{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}``.
3. Returns result of: Calls `JSON.stringify(value)`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L386-L393`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:386-393` (offsets `12742..13071`, hash `d4993128e607`)

</details>

### `computeIdlHash` (exported function)

- **Inputs:** `idl: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `normalized`: Calls `normalizeToCodama(idl)`.
2. Returns result of: Calls `createHash("sha256").update(canonicalJson(normalized)).digest("hex")`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L395-L398`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:395-398` (offsets `13073..13253`, hash `3f43020db520`)

</details>

### `aliasBaseName` (function)

- **Inputs:** `ir: ModuleIR`, `t: Json`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!t || typeof t !== "object" || t.kind !== "const"`:
   1. Returns `undefined`.
2. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)`.
3. Sets `raw` to `def?.base ?? String(t.name)`.
4. Returns `raw.includes("::") ? raw.split("::").pop() : raw`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L400-L405`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:400-405` (offsets `13255..13580`, hash `fbc40f60dad5`)

</details>

### `resolveSolanaIntFormat` (function)

- **Inputs:** `ir: ModuleIR`, `t: Json`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!t || typeof t !== "object"`:
   1. Returns `undefined`.
2. **If** `t.kind === "const"`:
   1. Stores as `base`: Calls `aliasBaseName(ir, t)`.
   2. **If** `base && SOLANA_INT_FORMATS[base]`:
      1. Returns `SOLANA_INT_FORMATS[base]`.
   3. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)`.
   4. **If** `def`:
      1. Returns result of: Calls `resolveSolanaIntFormat(ir, def.type)`.
3. Stores as `nk`: Calls `ir.types.numericKind(t)`.
4. **If** `nk && SOLANA_INT_FORMATS[nk]`:
   1. Returns `SOLANA_INT_FORMATS[nk]`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L407-L418`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:407-418` (offsets `13582..14123`, hash `47b3863ecc4d`)

</details>

### `isPubkeyType` (function)

- **Inputs:** `ir: ModuleIR`, `t: Json`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!t || typeof t !== "object" || t.kind !== "const"`:
   1. Returns `false`.
2. Stores as `base`: Calls `aliasBaseName(ir, t)`.
3. **If** `base && PUBKEY_ALIASES.has(base)`:
   1. Returns `true`.
4. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)`.
5. Returns `def ? isPubkeyType(ir, def.type) : false`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L420-L426`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:420-426` (offsets `14125..14473`, hash `9a3b6925ee05`)

</details>

### `isBytesType` (function)

- **Inputs:** `ir: ModuleIR`, `t: Json`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!t || typeof t !== "object" || t.kind !== "const"`:
   1. Returns `false`.
2. Stores as `base`: Calls `aliasBaseName(ir, t)`.
3. **If** `base && BYTES_ALIASES.has(base)`:
   1. Returns `true`.
4. Stores as `def`: Calls `ir.typedefs.find((d) => d.name === t.name || d.base === t.name)`.
5. Returns `def ? isBytesType(ir, def.type) : false`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L428-L434`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:428-434` (offsets `14475..14820`, hash `7571679a5589`)

</details>

### `unwrapCodamaType` (exported function)

- **Inputs:** `node: CodamaTypeNode`, `definedTypes: ReadonlyMap<string, CodamaTypeNode>`, `depth: number`
- **Contract (declared/inferred):** Returns `CodamaTypeNode`

**Execution sequence:**
1. **If** `depth > 12`:
   1. Returns `node`.
2. **If** `node.kind === "definedTypeLinkNode" && node.name`:
   1. Sets `target` to `definedTypes.get(node.name) ?? definedTypes.get(normalizeName(node.name))`.
   2. Returns `target ? unwrapCodamaType(target, definedTypes, depth + 1) : node`.
3. **If** `(node.kind === "sizePrefixTypeNode" || node.kind === "fixedSizeTypeNode") && no…`:
   1. Returns result of: Calls `unwrapCodamaType(node.type, definedTypes, depth + 1)`.
4. Returns `node`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L436-L450`, status: explained)</summary>

- Raw return type: `CodamaTypeNode`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:436-450` (offsets `14822..15412`, hash `02570db550f5`)

</details>

### `describeCodamaType` (exported function)

- **Inputs:** `node: CodamaTypeNode`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `node.kind === "numberTypeNode"`:
   1. Returns `node.format ?? "number"`.
2. **If** `node.kind === "publicKeyTypeNode"`:
   1. Returns `"publicKey"`.
3. **If** `node.kind === "booleanTypeNode"`:
   1. Returns `"bool"`.
4. **If** `node.kind === "stringTypeNode"`:
   1. Returns `"string"`.
5. **If** `node.kind === "bytesTypeNode"`:
   1. Returns `"bytes"`.
6. **If** `node.kind === "arrayTypeNode"`:
   1. Returns ``array<${node.item ? describeCodamaType(node.item) : "unknown"}>``.
7. **If** `node.kind === "definedTypeLinkNode"`:
   1. Returns `node.name ?? "defined"`.
8. Returns `node.kind`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L452-L461`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:452-461` (offsets `15414..15980`, hash `8e76e6d380ab`)

</details>

### `indexDefinedTypes` (exported function)

- **Inputs:** `program: CodamaRootNode["program"]`
- **Contract (declared/inferred):** Returns `Map<string, CodamaTypeNode>`

**Execution sequence:**
1. Sets `definedTypes` to `new Map<string, CodamaTypeNode>()`.
2. **Loops (for-of)** over `const dt of program.definedTypes`:
   1. Mutates state: Stores `dt.name` → `dt.type` in `definedTypes`.
   2. Mutates state: Stores `normalizeName(dt.name)` → `dt.type` in `definedTypes`.
3. Returns `definedTypes`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L463-L470`, status: explained)</summary>

- Raw return type: `Map<string, CodamaTypeNode>`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:463-470` (offsets `15982..16307`, hash `48c629ccbebe`)

</details>

### `checkScalarCodamaParity` (exported function)

- **Inputs:** `expected: ScalarSolanaExpectation`, `actual: CodamaTypeNode`, `subject: string`, `unboundedCode: "arg-unbounded-int" | "account-unbounded-int"`, `mismatchCode: "arg-type-mismatch" | "account-field-type-misma…`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `mismatch` to `(expectedDesc: string) => { issues.push({ code: mismatchCode, severity: "error", su…`.
2. **Matches** `expected.kind`:
   **When** `"int"`:
      1. **If** `actual.kind !== "numberTypeNode" || actual.format !== expected.format`:
         1. Calls `mismatch(expected.format)`.
      2. Returns `void`.
   **When** `"pubkey"`:
      1. **If** `actual.kind !== "publicKeyTypeNode"`:
         1. Calls `mismatch("Pubkey (publicKeyTypeNode)")`.
      2. Returns `void`.
   **When** `"bytes"`:
      1. **If** `actual.kind !== "bytesTypeNode" && !(actual.kind === "arrayTypeNode" && actual.…`:
         1. Calls `mismatch("Bytes (bytesTypeNode)")`.
      2. Returns `void`.
   **When** `"unbounded-int"`:
      1. Calls `issues.push({ code: unboundedCode, severity: "error", subject, message: `${subject}: ra…`.
      2. Returns `void`.
   **When** `"bool"`:
      1. **If** `actual.kind !== "booleanTypeNode"`:
         1. Calls `mismatch("bool")`.
      2. Returns `void`.
   **When** `"str"`:
      1. **If** `actual.kind !== "stringTypeNode"`:
         1. Calls `mismatch("str (stringTypeNode)")`.
      2. Returns `void`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L480-L523`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:480-523` (offsets `16588..18151`, hash `32878f21da1c`)

</details>

### `checkCodamaArrayNode` (exported function)

- **Inputs:** `actual: CodamaTypeNode`, `subject: string`, `mismatchCode: "arg-type-mismatch" | "account-field-type-misma…`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `CodamaTypeNode | undefined`

**Execution sequence:**
1. **If** `actual.kind === "arrayTypeNode" && actual.item`:
   1. Returns `actual.item`.
2. Calls `issues.push({ code: mismatchCode, severity: "error", subject, message: `${subject}: Qui…`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L525-L539`, status: explained)</summary>

- Raw return type: `CodamaTypeNode | undefined`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:525-539` (offsets `18153..18667`, hash `bbfa2c946810`)

</details>

### `resolveAccountFieldsOrReport` (exported function)

- **Inputs:** `accountName: string`, `idlAcc: CodamaAccountNode | undefined`, `definedTypes: ReadonlyMap<string, CodamaTypeNode>`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `{ readonly idlAcc: CodamaAccountNode; readonly fields: Map<string, CodamaStructFieldNode>; } | undefined`

**Execution sequence:**
1. **If** `!idlAcc`:
   1. Calls `issues.push({ code: "account-missing", severity: "error", subject: accountName, message…`.
   2. Returns `undefined`.
2. Stores as `dataStruct`: Calls `unwrapCodamaType(idlAcc.data, definedTypes)`.
3. Sets `fields` to `new Map((dataStruct.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
4. Returns `{ idlAcc, fields }`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L541-L559`, status: explained)</summary>

- Raw return type: `{ readonly idlAcc: CodamaAccountNode; readonly fields: Map<string, CodamaStructFieldNode>; } | undefined`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:541-559` (offsets `18669..19415`, hash `b2b81ee02f21`)

</details>

### `checkTypeParity` (function)

- **Inputs:** `ir: ModuleIR`, `quintType: Json`, `codamaNode: CodamaTypeNode`, `definedTypes: ReadonlyMap<string, CodamaTypeNode>`, `subject: string`, `unboundedCode: "arg-unbounded-int" | "account-unbounded-int"`, `mismatchCode: "arg-type-mismatch" | "account-field-type-misma…`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `actual`: Calls `unwrapCodamaType(codamaNode, definedTypes)`.
2. Stores as `intFmt`: Calls `resolveSolanaIntFormat(ir, quintType)`.
3. **If** `intFmt`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "int", format: intFmt }, actual, subject, unboundedCode…`.
4. **If** `isPubkeyType(ir, quintType)`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "pubkey" }, actual, subject, unboundedCode, mismatchCod…`.
5. **If** `isBytesType(ir, quintType)`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "bytes" }, actual, subject, unboundedCode, mismatchCode…`.
6. Stores as `resolved`: Calls `ir.types.resolve(quintType)`.
7. **If** `resolved.kind === "int"`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "unbounded-int", label: ir.types.numericKind(quintType)…`.
8. **If** `resolved.kind === "bool"`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "bool" }, actual, subject, unboundedCode, mismatchCode,…`.
9. **If** `resolved.kind === "str"`:
   1. Returns result of: Calls `checkScalarCodamaParity({ kind: "str" }, actual, subject, unboundedCode, mismatchCode, …`.
10. **If** `resolved.kind === "list" || resolved.kind === "set"`:
   1. Stores as `item`: Calls `checkCodamaArrayNode(actual, subject, mismatchCode, issues)`.
   2. **If** `item`:
      1. Calls `checkTypeParity(ir, resolved.elem, item, definedTypes, `${subject}[]`, unboundedCode, m…`.
   3. Returns `void`.
11. **If** `resolved.kind === "rec"`:
   1. **If** `actual.kind !== "structTypeNode"`:
      1. Calls `issues.push({ code: mismatchCode, severity: "error", subject, message: `${subject}: Qui…`.
      2. Returns `void`.
   2. Sets `idlFields` to `new Map((actual.fields ?? []).map((f) => [normalizeName(f.name), f]))`.
   3. **Loops (for-of)** over `const qf of ir.types.fields(resolved)`:
      1. Stores as `match`: Calls `idlFields.get(normalizeName(qf.fieldName))`.
      2. **If** `!match`:
         1. Calls `issues.push({ code: mismatchCode, severity: "error", subject: `${subject}.${qf.fieldNam…`.
         **Otherwise:**
            1. Calls `checkTypeParity(ir, qf.fieldType, match.type, definedTypes, `${subject}.${qf.fieldName}…`.
   4. Returns `void`.
12. **If** `resolved.kind === "sum"`:
   1. **If** `actual.kind !== "enumTypeNode"`:
      1. Calls `issues.push({ code: mismatchCode, severity: "error", subject, message: `${subject}: Qui…`.
      2. Returns `void`.
   2. Sets `idlVariants` to `new Set((actual.variants ?? []).map((v) => normalizeName(v.name)))`.
   3. **Loops (for-of)** over `const qv of ir.types.fields(resolved)`:
      1. **If** `!idlVariants.has(normalizeName(qv.fieldName))`:
         1. Calls `issues.push({ code: mismatchCode, severity: "error", subject: `${subject}::${qv.fieldNa…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L561-L636`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:561-636` (offsets `19417..22817`, hash `f45d5c336f24`)

</details>

### `readRecordedSdkHash` (exported function)

- **Inputs:** `sdkDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const name of [".vibestack-idl-hash", "codama.hash", ".idl-hash…`:
   1. Stores as `file`: Calls `path.join(sdkDir, name)`.
   2. **If** `fs.existsSync(file)`:
      1. Stores as `text`: Calls `fs.readFileSync(file, "utf8").trim()`.
      2. **If** `text`:
         1. Returns `text`.
2. **Loops (for-of)** over `const name of ["index.ts", "index.js"]`:
   1. Stores as `file`: Calls `path.join(sdkDir, name)`.
   2. **If** `!fs.existsSync(file)`:
      1. **[Opaque expression]** `continue;` (`solana-idl.ts:L648`).
   3. Stores as `match`: Calls `fs.readFileSync(file, "utf8").match(/vibestack-idl-hash:\s*([0-9a-f]{64})/i)`.
   4. **If** `match?.[1]`:
      1. Returns `match[1]`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L638-L653`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:638-653` (offsets `22819..23427`, hash `b9bcc3f02ba1`)

</details>

### `checkCodamaSdkHash` (exported function)

- **Inputs:** `idl: unknown`, `opts: { readonly sdkHash?: string; readonly sdkDir?: …`
- **Contract (declared/inferred):** Returns `CodamaParityIssue | undefined`

**Execution sequence:**
1. **If** `opts.sdkHash === undefined && opts.sdkDir === undefined`:
   1. Returns `undefined`.
2. Stores as `expectedHash`: Calls `computeIdlHash(idl)`.
3. Sets `actualHash` to `opts.sdkHash ?? (opts.sdkDir ? readRecordedSdkHash(opts.sdkDir) : undefined)`.
4. **If** `!actualHash || actualHash !== expectedHash`:
   1. Returns `{ code: "sdk-stale", severity: "error", subject: opts.sdkDir ?? opts.subject, message: `C…`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L655-L671`, status: explained)</summary>

- Raw return type: `CodamaParityIssue | undefined`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:655-671` (offsets `23429..24176`, hash `ee6c02bc5571`)

</details>

### `declaredRec` (function)

- **Inputs:** `ir: ModuleIR`, `t0: Json`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `resolved`: Calls `ir.types.resolve(t0)`.
2. **If** `resolved.kind !== "rec"`:
   1. Returns `resolved`.
3. Sets `decl` to `t0.kind === "const" ? ir.types.typedef(t0.name) : ir.types.named(t0, "rec")`.
4. Returns `decl ? ir.types.resolve(decl.type) : resolved`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L673-L678`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:673-678` (offsets `24178..24469`, hash `cc62def01069`)

</details>

### `checkAccountsParity` (function)

- **Inputs:** `ir: ModuleIR`, `program: CodamaProgramNode`, `definedTypes: ReadonlyMap<string, CodamaTypeNode>`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!ir.roles.stateType`:
   1. Returns `void`.
2. Stores as `resolvedState`: Calls `declaredRec(ir, ir.roles.stateType)`.
3. **If** `resolvedState.kind !== "rec"`:
   1. Returns `void`.
4. Sets `accountsByNorm` to `new Map<string, CodamaAccountNode>()`.
5. **Loops (for-of)** over `const acc of program.accounts`:
   1. Mutates state: Stores `normalizeName(acc.name)` → `acc` in `accountsByNorm`.
6. Sets `accountSpecs` to `[]`.
7. **Loops (for-of)** over `const field of ir.types.fields(resolvedState)`:
   1. Stores as `fResolved`: Calls `ir.types.resolve(field.fieldType)`.
   2. **If** `fResolved.kind === "fun"`:
      1. Stores as `valResolved`: Calls `declaredRec(ir, fResolved.res)`.
      2. **If** `valResolved.kind === "rec"`:
         1. Sets `named` to `fResolved.res.kind === "const" ? ir.types.typedef(fResolved.res.name) : ir.types.na…`.
         2. Calls `accountSpecs.push({ name: named?.base ?? named?.name ?? field.fieldName, record: valRes…`.
8. **If** `!accountSpecs.length && program.accounts.length === 1`:
   1. Calls `accountSpecs.push({ name: program.accounts[0].name, record: resolvedState })`.
9. **Loops (for-of)** over `const specAcc of accountSpecs`:
   1. Stores as `normAcc`: Calls `normalizeName(specAcc.name)`.
   2. Sets `idlAcc` to `accountsByNorm.get(normAcc) ?? (program.accounts.length === 1 ? program.accounts[0]…`.
   3. Stores as `matchedAcc`: Calls `resolveAccountFieldsOrReport(specAcc.name, idlAcc, definedTypes, issues)`.
   4. **If** `!matchedAcc`:
      1. **[Opaque expression]** `continue;` (`solana-idl.ts:L719`).
   5. Sets `{ idlAcc: resolvedAcc, fields: idlField…` to `matchedAcc`.
   6. **Loops (for-of)** over `const qf of ir.types.fields(specAcc.record)`:
      1. Stores as `fNorm`: Calls `normalizeName(qf.fieldName)`.
      2. Stores as `idlField`: Calls `idlFields.get(fNorm)`.
      3. **If** `!idlField`:
         1. Calls `issues.push({ code: "account-field-missing", severity: "error", subject: `${specAcc.nam…`.
         2. **[Opaque expression]** `continue;` (`solana-idl.ts:L731`).
      4. Calls `checkTypeParity( ir, qf.fieldType, idlField.type, definedTypes, `${specAcc.name}.${qf.f…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L680-L745`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:680-745` (offsets `24471..26843`, hash `b56cca3860c7`)

</details>

### `checkErrorsParity` (function)

- **Inputs:** `ir: ModuleIR`, `program: CodamaProgramNode`, `issues: CodamaParityIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `idlErrors` to `new Set(program.errors.map((e) => normalizeName(e.name)))`.
2. **Loops (for-of)** over `const t of ir.roles.transitions`:
   1. **If** `!t.guard`:
      1. **[Opaque expression]** `continue;` (`solana-idl.ts:L751`).
   2. Stores as `guardNorm`: Calls `normalizeName(t.guard)`.
   3. Stores as `strippedGuard`: Calls `guardNorm.replace(/^can_/, "")`.
   4. Sets `candidates` to `[ guardNorm, `${guardNorm}_failed`, strippedGuard, `${strippedGuard}_failed`, `${st…`.
   5. **If** `!candidates.some((c) => idlErrors.has(c))`:
      1. Calls `issues.push({ code: "error-missing", severity: "error", subject: t.guard, message: `Gua…`.
3. **Loops (for-of)** over `const { base, variant } of collectQuintErrorVariants(ir)`:
   1. **If** `!idlErrors.has(normalizeName(variant))`:
      1. Calls `issues.push({ code: "error-missing", severity: "error", subject: `${base}::${variant}`,…`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L747-L781`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:747-781` (offsets `26845..28044`, hash `9f1ff8a578c8`)

</details>

### `validateCodamaParity` (exported function)

- **Inputs:** `ir: ModuleIR`, `idl: unknown`, `options: CodamaParityOptions`
- **Contract (declared/inferred):** Returns `CodamaParityIssue[]`

**Execution sequence:**
1. Sets `root` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: root = normalizeToCodama(idl).
   **On failure** (`error (error)`):
      1. Returns `[{ code: "invalid-idl", severity: "error", subject: ir.name, message: error instanceof Er…`.
3. Sets `issues` to `[]`.
4. Sets `program` to `root.program`.
5. Stores as `definedTypes`: Calls `indexDefinedTypes(program)`.
6. Sets `unmodeled` to `new Set( [...(options.unmodeledInstructions ?? [])].map((n) => normalizeName(n)), )`.
7. Sets `ixByNorm` to `new Map<string, CodamaInstructionNode>()`.
8. **Loops (for-of)** over `const ix of program.instructions`:
   1. Mutates state: Stores `normalizeName(ix.name)` → `ix` in `ixByNorm`.
9. Sets `matchedIxs` to `new Set<string>()`.
10. **Loops (for-of)** over `const t of ir.roles.transitions`:
   1. Stores as `tNorm`: Calls `normalizeName(t.name)`.
   2. Stores as `ix`: Calls `ixByNorm.get(tNorm)`.
   3. **If** `!ix`:
      1. Calls `issues.push({ code: "instruction-missing", severity: "error", subject: t.name, message:…`.
      2. **[Opaque expression]** `continue;` (`solana-idl.ts:L823`).
   4. Calls `matchedIxs.add(tNorm)`.
   5. Stores as `hasSender`: Calls `t.params.some((p) => p.name === SENDER)`.
   6. **If** `hasSender`:
      1. Stores as `hasRequiredSigner`: Calls `ix.accounts.some((acc) => acc.isSigner === true)`.
      2. **If** `!hasRequiredSigner`:
         1. Stores as `hasOptionalSigner`: Calls `ix.accounts.some((acc) => acc.isSigner === "either")`.
         2. **If** `hasOptionalSigner && !options.allowOptionalSigner`:
            1. Calls `issues.push({ code: "signer-ambiguous", severity: "error", subject: t.name, message: `P…`.
            **Otherwise:**
               1. **If** `!hasOptionalSigner`:
                  1. Calls `issues.push({ code: "signer-missing", severity: "error", subject: t.name, message: `P0 …`.
   7. Sets `ixAccountNames` to `new Set(ix.accounts.map((a) => normalizeName(a.name)))`.
   8. Sets `ixArgsByNorm` to `new Map(ix.arguments.map((a) => [normalizeName(a.name), a]))`.
   9. Sets `matchedArgs` to `new Set<string>()`.
   10. **Loops (for-of)** over `const p of t.params`:
      1. **If** `p.name === SENDER`:
         1. **[Opaque expression]** `continue;` (`solana-idl.ts:L855`).
      2. Stores as `pNorm`: Calls `normalizeName(p.name)`.
      3. Stores as `idlArg`: Calls `ixArgsByNorm.get(pNorm)`.
      4. **If** `!idlArg`:
         1. **If** `isPubkeyType(ir, p.type) && ixAccountNames.has(pNorm)`:
            1. **[Opaque expression]** `continue;` (`solana-idl.ts:L859`).
         2. Stores as `resolved`: Calls `ir.types.resolve(p.type)`.
         3. **If** `resolved.kind === "int" && !resolveSolanaIntFormat(ir, p.type)`:
            1. Calls `issues.push({ code: "arg-unbounded-int", severity: "error", subject: `${t.name}.${p.nam…`.
         4. Calls `issues.push({ code: "arg-missing", severity: "error", subject: `${t.name}.${p.name}`, m…`.
         5. **[Opaque expression]** `continue;` (`solana-idl.ts:L875`).
      5. Calls `matchedArgs.add(pNorm)`.
      6. Calls `checkTypeParity( ir, p.type, idlArg.type, definedTypes, `${t.name}.${p.name}`, "arg-unb…`.
   11. **Loops (for-of)** over `const [argNorm, idlArg] of ixArgsByNorm`:
      1. **If** `!matchedArgs.has(argNorm) && argNorm !== "discriminator"`:
         1. Calls `issues.push({ code: "arg-extra", severity: "error", subject: `${ix.name}.${idlArg.name}…`.
11. **Loops (for-of)** over `const [ixNorm, ix] of ixByNorm`:
   1. **If** `!matchedIxs.has(ixNorm) && !unmodeled.has(ixNorm)`:
      1. Calls `issues.push({ code: "instruction-undocumented", severity: "error", subject: ix.name, me…`.
12. Calls `checkAccountsParity(ir, program, definedTypes, issues)`.
13. Calls `checkErrorsParity(ir, program, issues)`.
14. Stores as `sdkIssue`: Calls `checkCodamaSdkHash(root, { sdkHash: options.sdkHash, sdkDir: options.sdkDir, subject: i…`.
15. **If** `sdkIssue`:
   1. Calls `issues.push(sdkIssue)`.
16. Returns `issues`.

<details>
<summary>Details & Provenance (`solana-idl.ts:L783-L924`, status: explained)</summary>

- Raw return type: `CodamaParityIssue[]`
- Source span: `packages/vibestack/src/targets/solana-idl.ts:783-924` (offsets `28046..32780`, hash `d0a6610485c8`)

</details>
