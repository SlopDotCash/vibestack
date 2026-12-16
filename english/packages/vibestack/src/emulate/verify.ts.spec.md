# Module Specification: `verify.ts`

- **Source:** `packages/vibestack/src/emulate/verify.ts` (TypeScript, rev `5936cb15dfda`)
- **Coverage:** 43 explained · 0 partial · 0 opaque (43 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `VolatileKind` | "uuid" \| "iso-date" \| "unix-timestamp" \| "request-id" \| "nonce" \| "signature" — *Intent: Volatile value class normalized away during shape comparison.* | `verify.ts:L43` |
| export type | `ShapeNode` | \| { readonly kind: "null" } \| { readonly kind: "boolean" } \| { readonly kind: "number"; readonly volatile?: "unix-times… — *Intent: Canonical structural JSON type representation.* | `verify.ts:L46-L54` |
| export interface | `ResponseShape` | readonly `status: number`, readonly `contentType: string`, readonly `body: ShapeNode` — *Intent: Structural HTTP response contract shape.* | `verify.ts:L57-L61` |
| export interface | `ExtractShapeOptions` | readonly `ignoreKeys?: readonly string[]`, readonly `stripVolatileKeys?: boolean` — *Intent: Options controlling {@link extractShape}.* | `verify.ts:L64-L68` |
| export interface | `DiffShapesOptions` | readonly `allowExtraKeys?: boolean`, readonly `ignoreContentTypeParams?: boolean` — *Intent: Options controlling {@link diffShapes}.* | `verify.ts:L71-L76` |
| export interface | `ShapeDiffIssue` | readonly `path: string`, readonly `kind: \| "status" \| "content-type" \| "missing-key" \| "extra-key" \| "type-misma…`, readonly `expected: string`, readonly `actual: string`, readonly `message: string` — *Intent: Single structural contract mismatch reported by {@link diffShapes}.* | `verify.ts:L79-L91` |
| export interface | `ShapeDiffResult` | readonly `ok: boolean`, readonly `issues: readonly ShapeDiffIssue[]` — *Intent: Outcome returned by {@link diffShapes}.* | `verify.ts:L94-L97` |
| export interface | `BinaryBodyCapture` | readonly `kind: "binary"`, readonly `contentType: string`, readonly `byteLength: number`, readonly `sha256: string` — *Intent: Structured binary body summary emitted when capturing binary media types (`image/*`, `audio/*`, `video/*`, etc.).* | `verify.ts:L460-L465` |
| export interface | `ParsedSseFrame` | readonly `id?: string`, readonly `event?: string`, readonly `data: unknown` — *Intent: Single parsed Server-Sent Event frame emitted when capturing `text/event-stream` responses.* | `verify.ts:L468-L472` |
| export interface | `CaptureExchangeOptions` | readonly `method?: string`, readonly `url: string`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: unknown`, readonly `extractOptions?: ExtractShapeOptions`, readonly `fetchImpl?: typeof fetch`, readonly `signal?: AbortSignal`, readonly `timeoutMs?: number`, readonly `maxBodyBytes?: number` — *Intent: Options for {@link captureExchange}.* | `verify.ts:L475-L485` |
| export interface | `CapturedExchange` | readonly `version: 1`, readonly `capturedAt: string`, readonly `request: { readonly method: string; readonly url: string; readonly headers: Reco…`, readonly `response: { readonly status: number; readonly contentType: string; readonly heade…`, readonly `shape: ResponseShape` — *Intent: Redacted HTTP request/response contract artifact produced by {@link captureExchange}.* | `verify.ts:L488-L504` |
| export interface | `VerifyEmulatorParityOptions` | readonly `realCapture: CapturedExchange`, readonly `emulatorOrigin: string`, readonly `path: string`, readonly `method?: string`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: unknown`, readonly `diffOptions?: DiffShapesOptions`, readonly `fetchImpl?: typeof fetch`, readonly `signal?: AbortSignal`, readonly `timeoutMs?: number`, readonly `maxBodyBytes?: number` — *Intent: Options for {@link verifyEmulatorParity}.* | `verify.ts:L684-L696` |
| export interface | `ParityVerificationResult` | readonly `ok: boolean`, readonly `verifiedAt: string`, readonly `emulatorUrl: string`, readonly `method: string`, readonly `expectedShape: ResponseShape`, readonly `actualShape: ResponseShape`, readonly `issues: readonly ShapeDiffIssue[]` — *Intent: Result of comparing a local emulator response against a captured real-API exchange.* | `verify.ts:L699-L707` |

## Behaviors

### `classifyVolatileString` (function)

- **Inputs:** `value: string`, `key?: string`
- **Contract (declared/inferred):** Returns `VolatileKind | undefined`

**Execution sequence:**
1. **If** `UUID_RE.test(value)`:
   1. Returns `"uuid"`.
2. **If** `ISO_DATE_RE.test(value)`:
   1. Returns `"iso-date"`.
3. **If** `REQUEST_ID_RE.test(value)`:
   1. Returns `"request-id"`.
4. Stores as `lowerKey`: Calls `key?.toLowerCase()`.
5. **If** `lowerKey === "nonce"`:
   1. Returns `"nonce"`.
6. **If** `lowerKey === "signature" || lowerKey === "sig"`:
   1. Returns `"signature"`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`verify.ts:L116-L124`, status: explained)</summary>

- Raw return type: `VolatileKind | undefined`
- Source span: `packages/vibestack/src/emulate/verify.ts:116-124` (offsets `3671..4084`, hash `d3bda53866b3`)

</details>

### `isUnixTimestamp` (function)

- **Inputs:** `value: number`, `key?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!Number.isInteger(value)`:
   1. Returns `false`.
2. Sets `looksLikeSec` to `value >= 1_000_000_000 && value <= 9_999_999_999`.
3. Sets `looksLikeMs` to `value >= 1_000_000_000_000 && value <= 9_999_999_999_999`.
4. **If** `!looksLikeSec && !looksLikeMs`:
   1. Returns `false`.
5. **If** `!key`:
   1. Returns `true`.
6. Stores as `lower`: Calls `key.toLowerCase()`.
7. Returns `lower.includes("time") || lower.includes("created") || lower.includes("updated") || lower…`.

<details>
<summary>Details & Provenance (`verify.ts:L126-L145`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/verify.ts:126-145` (offsets `4086..4740`, hash `fc04c0ade10a`)

</details>

### `shapeSignature` (function)

- **Inputs:** `node: ShapeNode`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Matches** `node.kind`:
   **When** `"null"`:
   **When** `"boolean"`:
   **When** `"number"`:
   **When** `"string"`:
   **When** `"unknown"`:
      1. Returns `node.kind`.
   **When** `"array"`:
      1. Returns ``array<${shapeSignature(node.item)}>``.
   **When** `"object"`:
      1. Stores as `entries`: Calls `Object.keys(node.fields) .sort() .map((k) => `${k}:${shapeSignature(node.fields[k]!)}`)`.
      2. Returns ``{${entries.join(",")}}``.
   **When** `"union"`:
      1. Returns result of: Calls `node.variants.map(shapeSignature).sort().join("|")`.

<details>
<summary>Details & Provenance (`verify.ts:L147-L166`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/verify.ts:147-166` (offsets `4742..5286`, hash `7d05b7cea651`)

</details>

### `mergeShapes` (function)

- **Inputs:** `a: ShapeNode`, `b: ShapeNode`
- **Contract (declared/inferred):** Returns `ShapeNode`

**Execution sequence:**
1. **If** `a.kind === "unknown"`:
   1. Returns `b`.
2. **If** `b.kind === "unknown"`:
   1. Returns `a`.
3. **If** `a.kind === b.kind`:
   1. **If** `a.kind === "null" || a.kind === "boolean"`:
      1. Returns `a`.
   2. **If** `a.kind === "number" && b.kind === "number"`:
      1. Returns `a.volatile === b.volatile ? a : { kind: "number" }`.
   3. **If** `a.kind === "string" && b.kind === "string"`:
      1. Returns `a.volatile === b.volatile ? a : { kind: "string" }`.
   4. **If** `a.kind === "array" && b.kind === "array"`:
      1. **If** `a.empty`:
         1. Returns `b`.
      2. **If** `b.empty`:
         1. Returns `a`.
      3. Returns `{ kind: "array", item: mergeShapes(a.item, b.item) }`.
   5. **If** `a.kind === "object" && b.kind === "object"`:
      1. Sets `fields` to `{}`.
      2. Sets `keys` to `new Set([...Object.keys(a.fields), ...Object.keys(b.fields)])`.
      3. **Loops (for-of)** over `const key of [...keys].sort()`:
         1. Sets `left` to `a.fields[key]`.
         2. Sets `right` to `b.fields[key]`.
         3. **If** `left && right`:
            1. Mutates state: fields[key] = mergeShapes(left, right).
            **Otherwise:**
               1. **If** `left`:
                  1. Mutates state: fields[key] = mergeShapes(left, { kind: "null" }).
                  **Otherwise:**
                     1. **If** `right`:
                        1. Mutates state: fields[key] = mergeShapes({ kind: "null" }, right).
      4. Returns `{ kind: "object", fields }`.
4. Sets `flat` to `[]`.
5. Sets `push` to `(node: ShapeNode): void => { if (node.kind === "union") { for (const v of node.vari…`.
6. Calls `push(a)`.
7. Calls `push(b)`.
8. Returns `flat.length === 1 ? flat[0]! : { kind: "union", variants: flat }`.

<details>
<summary>Details & Provenance (`verify.ts:L168-L209`, status: explained)</summary>

- Raw return type: `ShapeNode`
- Source span: `packages/vibestack/src/emulate/verify.ts:168-209` (offsets `5288..6929`, hash `fc8d3ad43761`)

</details>

### `extractShape` (exported function)

- **Author intent (jsdoc):** Extract a canonical structural JSON shape, normalizing volatile values and stripping ignored keys.
- **Inputs:** `value: unknown`, `options?: ExtractShapeOptions`
- **Contract (declared/inferred):** Returns `ShapeNode`

**Execution sequence:**
1. Sets `ignore` to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`.
2. Sets `stripVolatileKeys` to `options?.stripVolatileKeys ?? true`.
3. Sets `visit` to `(val: unknown, key?: string): ShapeNode => { if (val === null || val === undefined)…`.
4. Returns result of: Calls `visit(value)`.

<details>
<summary>Details & Provenance (`verify.ts:L212-L248`, status: explained)</summary>

- Raw return type: `ShapeNode`
- Source span: `packages/vibestack/src/emulate/verify.ts:212-248` (offsets `7037..8658`, hash `ac1919eccab4`)

</details>

### `normalizeContentType` (exported function)

- **Author intent (jsdoc):** Normalize a `content-type` header to its media type (e.g. `application/json`).
- **Inputs:** `contentType: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `contentType.split(";")[0]!.trim().toLowerCase()`.

<details>
<summary>Details & Provenance (`verify.ts:L251-L253`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/verify.ts:251-253` (offsets `8746..8873`, hash `27419bae3d8e`)

</details>

### `isShapeNode` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `isShapeNodeLike(value)`.

<details>
<summary>Details & Provenance (`verify.ts:L255-L257`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/verify.ts:255-257` (offsets `8875..8968`, hash `57f4e0f11f2e`)

</details>

### `isResponseShape` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `isResponseShapeLike(value)`.

<details>
<summary>Details & Provenance (`verify.ts:L259-L261`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/verify.ts:259-261` (offsets `8970..9075`, hash `aeda5a021319`)

</details>

### `describeShape` (function)

- **Inputs:** `node: ShapeNode`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Matches** `node.kind`:
   **When** `"null"`:
   **When** `"boolean"`:
   **When** `"number"`:
   **When** `"string"`:
   **When** `"unknown"`:
      1. Returns `node.kind`.
   **When** `"array"`:
      1. Returns `node.empty ? "array<empty>" : `array<${describeShape(node.item)}>``.
   **When** `"object"`:
      1. Returns ``object{${Object.keys(node.fields).sort().join(", ")}}``.
   **When** `"union"`:
      1. Returns result of: Calls `node.variants.map(describeShape).join(" | ")`.

<details>
<summary>Details & Provenance (`verify.ts:L263-L278`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/verify.ts:263-278` (offsets `9077..9539`, hash `d3d2e920e09b`)

</details>

### `stripIgnoredFromNode` (function)

- **Inputs:** `node: ShapeNode`, `ignore: ReadonlySet<string>`, `stripVolatileKeys: boolean`
- **Contract (declared/inferred):** Returns `ShapeNode`

**Execution sequence:**
1. **If** `node.kind === "object"`:
   1. Sets `fields` to `{}`.
   2. **Loops (for-of)** over `const [k, v] of Object.entries(node.fields)`:
      1. Stores as `lower`: Calls `k.toLowerCase()`.
      2. **If** `ignore.has(lower)`:
         1. **[Opaque expression]** `continue;` (`verify.ts:L285`).
      3. **If** `stripVolatileKeys && DEFAULT_VOLATILE_KEYS.has(lower)`:
         1. **[Opaque expression]** `continue;` (`verify.ts:L286`).
      4. Mutates state: fields[k] = stripIgnoredFromNode(v, ignore, stripVolatileKeys).
   3. Returns `{ kind: "object", fields }`.
2. **If** `node.kind === "array"`:
   1. Returns `{ ...node, item: stripIgnoredFromNode(node.item, ignore, stripVolatileKeys) }`.
3. **If** `node.kind === "union"`:
   1. Returns `{ kind: "union", variants: node.variants.map((v) => stripIgnoredFromNode(v, ignore, strip…`.
4. Returns `node`.

<details>
<summary>Details & Provenance (`verify.ts:L280-L298`, status: explained)</summary>

- Raw return type: `ShapeNode`
- Source span: `packages/vibestack/src/emulate/verify.ts:280-298` (offsets `9541..10360`, hash `8371821867cb`)

</details>

### `isNullableShape` (function)

- **Inputs:** `node: ShapeNode`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `node.kind === "null" || (node.kind === "union" && node.variants.some((v) => v.kind === "n…`.

<details>
<summary>Details & Provenance (`verify.ts:L300-L302`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/verify.ts:300-302` (offsets `10362..10522`, hash `78ee7fd04bd3`)

</details>

### `diffNodes` (function)

- **Inputs:** `expected: ShapeNode`, `actual: ShapeNode`, `path: string`, `issues: ShapeDiffIssue[]`, `allowExtraKeys: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `expected.kind === "unknown" || actual.kind === "unknown"`:
   1. Returns `void`.
2. **If** `expected.kind === "union"`:
   1. Sets `actualVariants` to `actual.kind === "union" ? actual.variants : [actual]`.
   2. Stores as `allSatisfied`: Calls `actualVariants.every((av) => expected.variants.some((ev) => { const probe: ShapeDiffIss…`.
   3. **If** `!allSatisfied`:
      1. Sets `isNullability` to `actual.kind === "null" || expected.variants.some((v) => v.kind === "null")`.
      2. Calls `issues.push({ path, kind: isNullability ? "nullability-mismatch" : "type-mismatch", exp…`.
   4. Returns `void`.
3. **If** `actual.kind === "union"`:
   1. Stores as `hasNull`: Calls `actual.variants.some((v) => v.kind === "null")`.
   2. Calls `issues.push({ path, kind: hasNull ? "nullability-mismatch" : "type-mismatch", expected:…`.
   3. Returns `void`.
4. **If** `expected.kind !== actual.kind`:
   1. Sets `isNullability` to `expected.kind === "null" || actual.kind === "null"`.
   2. Calls `issues.push({ path, kind: isNullability ? "nullability-mismatch" : "type-mismatch", exp…`.
   3. Returns `void`.
5. **If** `expected.kind === "array" && actual.kind === "array"`:
   1. **If** `expected.empty || actual.empty`:
      1. Returns `void`.
   2. Sets `itemIssues` to `[]`.
   3. Calls `diffNodes(expected.item, actual.item, `${path}[]`, itemIssues, allowExtraKeys)`.
   4. **Loops (for-of)** over `const issue of itemIssues`:
      1. Calls `issues.push(issue)`.
   5. Returns `void`.
6. **If** `expected.kind === "object" && actual.kind === "object"`:
   1. **Loops (for-of)** over `const key of Object.keys(expected.fields).sort()`:
      1. Sets `childPath` to ``${path}.${key}``.
      2. Sets `expectedField` to `expected.fields[key]`.
      3. **If** `!Object.hasOwn(actual.fields, key)`:
         1. **If** `isNullableShape(expectedField)`:
            1. **[Opaque expression]** `continue;` (`verify.ts:L374`).
         2. Calls `issues.push({ path: childPath, kind: "missing-key", expected: describeShape(expectedFie…`.
         3. **[Opaque expression]** `continue;` (`verify.ts:L382`).
      4. Calls `diffNodes(expectedField, actual.fields[key]!, childPath, issues, allowExtraKeys)`.
   2. **If** `!allowExtraKeys`:
      1. **Loops (for-of)** over `const key of Object.keys(actual.fields).sort()`:
         1. **If** `!Object.hasOwn(expected.fields, key)`:
            1. Sets `childPath` to ``${path}.${key}``.
            2. Calls `issues.push({ path: childPath, kind: "extra-key", expected: "<absent>", actual: describ…`.

<details>
<summary>Details & Provenance (`verify.ts:L304-L401`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/verify.ts:304-401` (offsets `10524..13893`, hash `5d318ee1140b`)

</details>

### `diffShapes` (exported function)

- **Author intent (jsdoc):** Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.
- **Inputs:** `expected: ResponseShape | ShapeNode | unknown`, `actual: ResponseShape | ShapeNode | unknown`, `options?: DiffShapesOptions`
- **Contract (declared/inferred):** Returns `ShapeDiffResult`

**Execution sequence:**
1. Sets `issues` to `[]`.
2. Sets `allowExtraKeys` to `options?.allowExtraKeys ?? false`.
3. Sets `ignore` to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`.
4. Sets `stripVolatileKeys` to `options?.stripVolatileKeys ?? true`.
5. Sets `ignoreContentTypeParams` to `options?.ignoreContentTypeParams ?? true`.
6. **If** `isResponseShape(expected) && isResponseShape(actual)`:
   1. **If** `expected.status !== actual.status`:
      1. Calls `issues.push({ path: "$.status", kind: "status", expected: String(expected.status), actu…`.
   2. Sets `expCt` to `ignoreContentTypeParams ? normalizeContentType(expected.contentType) : expected.con…`.
   3. Sets `actCt` to `ignoreContentTypeParams ? normalizeContentType(actual.contentType) : actual.content…`.
   4. **If** `expCt !== actCt`:
      1. Calls `issues.push({ path: "$.contentType", kind: "content-type", expected: expCt, actual: act…`.
   5. Stores as `expBody`: Calls `stripIgnoredFromNode(expected.body, ignore, stripVolatileKeys)`.
   6. Stores as `actBody`: Calls `stripIgnoredFromNode(actual.body, ignore, stripVolatileKeys)`.
   7. Calls `diffNodes(expBody, actBody, "$.body", issues, allowExtraKeys)`.
   8. Returns `{ ok: issues.length === 0, issues }`.
7. Sets `expNode` to `isShapeNode(expected) ? stripIgnoredFromNode(expected, ignore, stripVolatileKeys) :…`.
8. Sets `actNode` to `isShapeNode(actual) ? stripIgnoredFromNode(actual, ignore, stripVolatileKeys) : ext…`.
9. Calls `diffNodes(expNode, actNode, "$", issues, allowExtraKeys)`.
10. Returns `{ ok: issues.length === 0, issues }`.

<details>
<summary>Details & Provenance (`verify.ts:L407-L453`, status: explained)</summary>

- Raw return type: `ShapeDiffResult`
- Source span: `packages/vibestack/src/emulate/verify.ts:407-453` (offsets `14131..16170`, hash `d4de3b2f8db5`)

</details>

### `validateCapturedExchange` (exported function)

- **Author intent (jsdoc):** Validate a parsed JSON value conforms to {@link CapturedExchange} before parity verification.
- **Inputs:** `raw: unknown`, `source: string`
- **Contract (declared/inferred):** Returns `CapturedExchange`

**Execution sequence:**
1. **If** `typeof raw !== "object" || raw === null || Array.isArray(raw)`:
   1. **Throws** `new Error(`Invalid capture file (${source}): expected JSON object`)`.
2. Sets `rec` to `raw`.
3. **If** `rec.version !== 1`:
   1. **Throws** `new Error(`Invalid capture file (${source}): unsupported version ${String(rec.v…`.
4. Sets `req` to `rec.request`.
5. **If** `typeof req !== "object" || req === null || Array.isArray(req)`:
   1. **Throws** `new Error(`Invalid capture file (${source}): missing request object`)`.
6. Sets `reqRec` to `req`.
7. **If** `typeof reqRec.method !== "string" || !reqRec.method.trim()`:
   1. **Throws** `new Error(`Invalid capture file (${source}): request.method must be a non-empty…`.
8. **If** `typeof reqRec.url !== "string" || !reqRec.url.trim()`:
   1. **Throws** `new Error(`Invalid capture file (${source}): request.url must be a non-empty st…`.
9. **If** `!isResponseShape(rec.shape)`:
   1. **Throws** `new Error(`Invalid capture file (${source}): missing or malformed response shap…`.
10. Returns `raw`.

<details>
<summary>Details & Provenance (`verify.ts:L507-L530`, status: explained)</summary>

- Raw return type: `CapturedExchange`
- Source span: `packages/vibestack/src/emulate/verify.ts:507-530` (offsets `17938..19102`, hash `96cdda34be3c`)

</details>

### `isBinaryMediaType` (function)

- **Inputs:** `media: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `media.startsWith("image/") || media.startsWith("audio/") || media.startsWith("video/") ||…`.

<details>
<summary>Details & Provenance (`verify.ts:L532-L540`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/verify.ts:532-540` (offsets `19104..19352`, hash `ae68e1cdf800`)

</details>

### `parseSseDataValue` (function)

- **Inputs:** `rawData: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `rawData === "[DONE]"`:
   1. Returns `"[DONE]"`.
2. **If** `rawData.trim() === ""`:
   1. Returns `""`.
3. Returns result of: Calls `tryParseJsonHeuristic(rawData, { primitives: true })`.

<details>
<summary>Details & Provenance (`verify.ts:L545-L549`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/emulate/verify.ts:545-549` (offsets `19449..19653`, hash `b9448620e46f`)

</details>

### `parseSseStream` (exported function)

- **Author intent (jsdoc):** Parse a `text/event-stream` wire body into structured frames with JSON-decoded `data` payloads.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `readonly ParsedSseFrame[]`

**Execution sequence:**
1. Sets `frames` to `[]`.
2. Sets `currentId` to `undefined`.
3. Sets `currentEvent` to `undefined`.
4. Sets `dataLines` to `[]`.
5. Sets `flush` to `(): void => { if (dataLines.length === 0 && currentEvent === undefined && currentId…`.
6. **Loops (for-of)** over `const rawLine of text.split(/\r?\n/)`:
   1. **If** `rawLine === ""`:
      1. Calls `flush()`.
      2. **[Opaque expression]** `continue;` (`verify.ts:L574`).
   2. **If** `rawLine.startsWith(":")`:
      1. **[Opaque expression]** `continue;` (`verify.ts:L576`).
   3. Stores as `colon`: Calls `rawLine.indexOf(":")`.
   4. Sets `field` to `colon === -1 ? rawLine : rawLine.slice(0, colon)`.
   5. Sets `value` to `colon === -1 ? "" : rawLine.slice(colon + 1)`.
   6. **If** `value.startsWith(" ")`:
      1. Mutates state: value = value.slice(1).
   7. **If** `field === "data"`:
      1. Calls `dataLines.push(value)`.
      **Otherwise:**
         1. **If** `field === "event"`:
            1. Mutates state: currentEvent = value.
            **Otherwise:**
               1. **If** `field === "id"`:
                  1. Mutates state: currentId = value.
7. Calls `flush()`.
8. Returns `frames`.

<details>
<summary>Details & Provenance (`verify.ts:L552-L587`, status: explained)</summary>

- Raw return type: `readonly ParsedSseFrame[]`
- Source span: `packages/vibestack/src/emulate/verify.ts:552-587` (offsets `19758..20992`, hash `6bc17220361f`)

</details>

### `serializeRequestBody` (function)

- **Inputs:** `body: unknown`, `headers: Record<string, string>`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `body === undefined || body === null`:
   1. Returns `undefined`.
2. **If** `typeof body === "string"`:
   1. Returns `body`.
3. Stores as `hasContentType`: Calls `Object.keys(headers).some((k) => k.toLowerCase() === "content-type")`.
4. **If** `!hasContentType`:
   1. Mutates state: headers["content-type"] = "application/json".
5. Returns result of: Calls `JSON.stringify(body)`.

<details>
<summary>Details & Provenance (`verify.ts:L589-L595`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/verify.ts:589-595` (offsets `20994..21396`, hash `48d83954139b`)

</details>

### `parseFetchBody` (function)

- **Inputs:** `res: Response`, `maxBodyBytes: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly contentType: string; readonly body: unknown; }>`

**Execution sequence:**
1. Sets `contentType` to `res.headers.get("content-type") ?? ""`.
2. Stores as `media`: Calls `normalizeContentType(contentType)`. *(callee intent: Normalize a `content-type` header to its media type (e.g. `application/json`).)*
3. Stores as `bytes`: Calls `Buffer.from((await readBoundedBytes(res, maxBodyBytes)).buffer)`.
4. **If** `isBinaryMediaType(media)`:
   1. Sets `summary` to `{ kind: "binary", contentType: media, byteLength: bytes.byteLength, sha256: createH…`.
   2. Returns `{ contentType, body: summary }`.
5. Stores as `text`: Calls `bytes.toString("utf8")`.
6. **If** `media === "text/event-stream"`:
   1. Returns `{ contentType, body: parseSseStream(text) }`.
7. **If** `text.trim() === ""`:
   1. Returns `{ contentType, body: null }`.
8. Returns `{ contentType, body: tryParseJsonHeuristic(text, { forceJson: media.includes("json") }) }`.

<details>
<summary>Details & Provenance (`verify.ts:L597-L619`, status: explained)</summary>

- Raw return type: `Promise<{ readonly contentType: string; readonly body: unknown; }>`
- Source span: `packages/vibestack/src/emulate/verify.ts:597-619` (offsets `21398..22333`, hash `b3110738affd`)

</details>

### `headersToRecord` (function)

- **Inputs:** `headers: Headers`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. Calls `headers.forEach((value, key) => { out[key.toLowerCase()] = value; })`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`verify.ts:L621-L627`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/emulate/verify.ts:621-627` (offsets `22335..22539`, hash `58cc29b02c51`)

</details>

### `captureExchange` (exported function)

- **Author intent (jsdoc):** Perform an opt-in live HTTP request, redact all secrets, verify zero leaks, and return the captured exchange + shape.
- **Inputs:** `options: CaptureExchangeOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CapturedExchange>`

**Execution sequence:**
1. Stores as `method`: Calls `(options.method ?? "GET").toUpperCase()`.
2. Sets `outboundHeaders` to `{ ...(options.headers ?? {}) }`.
3. Sets `wireBody` to `method === "GET" || method === "HEAD" ? undefined : serializeRequestBody(options.bo…`.
4. Sets `doFetch` to `options.fetchImpl ?? globalThis.fetch`.
5. Sets `signal` to `options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`.
6. Stores as `res`: Awaits `doFetch(options.url, { method, headers: outboundHeaders, body: wireBody, signal, })`.
7. Stores as `{ contentType, body: rawResponseBody }`: Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )`.
8. Sets `shape` to `{ status: res.status, contentType: normalizeContentType(contentType), body: extract…`.
9. Stores as `redactedResponseBody`: Calls `redactPayload(rawResponseBody)`.
10. Sets `exchange` to `{ version: 1, capturedAt: new Date().toISOString(), request: { method, url: redactU…`.
11. Calls `assertNoSecrets(exchange, "captureExchange")`.
12. Returns `exchange`.

<details>
<summary>Details & Provenance (`verify.ts:L630-L675`, status: explained)</summary>

- Raw return type: `Promise<CapturedExchange>`
- Source span: `packages/vibestack/src/emulate/verify.ts:630-675` (offsets `22666..24245`, hash `4473bc482080`)

</details>

### `saveCapture` (exported function)

- **Author intent (jsdoc):** Persist a {@link CapturedExchange} atomically after verifying zero unredacted secrets exist.
- **Inputs:** `filePath: string`, `capture: CapturedExchange`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `assertNoSecrets(capture, filePath)`.
2. Calls `saveJsonAtomic(filePath, capture)`.

<details>
<summary>Details & Provenance (`verify.ts:L678-L681`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/verify.ts:678-681` (offsets `24347..24504`, hash `eb47ce9e8061`)

</details>

### `verifyEmulatorParity` (exported function)

- **Author intent (jsdoc):** Hit a local emulator endpoint and diff its response shape against a redacted real-API capture.
- **Inputs:** `options: VerifyEmulatorParityOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ParityVerificationResult>`

**Execution sequence:**
1. Stores as `method`: Calls `(options.method ?? options.realCapture.request.method ?? "GET").toUpperCase()`.
2. Stores as `normalizedOrigin`: Calls `options.emulatorOrigin.replace(/\/+$/, "")`.
3. Sets `normalizedPath` to `options.path.startsWith("/") ? options.path : `/${options.path}``.
4. Sets `emulatorUrl` to ``${normalizedOrigin}${normalizedPath}``.
5. Sets `outboundHeaders` to `{ ...(options.headers ?? {}) }`.
6. Sets `payload` to `options.body !== undefined ? options.body : options.realCapture.request.body`.
7. Sets `wireBody` to `method === "GET" || method === "HEAD" ? undefined : serializeRequestBody(payload, o…`.
8. Sets `doFetch` to `options.fetchImpl ?? globalThis.fetch`.
9. Sets `signal` to `options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`.
10. Stores as `res`: Awaits `doFetch(emulatorUrl, { method, headers: outboundHeaders, body: wireBody, signal, })`.
11. Stores as `{ contentType, body: parsedBody }`: Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )`.
12. Sets `actualShape` to `{ status: res.status, contentType: normalizeContentType(contentType), body: extract…`.
13. Stores as `diff`: Calls `diffShapes(options.realCapture.shape, actualShape, options.diffOptions)`. *(callee intent: Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.)*
14. Returns `{ ok: diff.ok, verifiedAt: new Date().toISOString(), emulatorUrl, method, expectedShape: …`.

<details>
<summary>Details & Provenance (`verify.ts:L710-L750`, status: explained)</summary>

- Raw return type: `Promise<ParityVerificationResult>`
- Source span: `packages/vibestack/src/emulate/verify.ts:710-750` (offsets `25476..27096`, hash `6e5033675c8e`)

</details>
