# verify.ts

*Source: [packages/vibestack/src/emulate/verify.ts](../../../../../packages/vibestack/src/emulate/verify.ts) · TypeScript · rev `5936cb15dfda`*

## Types & Contracts

- **`VolatileKind`** *(type)* — Volatile value class normalized away during shape comparison. ("uuid" | "iso-date" | "unix-timestamp" | "request-id" | "nonce" | "signature") · [verify.ts:43](../../../../../packages/vibestack/src/emulate/verify.ts#L43)
- **`ShapeNode`** *(type)* — Canonical structural JSON type representation. ({ readonly kind: "null" } | { readonly kind: "boolean" } | { readonly kind: "number"; readonly volatile?: "unix-timestamp" } | { readonly kind: "string"; rea…) · [verify.ts:46–54](../../../../../packages/vibestack/src/emulate/verify.ts#L46-L54)
- **`ResponseShape`** *(interface)* — Structural HTTP response contract shape. (readonly `status: number`, readonly `contentType: string`, readonly `body: ShapeNode`) · [verify.ts:57–61](../../../../../packages/vibestack/src/emulate/verify.ts#L57-L61)
- **`ExtractShapeOptions`** *(interface)* — Options controlling {@link extractShape}. (readonly `ignoreKeys?: readonly string[]`, readonly `stripVolatileKeys?: boolean`) · [verify.ts:64–68](../../../../../packages/vibestack/src/emulate/verify.ts#L64-L68)
- **`DiffShapesOptions`** *(interface)* — Options controlling {@link diffShapes}. (readonly `allowExtraKeys?: boolean`, readonly `ignoreContentTypeParams?: boolean`) · [verify.ts:71–76](../../../../../packages/vibestack/src/emulate/verify.ts#L71-L76)
- **`ShapeDiffIssue`** *(interface)* — Single structural contract mismatch reported by {@link diffShapes}. (readonly `path: string`, readonly `kind: | "status" | "content-type" | "missing-key" | "extra-key" | "type-misma…`, readonly `expected: string`, readonly `actual: string`, readonly `message: string`) · [verify.ts:79–91](../../../../../packages/vibestack/src/emulate/verify.ts#L79-L91)
- **`ShapeDiffResult`** *(interface)* — Outcome returned by {@link diffShapes}. (readonly `ok: boolean`, readonly `issues: readonly ShapeDiffIssue[]`) · [verify.ts:94–97](../../../../../packages/vibestack/src/emulate/verify.ts#L94-L97)
- **`BinaryBodyCapture`** *(interface)* — Structured binary body summary emitted when capturing binary media types (`image/*`, `audio/*`, `video/*`, etc.). (readonly `kind: "binary"`, readonly `contentType: string`, readonly `byteLength: number`, readonly `sha256: string`) · [verify.ts:460–465](../../../../../packages/vibestack/src/emulate/verify.ts#L460-L465)
- **`ParsedSseFrame`** *(interface)* — Single parsed Server-Sent Event frame emitted when capturing `text/event-stream` responses. (readonly `id?: string`, readonly `event?: string`, readonly `data: unknown`) · [verify.ts:468–472](../../../../../packages/vibestack/src/emulate/verify.ts#L468-L472)
- **`CaptureExchangeOptions`** *(interface)* — Options for {@link captureExchange}. (readonly `method?: string`, readonly `url: string`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: unknown`, readonly `extractOptions?: ExtractShapeOptions`, readonly `fetchImpl?: typeof fetch`, readonly `signal?: AbortSignal`, readonly `timeoutMs?: number`, readonly `maxBodyBytes?: number`) · [verify.ts:475–485](../../../../../packages/vibestack/src/emulate/verify.ts#L475-L485)
- **`CapturedExchange`** *(interface)* — Redacted HTTP request/response contract artifact produced by {@link captureExchange}. (readonly `version: 1`, readonly `capturedAt: string`, readonly `request: { readonly method: string; readonly url: string; readonly headers: Reco…`, readonly `response: { readonly status: number; readonly contentType: string; readonly heade…`, readonly `shape: ResponseShape`) · [verify.ts:488–504](../../../../../packages/vibestack/src/emulate/verify.ts#L488-L504)
- **`VerifyEmulatorParityOptions`** *(interface)* — Options for {@link verifyEmulatorParity}. (readonly `realCapture: CapturedExchange`, readonly `emulatorOrigin: string`, readonly `path: string`, readonly `method?: string`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: unknown`, readonly `diffOptions?: DiffShapesOptions`, readonly `fetchImpl?: typeof fetch`, readonly `signal?: AbortSignal`, readonly `timeoutMs?: number`, readonly `maxBodyBytes?: number`) · [verify.ts:684–696](../../../../../packages/vibestack/src/emulate/verify.ts#L684-L696)
- **`ParityVerificationResult`** *(interface)* — Result of comparing a local emulator response against a captured real-API exchange. (readonly `ok: boolean`, readonly `verifiedAt: string`, readonly `emulatorUrl: string`, readonly `method: string`, readonly `expectedShape: ResponseShape`, readonly `actualShape: ResponseShape`, readonly `issues: readonly ShapeDiffIssue[]`) · [verify.ts:699–707](../../../../../packages/vibestack/src/emulate/verify.ts#L699-L707)

## Behavior

### `classifyVolatileString(value, key?)`

*Takes `value` (`string`) and optional `key` (`string`); returns `VolatileKind | undefined`.*

- Returns `"uuid"` if `UUID_RE.test(value)`.
- Returns `"iso-date"` if `ISO_DATE_RE.test(value)`.
- Returns `"request-id"` if `REQUEST_ID_RE.test(value)`.
- Calls `key?.toLowerCase()` (as `lowerKey`).
- Returns `"nonce"` if `lowerKey` is "nonce".
- Returns `"signature"` if `lowerKey` is "signature" or `lowerKey` is "sig".
- Returns `undefined`.

*Source: [verify.ts:116–124](../../../../../packages/vibestack/src/emulate/verify.ts#L116-L124)*

### `isUnixTimestamp(value, key?)`

*Takes `value` (`number`) and optional `key` (`string`); returns `boolean`.*

- Returns `false` if `!Number.isInteger(value)`.
- Sets `looksLikeSec` to `value >= 1_000_000_000 && value <= 9_999_999_999`.
- Sets `looksLikeMs` to `value >= 1_000_000_000_000 && value <= 9_999_999_999_999`.
- Returns `false` if `looksLikeSec` is missing or false and `looksLikeMs` is missing or false.
- Returns `true` if `key` is missing or false.
- Calls `key.toLowerCase()` (as `lower`).
- Returns `lower.includes("time") || lower.includes("created") || lower.includes("updated") || lower…`.

*Source: [verify.ts:126–145](../../../../../packages/vibestack/src/emulate/verify.ts#L126-L145)*

### `shapeSignature(node)`

*Takes `node` (`ShapeNode`); returns `string`.*

- **Branches on `node.kind`:**
  **When `"null"`:**
  **When `"boolean"`:**
  **When `"number"`:**
  **When `"string"`:**
  **When `"unknown"`:**
    - Returns `node.kind`.
  **When `"array"`:**
    - Returns ``array<${shapeSignature(node.item)}>``.
  **When `"object"`:**
    - Calls `Object.keys(node.fields) .sort() .map((k) => `${k}:${shapeSignature(node.fields[k]!)}`)` (as `entries`).
    - Returns ``{${entries.join(",")}}``.
  **When `"union"`:**
    - Returns the result of `node.variants.map(shapeSignature).sort().join("|")`.

*Source: [verify.ts:147–166](../../../../../packages/vibestack/src/emulate/verify.ts#L147-L166)*

### `mergeShapes(a, b)`

*Takes `a` (`ShapeNode`) and `b` (`ShapeNode`); returns `ShapeNode`.*

- Returns `b` if `a.kind` is "unknown".
- Returns `a` if `b.kind` is "unknown".
- **If** `a.kind` is `b.kind`:
  - Returns `a` if `a.kind` is "null" or `a.kind` is "boolean".
  - Returns `a.volatile === b.volatile ? a : { kind: "number" }` if `a.kind` is "number" and `b.kind` is "number".
  - Returns `a.volatile === b.volatile ? a : { kind: "string" }` if `a.kind` is "string" and `b.kind` is "string".
  - **If** `a.kind` is "array" and `b.kind` is "array":
    - Returns `b` if `a.empty`.
    - Returns `a` if `b.empty`.
    - Returns `{ kind: "array", item: mergeShapes(a.item, b.item) }`.
  - **If** `a.kind` is "object" and `b.kind` is "object":
    - Sets `fields` to `{}`.
    - Sets `keys` to `new Set([...Object.keys(a.fields), ...Object.keys(b.fields)])`.
    - **For each `key` in `[...keys].sort()`:**
      - Sets `left` to `a.fields[key]`.
      - Sets `right` to `b.fields[key]`.
      - **If** `left` and `right`:
        - Updates `fields[key] = mergeShapes(left, right)`.
      - **Otherwise:**
        - **If** `left`:
          - Updates `fields[key] = mergeShapes(left, { kind: "null" })`.
        - **Otherwise:**
          - If `right`, updates `fields[key] = mergeShapes({ kind: "null" }, right)`.
    - Returns `{ kind: "object", fields }`.
- Sets `flat` to `[]`.
- Sets `push` to `(node: ShapeNode): void => { if (node.kind === "union") { for (const v of node.vari…`.
- Calls `push(a)`.
- Calls `push(b)`.
- Returns `flat.length === 1 ? flat[0]! : { kind: "union", variants: flat }`.

*Source: [verify.ts:168–209](../../../../../packages/vibestack/src/emulate/verify.ts#L168-L209)*

### `extractShape(value, options?)`

Extract a canonical structural JSON shape, normalizing volatile values and stripping ignored keys.

*Takes `value` and optional `options` (`ExtractShapeOptions`); returns `ShapeNode`.*

Sets `ignore` to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`, sets `stripVolatileKeys` to `options?.stripVolatileKeys ?? true`, sets `visit` to `(val: unknown, key?: string): ShapeNode => { if (val === null || val === undefined)…`, and returns the result of `visit(value)`.

*Source: [verify.ts:212–248](../../../../../packages/vibestack/src/emulate/verify.ts#L212-L248)*

### `normalizeContentType(contentType)`

Normalize a `content-type` header to its media type (e.g. `application/json`).

*Takes `contentType` (`string`); returns `string`.*

Returns the result of `contentType.split(";")[0]!.trim().toLowerCase()`.

*Source: [verify.ts:251–253](../../../../../packages/vibestack/src/emulate/verify.ts#L251-L253)*

### `isShapeNode(value)`

*Takes `value`; returns `boolean`.*

Returns the result of `isShapeNodeLike(value)`.

*Source: [verify.ts:255–257](../../../../../packages/vibestack/src/emulate/verify.ts#L255-L257)*

### `isResponseShape(value)`

*Takes `value`; returns `boolean`.*

Returns the result of `isResponseShapeLike(value)`.

*Source: [verify.ts:259–261](../../../../../packages/vibestack/src/emulate/verify.ts#L259-L261)*

### `describeShape(node)`

*Takes `node` (`ShapeNode`); returns `string`.*

- **Branches on `node.kind`:**
  **When `"null"`:**
  **When `"boolean"`:**
  **When `"number"`:**
  **When `"string"`:**
  **When `"unknown"`:**
    - Returns `node.kind`.
  **When `"array"`:**
    - Returns `node.empty ? "array<empty>" : `array<${describeShape(node.item)}>``.
  **When `"object"`:**
    - Returns ``object{${Object.keys(node.fields).sort().join(", ")}}``.
  **When `"union"`:**
    - Returns the result of `node.variants.map(describeShape).join(" | ")`.

*Source: [verify.ts:263–278](../../../../../packages/vibestack/src/emulate/verify.ts#L263-L278)*

### `stripIgnoredFromNode(node, ignore, stripVolatileKeys)`

*Takes `node` (`ShapeNode`), `ignore` (`ReadonlySet<string>`), and `stripVolatileKeys` (`boolean`); returns `ShapeNode`.*

- **If** `node.kind` is "object":
  - Sets `fields` to `{}`.
  - **For each `[k, v]` in `Object.entries(node.fields)`:**
    - Calls `k.toLowerCase()` (as `lower`).
    - If `ignore` already contains `lower`, skips to the next iteration.
    - If `stripVolatileKeys` and `DEFAULT_VOLATILE_KEYS` already contains `lower`, skips to the next iteration.
    - Updates `fields[k] = stripIgnoredFromNode(v, ignore, stripVolatileKeys)`.
  - Returns `{ kind: "object", fields }`.
- Returns `{ ...node, item: stripIgnoredFromNode(node.item, ignore, stripVolatileKeys) }` if `node.kind` is "array".
- Returns `{ kind: "union", variants: node.variants.map((v) => stripIgnoredFromNode(v, ignore, strip…` if `node.kind` is "union".
- Returns `node`.

*Source: [verify.ts:280–298](../../../../../packages/vibestack/src/emulate/verify.ts#L280-L298)*

### `isNullableShape(node)`

*Takes `node` (`ShapeNode`); returns `boolean`.*

Returns `node.kind === "null" || (node.kind === "union" && node.variants.some((v) => v.kind === "n…`.

*Source: [verify.ts:300–302](../../../../../packages/vibestack/src/emulate/verify.ts#L300-L302)*

### `diffNodes(expected, actual, path, issues, allowExtraKeys)`

*Takes `expected` (`ShapeNode`), `actual` (`ShapeNode`), `path` (`string`), `issues` (`ShapeDiffIssue[]`), and `allowExtraKeys` (`boolean`).*

- Returns if `expected.kind` is "unknown" or `actual.kind` is "unknown".
- **If** `expected.kind` is "union":
  - Sets `actualVariants` to `actual.variants` when `actual.kind` is "union", otherwise `[actual]`.
  - Calls `actualVariants.every((av) => expected.variants.some((ev) => { const probe: ShapeDiffIss…` (as `allSatisfied`).
  - **If** `allSatisfied` is missing or false:
    - Sets `isNullability` to `actual.kind === "null" || expected.variants.some((v) => v.kind === "null")`.
    - Appends `{ path, kind: isNullability ? "nullability-mismatch" : "typ…` to `issues`.
  - Returns.
- **If** `actual.kind` is "union":
  - Calls `actual.variants.some((v) => v.kind === "null")` (as `hasNull`).
  - Appends `{ path, kind: hasNull ? "nullability-mismatch" : "type-mism…` to `issues`.
  - Returns.
- **If** `expected.kind` is not `actual.kind`:
  - Sets `isNullability` to `expected.kind === "null" || actual.kind === "null"`.
  - Appends `{ path, kind: isNullability ? "nullability-mismatch" : "typ…` to `issues`.
  - Returns.
- **If** `expected.kind` is "array" and `actual.kind` is "array":
  - Returns if `expected.empty` or `actual.empty`.
  - Sets `itemIssues` to `[]`.
  - Calls `diffNodes(expected.item, actual.item, `${path}[]`, itemIssues, allowExtraKeys)`.
  - **For each `issue` in `itemIssues`:**
    - Appends `issue` to `issues`.
  - Returns.
- **If** `expected.kind` is "object" and `actual.kind` is "object":
  - **For each `key` in `Object.keys(expected.fields).sort()`:**
    - Sets `childPath` to ``${path}.${key}``.
    - Sets `expectedField` to `expected.fields[key]`.
    - **If** `!Object.hasOwn(actual.fields, key)`:
      - If `isNullableShape(expectedField)`, skips to the next iteration.
      - Appends `{ path: childPath, kind: "missing-key", expected: describeS…` to `issues`.
      - Skips to the next iteration.
    - Calls `diffNodes(expectedField, actual.fields[key]!, childPath, issues, allowExtraKeys)`.
  - **If** `allowExtraKeys` is missing or false:
    - **For each `key` in `Object.keys(actual.fields).sort()`:**
      - **If** `!Object.hasOwn(expected.fields, key)`:
        - Sets `childPath` to ``${path}.${key}``.
        - Appends `{ path: childPath, kind: "extra-key", expected: "<absent>",…` to `issues`.

*Source: [verify.ts:304–401](../../../../../packages/vibestack/src/emulate/verify.ts#L304-L401)*

### `diffShapes(expected, actual, options?)`

Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.

*Takes `expected` (`ResponseShape | ShapeNode | unknown`), `actual` (`ResponseShape | ShapeNode | unknown`), and optional `options` (`DiffShapesOptions`); returns `ShapeDiffResult`.*

- Sets `issues` to `[]`.
- Sets `allowExtraKeys` to `options?.allowExtraKeys ?? false`.
- Sets `ignore` to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`.
- Sets `stripVolatileKeys` to `options?.stripVolatileKeys ?? true`.
- Sets `ignoreContentTypeParams` to `options?.ignoreContentTypeParams ?? true`.
- **If** `isResponseShape(expected)` and `isResponseShape(actual)`:
  - If `expected.status` is not `actual.status`, appends `{ path: "$.status", kind: "status", expected: String(expect…` to `issues`.
  - Sets `expCt` to `normalizeContentType(expected.contentType)` when `ignoreContentTypeParams`, otherwise `expected.con…`.
  - Sets `actCt` to `normalizeContentType(actual.contentType)` when `ignoreContentTypeParams`, otherwise `actual.content…`.
  - If `expCt` is not `actCt`, appends `{ path: "$.contentType", kind: "content-type", expected: ex…` to `issues`.
  - Calls `stripIgnoredFromNode(expected.body, ignore, stripVolatileKeys)` (as `expBody`).
  - Calls `stripIgnoredFromNode(actual.body, ignore, stripVolatileKeys)` (as `actBody`).
  - Calls `diffNodes(expBody, actBody, "$.body", issues, allowExtraKeys)`.
  - Returns `{ ok: issues.length === 0, issues }`.
- Sets `expNode` to `stripIgnoredFromNode(expected, ignore, stripVolatileKeys)` when `isShapeNode(expected)`, otherwise `…`.
- Sets `actNode` to `stripIgnoredFromNode(actual, ignore, stripVolatileKeys)` when `isShapeNode(actual)`, otherwise `ext…`.
- Calls `diffNodes(expNode, actNode, "$", issues, allowExtraKeys)`.
- Returns `{ ok: issues.length === 0, issues }`.

*Source: [verify.ts:407–453](../../../../../packages/vibestack/src/emulate/verify.ts#L407-L453)*

### `validateCapturedExchange(raw, source?)`

Validate a parsed JSON value conforms to {@link CapturedExchange} before parity verification.

*Takes `raw` and optional `source` (`string`); returns `CapturedExchange`.*

- Throws `Error` if `raw` is not an object or `raw` is null or `Array.isArray(raw)`.
- Sets `rec` to `raw`.
- Throws `Error` if `rec.version` is not `1`.
- Sets `req` to `rec.request`.
- Throws `Error` if `req` is not an object or `req` is null or `Array.isArray(req)`.
- Sets `reqRec` to `req`.
- Throws `Error` if `reqRec.method` is not a string or `!reqRec.method.trim()`.
- Throws `Error` if `reqRec.url` is not a string or `!reqRec.url.trim()`.
- Throws `Error` if `!isResponseShape(rec.shape)`.
- Returns `raw`.

*Source: [verify.ts:507–530](../../../../../packages/vibestack/src/emulate/verify.ts#L507-L530)*

### `isBinaryMediaType(media)`

*Takes `media` (`string`); returns `boolean`.*

Returns `media.startsWith("image/") || media.startsWith("audio/") || media.startsWith("video/") ||…`.

*Source: [verify.ts:532–540](../../../../../packages/vibestack/src/emulate/verify.ts#L532-L540)*

### `parseSseDataValue(rawData)`

*Takes `rawData` (`string`).*

Returns `"[DONE]"` if `rawData` is "[DONE]", returns `""` if `rawData.trim()` is "", and returns the result of `tryParseJsonHeuristic(rawData, { primitives: true })`.

*Source: [verify.ts:545–549](../../../../../packages/vibestack/src/emulate/verify.ts#L545-L549)*

### `parseSseStream(text)`

Parse a `text/event-stream` wire body into structured frames with JSON-decoded `data` payloads.

*Takes `text` (`string`); returns `readonly ParsedSseFrame[]`.*

- Sets `frames` to `[]`.
- Sets `currentId` to `undefined`.
- Sets `currentEvent` to `undefined`.
- Sets `dataLines` to `[]`.
- Sets `flush` to `(): void => { if (dataLines.length === 0 && currentEvent === undefined && currentId…`.
- **For each `rawLine` in `text.split(/\r?\n/)`:**
  - **If** `rawLine` is "":
    - Calls `flush()`.
    - Skips to the next iteration.
  - If `rawLine` starts with `":"`, skips to the next iteration.
  - Calls `rawLine.indexOf(":")` (as `colon`).
  - Sets `field` to `rawLine` when `colon` is `-1`, otherwise `rawLine.slice(0, colon)`.
  - Sets `value` to `""` when `colon` is `-1`, otherwise `rawLine.slice(colon + 1)`.
  - If `value` starts with `" "`, updates `value = value.slice(1)`.
  - **If** `field` is "data":
    - Appends `value` to `dataLines`.
  - **Otherwise:**
    - **If** `field` is "event":
      - Updates `currentEvent = value`.
    - **Otherwise:**
      - If `field` is "id", updates `currentId = value`.
- Calls `flush()`.
- Returns `frames`.

*Source: [verify.ts:552–587](../../../../../packages/vibestack/src/emulate/verify.ts#L552-L587)*

### `serializeRequestBody(body, headers)`

*Takes `body` and `headers` (`Record<string, string>`); returns `string | undefined`.*

- Returns `undefined` if `body` is missing or `body` is null.
- Returns `body` if `body` is a string.
- Calls `Object.keys(headers).some((k) => k.toLowerCase() === "content-type")` (as `hasContentType`).
- If `hasContentType` is missing or false, updates `headers["content-type"] = "application/json"`.
- Returns the result of `JSON.stringify(body)`.

*Source: [verify.ts:589–595](../../../../../packages/vibestack/src/emulate/verify.ts#L589-L595)*

### `parseFetchBody(res, maxBodyBytes?)`

*Takes `res` (`Response`) and optional `maxBodyBytes` (`number`); asynchronously returns `Promise<{ readonly contentType: string; readonly body: unknown; }>`.*

- Sets `contentType` to `res.headers.get("content-type") ?? ""`.
- Calls `normalizeContentType(contentType)` — Normalize a `content-type` header to its media type (e.g. `application/json`). (as `media`).
- Calls `Buffer.from((await readBoundedBytes(res, maxBodyBytes)).buffer)` (as `bytes`).
- **If** `isBinaryMediaType(media)`:
  - Sets `summary` to `{ kind: "binary", contentType: media, byteLength: bytes.byteLength, sha256: createH…`.
  - Returns `{ contentType, body: summary }`.
- Calls `bytes.toString("utf8")` (as `text`).
- Returns `{ contentType, body: parseSseStream(text) }` if `media` is "text/event-stream".
- Returns `{ contentType, body: null }` if `text.trim()` is "".
- Returns `{ contentType, body: tryParseJsonHeuristic(text, { forceJson: media.includes("json") }) }`.

*Source: [verify.ts:597–619](../../../../../packages/vibestack/src/emulate/verify.ts#L597-L619)*

### `headersToRecord(headers)`

*Takes `headers` (`Headers`); returns `Record<string, string>`.*

Sets `out` to `{}`, calls `headers.forEach((value, key) => { out[key.toLowerCase()] = value; })`, and returns `out`.

*Source: [verify.ts:621–627](../../../../../packages/vibestack/src/emulate/verify.ts#L621-L627)*

### `captureExchange(options)`

Perform an opt-in live HTTP request, redact all secrets, verify zero leaks, and return the captured exchange + shape.

*Takes `options` (`CaptureExchangeOptions`); asynchronously returns `Promise<CapturedExchange>`.*

- Calls `(options.method ?? "GET").toUpperCase()` (as `method`).
- Sets `outboundHeaders` to `{ ...(options.headers ?? {}) }`.
- Sets `wireBody` to `undefined` when `method` is "GET" or `method` is "HEAD", otherwise `serializeRequestBody(options.bo…`.
- Sets `doFetch` to `options.fetchImpl ?? globalThis.fetch`.
- Sets `signal` to `options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`.
- Awaits `doFetch(options.url, { method, headers: outboundHeaders, body: wireBody, signal, })` (as `res`).
- Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )` (as `{ contentType, body: rawResponseBody }`).
- Sets `shape` to `{ status: res.status, contentType: normalizeContentType(contentType), body: extract…`.
- Calls `redactPayload(rawResponseBody)` (as `redactedResponseBody`).
- Sets `exchange` to `{ version: 1, capturedAt: new Date().toISOString(), request: { method, url: redactU…`.
- Calls `assertNoSecrets(exchange, "captureExchange")`.
- Returns `exchange`.

*Source: [verify.ts:630–675](../../../../../packages/vibestack/src/emulate/verify.ts#L630-L675)*

### `saveCapture(filePath, capture)`

Persist a {@link CapturedExchange} atomically after verifying zero unredacted secrets exist.

*Takes `filePath` (`string`) and `capture` (`CapturedExchange`).*

Calls `assertNoSecrets(capture, filePath)`, then calls `saveJsonAtomic(filePath, capture)`.

*Source: [verify.ts:678–681](../../../../../packages/vibestack/src/emulate/verify.ts#L678-L681)*

### `verifyEmulatorParity(options)`

Hit a local emulator endpoint and diff its response shape against a redacted real-API capture.

*Takes `options` (`VerifyEmulatorParityOptions`); asynchronously returns `Promise<ParityVerificationResult>`.*

- Calls `(options.method ?? options.realCapture.request.method ?? "GET").toUpperCase()` (as `method`).
- Calls `options.emulatorOrigin.replace(/\/+$/, "")` (as `normalizedOrigin`).
- Sets `normalizedPath` to `options.path` when `options.path` starts with `"/"`, otherwise ``/${options.path}``.
- Sets `emulatorUrl` to ``${normalizedOrigin}${normalizedPath}``.
- Sets `outboundHeaders` to `{ ...(options.headers ?? {}) }`.
- Sets `payload` to `options.body` when `options.body` is present, otherwise `options.realCapture.request.body`.
- Sets `wireBody` to `undefined` when `method` is "GET" or `method` is "HEAD", otherwise `serializeRequestBody(payload, o…`.
- Sets `doFetch` to `options.fetchImpl ?? globalThis.fetch`.
- Sets `signal` to `options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`.
- Awaits `doFetch(emulatorUrl, { method, headers: outboundHeaders, body: wireBody, signal, })` (as `res`).
- Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )` (as `{ contentType, body: parsedBody }`).
- Sets `actualShape` to `{ status: res.status, contentType: normalizeContentType(contentType), body: extract…`.
- Calls `diffShapes(options.realCapture.shape, actualShape, options.diffOptions)` — Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches. (as `diff`).
- Returns `{ ok: diff.ok, verifiedAt: new Date().toISOString(), emulatorUrl, method, expectedShape: …`.

*Source: [verify.ts:710–750](../../../../../packages/vibestack/src/emulate/verify.ts#L710-L750)*
