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

- Returns "uuid" if `UUID_RE.test(value)`.
- Returns "iso-date" if `ISO_DATE_RE.test(value)`.
- Returns "request-id" if `REQUEST_ID_RE.test(value)`.
- Calls `key?.toLowerCase()`.
- Returns "nonce" if the lower key is "nonce".
- Returns "signature" when the lower key is "signature" or the lower key is "sig", otherwise returns nothing (`undefined`).

*Source: [verify.ts:116–124](../../../../../packages/vibestack/src/emulate/verify.ts#L116-L124)*

### `isUnixTimestamp(value, key?)`

*Takes `value` (`number`) and optional `key` (`string`); returns `boolean`.*

- Returns false if `!Number.isInteger(value)`.
- Sets the looks like sec to whether the value is at least `1_000_000_000` and the value is at most `9_999_999_999`.
- Sets the looks like milliseconds to whether the value is at least `1_000_000_000_000` and the value is at most `9_999_999_999_999`.
- Returns false if the looks like sec is missing and the looks like milliseconds is missing.
- Returns true if the key is missing.
- Calls `key.toLowerCase()`.
- Returns whether `lower.includes("time")` or `lower.includes("created")` or `lower.includes("updated")` or `lower…`.

*Source: [verify.ts:126–145](../../../../../packages/vibestack/src/emulate/verify.ts#L126-L145)*

### `shapeSignature(node)`

*Takes `node` (`ShapeNode`); returns `string`.*

- Branches on the node's kind:
  When `"null"`:
  When `"boolean"`:
  When `"number"`:
  When `"string"`:
  When `"unknown"`:
    - Returns the node's kind.
  When `"array"`:
    - Returns whether ``array<${shapeSignature(node.item)}>``.
  When `"object"`:
    - Calls `Object.keys(node.fields) .sort() .map((k) => `${k}:${shapeSignature(node.fields[k]!)}`)`.
    - Returns ``{${entries.join(",")}}``.
  When `"union"`:
    - Delegates to `node.variants.map(shapeSignature).sort().join("|")`.

*Source: [verify.ts:147–166](../../../../../packages/vibestack/src/emulate/verify.ts#L147-L166)*

### `mergeShapes(a, b)`

*Takes `a` (`ShapeNode`) and `b` (`ShapeNode`); returns `ShapeNode`.*

- Returns the b if the a is an unknown.
- Returns the a if the b is an unknown.
- When the a's kind is the b's kind:
  - Returns the a if the a is a null or the a is a boolean.
  - Returns whether the a's volatile is `b.volatile ? a : { kind: "number" }` if the a is a number and the b is a number.
  - Returns whether the a's volatile is `b.volatile ? a : { kind: "string" }` if the a is a string and the b is a string.
  - When the a is an array and the b is an array:
    - Returns the b if `a.empty`.
    - Returns the a when `b.empty`, otherwise returns `{ kind: "array", item: mergeShapes(a.item, b.item) }`.
  - When the a is an object and the b is an object:
    - Sets the fields to an empty object.
    - Sets the keys to `new Set([...Object.keys(a.fields), ...Object.keys(b.fields)])`.
    - Walks through each key in `[...keys].sort()`:
      - Sets the left to `a.fields[key]`.
      - Sets the right to `b.fields[key]`.
      - When the left exists and the right exists:
        - Updates `fields[key] = mergeShapes(left, right)`.
      - Otherwise:
        - When the left exists:
          - Updates `fields[key] = mergeShapes(left, { kind: "null" })`.
        - Otherwise:
          - If the right exists, updates `fields[key] = mergeShapes({ kind: "null" }, right)`.
    - Returns `{ kind: "object", fields }`.
- Sets the flat to an empty list.
- Sets the push to `(node: ShapeNode): void => { if (node.kind === "union") { for (const v of node.vari…`.
- Calls `push(a)`.
- Calls `push(b)`.
- Returns whether `flat.length === 1 ? flat[0]! : { kind: "union", variants: flat }`.

*Source: [verify.ts:168–209](../../../../../packages/vibestack/src/emulate/verify.ts#L168-L209)*

### `extractShape(value, options?)`

Extract a canonical structural JSON shape, normalizing volatile values and stripping ignored keys.

*Takes `value` and optional `options` (`ExtractShapeOptions`); returns `ShapeNode`.*

Sets the ignore to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`, sets the strip volatile keys to `options?.stripVolatileKeys ?? true`, sets the visit to `(val: unknown, key?: string): ShapeNode => { if (val === null || val === undefined)…`, and delegates to `visit(value)`.

*Source: [verify.ts:212–248](../../../../../packages/vibestack/src/emulate/verify.ts#L212-L248)*

### `normalizeContentType(contentType)`

Normalize a `content-type` header to its media type (e.g. `application/json`).

*Takes `contentType` (`string`); returns `string`.*

Delegates to `contentType.split(";")[0]!.trim().toLowerCase()`.

*Source: [verify.ts:251–253](../../../../../packages/vibestack/src/emulate/verify.ts#L251-L253)*

### `isShapeNode(value)`

*Takes `value`; returns `boolean`.*

Delegates to `isShapeNodeLike(value)`.

*Source: [verify.ts:255–257](../../../../../packages/vibestack/src/emulate/verify.ts#L255-L257)*

### `isResponseShape(value)`

*Takes `value`; returns `boolean`.*

Delegates to `isResponseShapeLike(value)`.

*Source: [verify.ts:259–261](../../../../../packages/vibestack/src/emulate/verify.ts#L259-L261)*

### `describeShape(node)`

*Takes `node` (`ShapeNode`); returns `string`.*

- Branches on the node's kind:
  When `"null"`:
  When `"boolean"`:
  When `"number"`:
  When `"string"`:
  When `"unknown"`:
    - Returns the node's kind.
  When `"array"`:
    - Returns whether `node.empty ? "array<empty>" : `array<${describeShape(node.item)}>``.
  When `"object"`:
    - Returns ``object{${Object.keys(node.fields).sort().join(", ")}}``.
  When `"union"`:
    - Delegates to `node.variants.map(describeShape).join(" | ")`.

*Source: [verify.ts:263–278](../../../../../packages/vibestack/src/emulate/verify.ts#L263-L278)*

### `stripIgnoredFromNode(node, ignore, stripVolatileKeys)`

*Takes `node` (`ShapeNode`), `ignore` (`ReadonlySet<string>`), and `stripVolatileKeys` (`boolean`); returns `ShapeNode`.*

- When the node is an object:
  - Sets the fields to an empty object.
  - For each `[k, v]` in `Object.entries(node.fields)`:
    - Calls `k.toLowerCase()`.
    - If `!(ignore.has(lower))`, if `!(stripVolatileKeys && DEFAULT_VOLATILE_KEYS.has(lower))`, updates `fields[k] = stripIgnoredFromNode(v, ignore, stripVolatileKeys)`.
  - Returns `{ kind: "object", fields }`.
- Returns `{ ...node, item: stripIgnoredFromNode(node.item, ignore, stripVolatileKeys) }` if the node is an array.
- Returns `{ kind: "union", variants: node.variants.map((v) => stripIgnoredFromNode(v, ignore, strip…` when the node is an union, otherwise returns the node.

*Source: [verify.ts:280–298](../../../../../packages/vibestack/src/emulate/verify.ts#L280-L298)*

### `isNullableShape(node)`

*Takes `node` (`ShapeNode`); returns `boolean`.*

Returns `node.kind === "null" || (node.kind === "union" && node.variants.some((v) => v.kind === "n…`.

*Source: [verify.ts:300–302](../../../../../packages/vibestack/src/emulate/verify.ts#L300-L302)*

### `diffNodes(expected, actual, path, issues, allowExtraKeys)`

*Takes `expected` (`ShapeNode`), `actual` (`ShapeNode`), `path` (`string`), `issues` (`ShapeDiffIssue[]`), and `allowExtraKeys` (`boolean`).*

- Returns if the expected is an unknown or the actual is an unknown.
- When the expected is an union:
  - Sets the actual variants to the actual's variants when the actual is an union, otherwise `[actual]`.
  - Calls `actualVariants.every((av) => expected.variants.some((ev) => { const probe: ShapeDiffIss…`.
  - When the all satisfied is missing:
    - Sets the is nullability to `actual.kind === "null" || expected.variants.some((v) => v.kind === "null")`.
    - Appends `{ path, kind: isNullability ? "nullability-mismatch" : "typ…` to the issues.
  - Returns.
- When the actual is an union:
  - Calls `actual.variants.some((v) => v.kind === "null")`.
  - Appends `{ path, kind: hasNull ? "nullability-mismatch" : "type-mism…` to the issues.
  - Returns.
- When the expected's kind is not the actual's kind:
  - Sets the is nullability to expected.kind === "null" || actual.kind === "null.
  - Appends `{ path, kind: isNullability ? "nullability-mismatch" : "typ…` to the issues.
  - Returns.
- When the expected is an array and the actual is an array:
  - Returns if `expected.empty` or `actual.empty`.
  - Sets the item issues to an empty list.
  - Calls `diffNodes(expected.item, actual.item, `${path}[]`, itemIssues, allowExtraKeys)`.
  - Walks through each issue in the item issues:
    - Appends the issue to the issues.
  - Returns.
- When the expected is an object and the actual is an object:
  - Walks through each key in `Object.keys(expected.fields).sort()`:
    - Sets the child path to ``${path}.${key}``.
    - Sets the expected field to `expected.fields[key]`.
    - When `!Object.hasOwn(actual.fields, key)`:
      - When `!(isNullableShape(expectedField))`:
        - Appends `{ path: childPath, kind: "missing-key", expected: describeS…` to the issues.
        - Skips to the next iteration.
    - Calls `diffNodes(expectedField, actual.fields[key]!, childPath, issues, allowExtraKeys)`.
  - When the allow extra keys is missing:
    - Walks through each key in `Object.keys(actual.fields).sort()`:
      - When `!Object.hasOwn(expected.fields, key)`:
        - Sets the child path to ``${path}.${key}``.
        - Appends whether `{ path: childPath, kind: "extra-key", expected: "<absent>",…` to the issues.

*Source: [verify.ts:304–401](../../../../../packages/vibestack/src/emulate/verify.ts#L304-L401)*

### `diffShapes(expected, actual, options?)`

Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.

*Takes `expected` (`ResponseShape | ShapeNode | unknown`), `actual` (`ResponseShape | ShapeNode | unknown`), and optional `options` (`DiffShapesOptions`); returns `ShapeDiffResult`.*

- Sets the issues to an empty list.
- Sets the allow extra keys to `options?.allowExtraKeys ?? false`.
- Sets the ignore to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`.
- Sets the strip volatile keys to `options?.stripVolatileKeys ?? true`.
- Sets the ignore content type parameters to `options?.ignoreContentTypeParams ?? true`.
- When `isResponseShape(expected)` and `isResponseShape(actual)`:
  - If the expected's status is not the actual's status, appends `{ path: "$.status", kind: "status", expected: String(expect…` to the issues.
  - Sets the exp ct to `normalizeContentType(expected.contentType)` when the ignore content type parameters exists, otherwise `expected.con…`.
  - Sets the act ct to `normalizeContentType(actual.contentType)` when the ignore content type parameters exists, otherwise `actual.content…`.
  - If the exp ct is not the act ct, appends `{ path: "$.contentType", kind: "content-type", expected: ex…` to the issues.
  - Calls `stripIgnoredFromNode(expected.body, ignore, stripVolatileKeys)`.
  - Calls `stripIgnoredFromNode(actual.body, ignore, stripVolatileKeys)`.
  - Calls `diffNodes(expBody, actBody, "$.body", issues, allowExtraKeys)`.
  - Returns whether `{ ok: issues.length` is `0, issues }`.
- Sets the exp node to `stripIgnoredFromNode(expected, ignore, stripVolatileKeys)` when `isShapeNode(expected)`, otherwise `…`.
- Sets the act node to `stripIgnoredFromNode(actual, ignore, stripVolatileKeys)` when `isShapeNode(actual)`, otherwise `ext…`.
- Calls `diffNodes(expNode, actNode, "$", issues, allowExtraKeys)`.
- Returns whether `{ ok: issues.length` is `0, issues }`.

*Source: [verify.ts:407–453](../../../../../packages/vibestack/src/emulate/verify.ts#L407-L453)*

### `validateCapturedExchange(raw, source?)`

Validate a parsed JSON value conforms to {@link CapturedExchange} before parity verification.

*Takes `raw` and optional `source` (`string`); returns `CapturedExchange`.*

- Throws an error (`Invalid capture file (${source}): expected JSON object`) if the raw is not an object or the raw is not set or `Array.isArray(raw)`.
- Sets the rec to the raw.
- Throws an error if the rec's version is not 1.
- Sets the request to the rec's request.
- Throws an error (`Invalid capture file (${source}): missing request object`) if the request is not an object or the request is not set or `Array.isArray(req)`.
- Sets the request rec to the request.
- Throws an error if the request rec's method is not a string or `!reqRec.method.trim()`.
- Throws an error if the request rec's URL is not a string or `!reqRec.url.trim()`.
- Throws an error if `!isResponseShape(rec.shape)`.
- Returns the raw.

*Source: [verify.ts:507–530](../../../../../packages/vibestack/src/emulate/verify.ts#L507-L530)*

### `isBinaryMediaType(media)`

*Takes `media` (`string`); returns `boolean`.*

Returns whether the media starts with "image/" or the media starts with "audio/" or the media starts with "video/" or `…`.

*Source: [verify.ts:532–540](../../../../../packages/vibestack/src/emulate/verify.ts#L532-L540)*

### `parseSseDataValue(rawData)`

*Takes `rawData` (`string`).*

Returns "[DONE]" if the raw data is "[DONE]", returns "" if `rawData.trim()` is "", and delegates to `tryParseJsonHeuristic(rawData, { primitives: true })`.

*Source: [verify.ts:545–549](../../../../../packages/vibestack/src/emulate/verify.ts#L545-L549)*

### `parseSseStream(text)`

Parse a `text/event-stream` wire body into structured frames with JSON-decoded `data` payloads.

*Takes `text` (`string`); returns `readonly ParsedSseFrame[]`.*

- Sets the frames to an empty list.
- Sets the current ID to nothing (`undefined`).
- Sets the current event to nothing (`undefined`).
- Sets the data lines to an empty list.
- Sets the flush to `(): void => { if (dataLines.length === 0 && currentEvent === undefined && currentId…`.
- Walks through each raw line in `text.split(/\r?\n/)`:
  - When the raw line is "":
    - Calls `flush()`.
    - Skips to the next iteration.
  - When `!(rawLine.startsWith(":"))`:
    - Calls `rawLine.indexOf(":")`.
    - Sets the field to the raw line when the colon is -1, otherwise `rawLine.slice(0, colon)`.
    - Sets the value to "" when the colon is -1, otherwise `rawLine.slice(colon + 1)`.
    - If the value starts with " ", updates the value to `value.slice(1)`.
    - When the field is "data":
      - Appends the value to the data lines.
    - Otherwise:
      - When the field is "event":
        - Updates the current event to the value.
      - Otherwise:
        - If the field is "id", updates the current ID to the value.
- Calls `flush()`.
- Returns the frames.

*Source: [verify.ts:552–587](../../../../../packages/vibestack/src/emulate/verify.ts#L552-L587)*

### `serializeRequestBody(body, headers)`

*Takes `body` and `headers` (`Record<string, string>`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the body is missing or the body is not set.
- Returns the body if the body is a string.
- Calls `Object.keys(headers).some((k) => k.toLowerCase() === "content-type")`.
- If the has content type is missing, updates `headers["content-type"] = "application/json"`.
- Delegates to `JSON.stringify(body)`.

*Source: [verify.ts:589–595](../../../../../packages/vibestack/src/emulate/verify.ts#L589-L595)*

### `parseFetchBody(res, maxBodyBytes?)`

*Takes `res` (`Response`) and optional `maxBodyBytes` (`number`); asynchronously returns `Promise<{ readonly contentType: string; readonly body: unknown; }>`.*

- Sets the content type to res.headers.get("content-type") ?? ".
- Calls `normalizeContentType(contentType)` (Normalize a `content-type` header to its media type (e.g. `application/json`).).
- Calls `Buffer.from((await readBoundedBytes(res, maxBodyBytes)).buffer)`.
- When `isBinaryMediaType(media)`:
  - Sets the summary to `{ kind: "binary", contentType: media, byteLength: bytes.byteLength, sha256: createH…`.
  - Returns `{ contentType, body: summary }`.
- Calls `bytes.toString("utf8")`.
- Returns `{ contentType, body: parseSseStream(text) }` if the media is "text/event-stream".
- Returns `{ contentType, body: null }` when `text.trim()` is "", otherwise returns `{ contentType, body: tryParseJsonHeuristic(text, { forceJson: media.includes("json") }) }`.

*Source: [verify.ts:597–619](../../../../../packages/vibestack/src/emulate/verify.ts#L597-L619)*

### `headersToRecord(headers)`

*Takes `headers` (`Headers`); returns `Record<string, string>`.*

Sets the out to an empty object, calls `headers.forEach((value, key) => { out[key.toLowerCase()] = value; })`, and returns the out.

*Source: [verify.ts:621–627](../../../../../packages/vibestack/src/emulate/verify.ts#L621-L627)*

### `captureExchange(options)`

Perform an opt-in live HTTP request, redact all secrets, verify zero leaks, and return the captured exchange + shape.

*Takes `options` (`CaptureExchangeOptions`); asynchronously returns `Promise<CapturedExchange>`.*

- Calls `(options.method ?? "GET").toUpperCase()`.
- Sets the outbound headers to `{ ...(options.headers ?? {}) }`.
- Sets the wire body to nothing (`undefined`) when the method is "GET" or the method is "HEAD", otherwise `serializeRequestBody(options.bo…`.
- Sets the do fetch to `options.fetchImpl ?? globalThis.fetch`.
- Sets the signal to `options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`.
- Awaits `doFetch(options.url, { method, headers: outboundHeaders, body: wireBody, signal, })`.
- Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )`.
- Sets the shape to `{ status: res.status, contentType: normalizeContentType(contentType), body: extract…`.
- Calls `redactPayload(rawResponseBody)`.
- Sets the exchange to `{ version: 1, capturedAt: new Date().toISOString(), request: { method, url: redactU…`.
- Calls `assertNoSecrets(exchange, "captureExchange")`.
- Returns the exchange.

*Source: [verify.ts:630–675](../../../../../packages/vibestack/src/emulate/verify.ts#L630-L675)*

### `saveCapture(filePath, capture)`

Persist a {@link CapturedExchange} atomically after verifying zero unredacted secrets exist.

*Takes `filePath` (`string`) and `capture` (`CapturedExchange`).*

Calls `assertNoSecrets(capture, filePath)`, then calls `saveJsonAtomic(filePath, capture)`.

*Source: [verify.ts:678–681](../../../../../packages/vibestack/src/emulate/verify.ts#L678-L681)*

### `verifyEmulatorParity(options)`

Hit a local emulator endpoint and diff its response shape against a redacted real-API capture.

*Takes `options` (`VerifyEmulatorParityOptions`); asynchronously returns `Promise<ParityVerificationResult>`.*

- Calls `(options.method ?? options.realCapture.request.method ?? "GET").toUpperCase()`.
- Strips trailing slashes from the options' emulator origin.
- Sets the normalized path to the options' path when the options' path starts with "/", otherwise ``/${options.path}``.
- Sets the emulator URL to ``${normalizedOrigin}${normalizedPath}``.
- Sets the outbound headers to `{ ...(options.headers ?? {}) }`.
- Sets the payload to the options' body when the options' body is present, otherwise the options's real capture request body.
- Sets the wire body to nothing (`undefined`) when the method is "GET" or the method is "HEAD", otherwise `serializeRequestBody(payload, o…`.
- Sets the do fetch to `options.fetchImpl ?? globalThis.fetch`.
- Sets the signal to `options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`.
- Awaits `doFetch(emulatorUrl, { method, headers: outboundHeaders, body: wireBody, signal, })`.
- Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )`.
- Sets the actual shape to `{ status: res.status, contentType: normalizeContentType(contentType), body: extract…`.
- Calls `diffShapes(options.realCapture.shape, actualShape, options.diffOptions)` (Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.).
- Returns `{ ok: diff.ok, verifiedAt: new Date().toISOString(), emulatorUrl, method, expectedShape: …`.

*Source: [verify.ts:710–750](../../../../../packages/vibestack/src/emulate/verify.ts#L710-L750)*
