# verify.ts

*Source: [packages/vibestack/src/emulate/verify.ts](../../../../../packages/vibestack/src/emulate/verify.ts) · TypeScript · rev `5936cb15dfda`*

## Overview

```mermaid
flowchart LR
    mergeShapes["mergeShapes"]
    shapeSignature["shapeSignature"]
    extractShape["extractShape"]
    classifyVolatileString["classifyVolatileString"]
    diffShapes["diffShapes"]
    stripIgnoredFromNode["stripIgnoredFromNode"]
    diffNodes["diffNodes"]
    parseFetchBody["parseFetchBody"]
    normalizeContentType["normalizeContentType"]
    captureExchange["captureExchange"]
    verifyEmulatorParity["verifyEmulatorParity"]
    mergeShapes --> shapeSignature
    extractShape --> classifyVolatileString
    extractShape --> mergeShapes
    diffShapes --> stripIgnoredFromNode
    diffShapes --> diffNodes
    parseFetchBody --> normalizeContentType
    captureExchange --> parseFetchBody
    verifyEmulatorParity --> parseFetchBody
    verifyEmulatorParity --> diffShapes
```

## Data Shapes & Contracts

### `ResponseShape` *(Data Shape)* · [verify.ts:57–61](../../../../../packages/vibestack/src/emulate/verify.ts#L57-L61)

Structural HTTP response contract shape.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required, read-only |
| **contentType** | text | required, read-only |
| **body** | `ShapeNode` | required, read-only |

### `ExtractShapeOptions` *(Data Shape)* · [verify.ts:64–68](../../../../../packages/vibestack/src/emulate/verify.ts#L64-L68)

Options controlling {@link extractShape}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ignoreKeys** | list of text | optional, read-only |
| **stripVolatileKeys** | yes/no flag | optional, read-only |

### `DiffShapesOptions` *(Data Shape)* · [verify.ts:71–76](../../../../../packages/vibestack/src/emulate/verify.ts#L71-L76)

Options controlling {@link diffShapes}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **allowExtraKeys** | yes/no flag | optional, read-only |
| **ignoreContentTypeParams** | yes/no flag | optional, read-only |

### `ShapeDiffIssue` *(Data Shape)* · [verify.ts:79–91](../../../../../packages/vibestack/src/emulate/verify.ts#L79-L91)

Single structural contract mismatch reported by {@link diffShapes}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **kind** | `\| "status" \| "content-type" \| "missing-key" \| "extra-key" \| "type-misma…` | required, read-only |
| **expected** | text | required, read-only |
| **actual** | text | required, read-only |
| **message** | text | required, read-only |

### `ShapeDiffResult` *(Data Shape)* · [verify.ts:94–97](../../../../../packages/vibestack/src/emulate/verify.ts#L94-L97)

Outcome returned by {@link diffShapes}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **issues** | list of `ShapeDiffIssue` | required, read-only |

### `BinaryBodyCapture` *(Data Shape)* · [verify.ts:460–465](../../../../../packages/vibestack/src/emulate/verify.ts#L460-L465)

Structured binary body summary emitted when capturing binary media types (`image/*`, `audio/*`, `video/*`, etc.).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `"binary"` | required, read-only |
| **contentType** | text | required, read-only |
| **byteLength** | number | required, read-only |
| **sha256** | text | required, read-only |

### `ParsedSseFrame` *(Data Shape)* · [verify.ts:468–472](../../../../../packages/vibestack/src/emulate/verify.ts#L468-L472)

Single parsed Server-Sent Event frame emitted when capturing `text/event-stream` responses.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | optional, read-only |
| **event** | text | optional, read-only |
| **data** | any value | required, read-only |

### `CaptureExchangeOptions` *(Data Shape)* · [verify.ts:475–485](../../../../../packages/vibestack/src/emulate/verify.ts#L475-L485)

Options for {@link captureExchange}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **method** | text | optional, read-only |
| **url** | text | required, read-only |
| **headers** | `Readonly<Record<string, string>>` | optional, read-only |
| **body** | any value | optional, read-only |
| **extractOptions** | `ExtractShapeOptions` | optional, read-only |
| **fetchImpl** | same type as `fetch` | optional, read-only |
| **signal** | `AbortSignal` | optional, read-only |
| **timeoutMs** | number | optional, read-only |
| **maxBodyBytes** | number | optional, read-only |

### `CapturedExchange` *(Data Shape)* · [verify.ts:488–504](../../../../../packages/vibestack/src/emulate/verify.ts#L488-L504)

Redacted HTTP request/response contract artifact produced by {@link captureExchange}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | `1` | required, read-only |
| **capturedAt** | text | required, read-only |
| **request** | `{ readonly method: string; readonly url: string; readonly headers: Reco…` | required, read-only |
| **response** | `{ readonly status: number; readonly contentType: string; readonly heade…` | required, read-only |
| **shape** | `ResponseShape` | required, read-only |

### `VerifyEmulatorParityOptions` *(Data Shape)* · [verify.ts:684–696](../../../../../packages/vibestack/src/emulate/verify.ts#L684-L696)

Options for {@link verifyEmulatorParity}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **realCapture** | `CapturedExchange` | required, read-only |
| **emulatorOrigin** | text | required, read-only |
| **path** | text | required, read-only |
| **method** | text | optional, read-only |
| **headers** | `Readonly<Record<string, string>>` | optional, read-only |
| **body** | any value | optional, read-only |
| **diffOptions** | `DiffShapesOptions` | optional, read-only |
| **fetchImpl** | same type as `fetch` | optional, read-only |
| **signal** | `AbortSignal` | optional, read-only |
| **timeoutMs** | number | optional, read-only |
| **maxBodyBytes** | number | optional, read-only |

### `ParityVerificationResult` *(Data Shape)* · [verify.ts:699–707](../../../../../packages/vibestack/src/emulate/verify.ts#L699-L707)

Result of comparing a local emulator response against a captured real-API exchange.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **verifiedAt** | text | required, read-only |
| **emulatorUrl** | text | required, read-only |
| **method** | text | required, read-only |
| **expectedShape** | `ResponseShape` | required, read-only |
| **actualShape** | `ResponseShape` | required, read-only |
| **issues** | list of `ShapeDiffIssue` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`VolatileKind`** | type | Volatile value class normalized away during shape comparison. (`"uuid" \| "iso-date" \| "unix-timestamp" \| "request-id" \| "nonce" \| "signature"`) | [verify.ts:43](../../../../../packages/vibestack/src/emulate/verify.ts#L43) |
| **`ShapeNode`** | type | Canonical structural JSON type representation. (`{ readonly kind: "null" } \| { readonly kind: "boolean" } \| { readonly kind: "number"; readonly volatile?: "unix-timestamp" } \| { readonly kind: "string"; rea…`) | [verify.ts:46–54](../../../../../packages/vibestack/src/emulate/verify.ts#L46-L54) |

## Behavior

### `classifyVolatileString(value, key?)`

*Takes `value` (text) and optional `key` (text); returns optional `VolatileKind`.*

```mermaid
flowchart TD
    s1(["classifyVolatileString"])
    s2{"UUID_RE.test(value)?"}
    s1 --> s2
    s3["Return uuid"]
    s2 -- "Yes" --> s3
    s4{"ISO_DATE_RE.test(value)?"}
    s2 --> s4
    s5["Return iso-date"]
    s4 -- "Yes" --> s5
    s6{"REQUEST_ID_RE.test(value)?"}
    s4 --> s6
    s7["Return request-id"]
    s6 -- "Yes" --> s7
    s8["key?.toLowerCase()"]
    s6 --> s8
    s9{"the lower key is nonce?"}
    s8 --> s9
    s10["Return nonce"]
    s9 -- "Yes" --> s10
    s11{"the lower key is signature or the lower key…?"}
    s9 --> s11
    s12["Return signature"]
    s11 -- "Yes" --> s12
    s13(["Return undefined"])
    s11 --> s13
```

- Returns "uuid" if `UUID_RE.test(value)`.
- Returns "iso-date" if `ISO_DATE_RE.test(value)`.
- Returns "request-id" if `REQUEST_ID_RE.test(value)`.
- Calls `key?.toLowerCase()`.
- Returns "nonce" if the lower key is "nonce".
- Returns "signature" when the lower key is "signature" or the lower key is "sig", otherwise returns nothing (`undefined`).

*Source: [verify.ts:116–124](../../../../../packages/vibestack/src/emulate/verify.ts#L116-L124)*

### `isUnixTimestamp(value, key?)`

*Takes `value` (number) and optional `key` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isUnixTimestamp"])
    s2{"the value is not an integer?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set looks like sec"]
    s2 --> s4
    s5["Set looks like milliseconds"]
    s4 --> s5
    s6{"the looks like sec is missing and the looks…?"}
    s5 --> s6
    s7["Return false"]
    s6 -- "Yes" --> s7
    s8{"the key is missing?"}
    s6 --> s8
    s9["Return true"]
    s8 -- "Yes" --> s9
    s10["key.toLowerCase()"]
    s8 --> s10
    s11(["Return lower.includes(time) // lower.inclu…"])
    s10 --> s11
```

- Returns false if the value is not an integer.
- Sets the looks like sec to whether the value is at least `1_000_000_000` and the value is at most `9_999_999_999`.
- Sets the looks like milliseconds to whether the value is at least `1_000_000_000_000` and the value is at most `9_999_999_999_999`.
- Returns false if the looks like sec is missing and the looks like milliseconds is missing.
- Returns true if the key is missing.
- Calls `key.toLowerCase()`.
- Returns whether `lower.includes("time")` or `lower.includes("created")` or `lower.includes("updated")` or `lower…`.

*Source: [verify.ts:126–145](../../../../../packages/vibestack/src/emulate/verify.ts#L126-L145)*

### `shapeSignature(node)`

*Takes `node` (`ShapeNode`); returns text.*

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
    - Transforms each item of `Object.keys(node.fields)
        .sort()`.
    - Returns ``{${entries.join(",")}}``.
  When `"union"`:
    - Joins `node.variants.map(shapeSignature).sort()` with "|".

*Source: [verify.ts:147–166](../../../../../packages/vibestack/src/emulate/verify.ts#L147-L166)*

### `mergeShapes(a, b)`

*Takes `a` (`ShapeNode`) and `b` (`ShapeNode`); returns `ShapeNode`.*

- Returns `b` if `a` is an unknown.
- Returns `a` if `b` is an unknown.
- When the a's kind is the b's kind:
  - Returns `a` if `a` is a null or `a` is a boolean.
  - Returns whether the a's volatile is `b.volatile ? a : { kind: "number" }` if `a` is a number and `b` is a number.
  - Returns whether the a's volatile is `b.volatile ? a : { kind: "string" }` if `a` is a string and `b` is a string.
  - When `a` is an array and `b` is an array:
    - Returns `b` if `a.empty`.
    - Returns `a` when `b.empty`, otherwise returns a `"array"` record with `item`.
  - When `a` is an object and `b` is an object:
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
    - Returns a `"object"` record with `fields`.
- Sets the flat to an empty list.
- Helper **`push(node)`:**
  - When the node is an union:
    - Walks through each `v` in the node's variants:
      - Calls `push(v)`.
    - Returns.
  - Calls `shapeSignature(node)`.
  - If `!flat.some((existing) => shapeSignature(existing) === sig)`, appends the node to the flat.
- Calls `push(a)`.
- Calls `push(b)`.
- Returns whether `flat.length === 1 ? flat[0]! : { kind: "union", variants: flat }`.

*Source: [verify.ts:168–209](../../../../../packages/vibestack/src/emulate/verify.ts#L168-L209)*

### `extractShape(value, options?)`

Extract a canonical structural JSON shape, normalizing volatile values and stripping ignored keys.

*Takes `value` and optional `options` (`ExtractShapeOptions`); returns `ShapeNode`.*

```mermaid
flowchart TD
    s1(["extractShape"])
    s2["Set ignore"]
    s1 --> s2
    s3["Set strip volatile keys"]
    s2 --> s3
    s4["Set visit(val, key)"]
    s3 --> s4
    s5["visit(value)"]
    s4 --> s5
```

- Sets the ignore to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`.
- Sets the strip volatile keys to `options?.stripVolatileKeys` (falling back to true).
- Helper **`visit(val, key)`:**
  - Returns a `"null"` record if the value is not set or the value is missing.
  - Returns a `"boolean"` record if the value is a boolean.
  - Returns `isUnixTimestamp(val, key) ? { kind: "number", volatile: "unix-timestamp" } : { kind: "num…` if the value is a number.
  - When the value is a string:
    - Calls `classifyVolatileString(val, key)`.
    - Returns `volatile ? { kind: "string", volatile } : { kind: "string" }`.
  - When the value is an array:
    - Returns a `"array"` record with `item` and `empty` if the value is empty.
    - Calls `visit(val[0])`.
    - For let i = 1; i < val.length; i += 1:
      - Updates the merged to `mergeShapes(merged, visit(val[i]))`.
    - Returns a `"array"` record with `item`.
  - When the value is an object:
    - Sets the fields to an empty object.
    - Walks through each field key in `Object.keys(val as Record<string, unknown>).sort()`:
      - Calls `fieldKey.toLowerCase()`.
      - If `!(ignore.has(lower))`, if `!(stripVolatileKeys && DEFAULT_VOLATILE_KEYS.has(lower))`, updates `fields[fieldKey] = visit((val as Record<string, unknown>)[fieldKey], fieldKey)`.
    - Returns a `"object"` record with `fields`.
  - Returns a `"unknown"` record.
- Delegates to `visit(value)`.

*Source: [verify.ts:212–248](../../../../../packages/vibestack/src/emulate/verify.ts#L212-L248)*

### `normalizeContentType(contentType)`

Normalize a `content-type` header to its media type (e.g. `application/json`).

*Takes `contentType` (text); returns text.*

Delegates to `contentType.split(";")[0]!.trim().toLowerCase()`.

*Source: [verify.ts:251–253](../../../../../packages/vibestack/src/emulate/verify.ts#L251-L253)*

### `isShapeNode(value)`

*Takes `value`; returns yes/no flag.*

Delegates to `isShapeNodeLike(value)`.

*Source: [verify.ts:255–257](../../../../../packages/vibestack/src/emulate/verify.ts#L255-L257)*

### `isResponseShape(value)`

*Takes `value`; returns yes/no flag.*

Delegates to `isResponseShapeLike(value)`.

*Source: [verify.ts:259–261](../../../../../packages/vibestack/src/emulate/verify.ts#L259-L261)*

### `describeShape(node)`

*Takes `node` (`ShapeNode`); returns text.*

- Branches on the node's kind:
  When `"null"`:
  When `"boolean"`:
  When `"number"`:
  When `"string"`:
  When `"unknown"`:
    - Returns the node's kind.
  When `"array"`:
    - Returns `node.empty ? "array<empty>" : `array<${describeShape(node.item)}>``.
  When `"object"`:
    - Returns ``object{${Object.keys(node.fields).sort().join(", ")}}``.
  When `"union"`:
    - Joins `node.variants.map(describeShape)` with " | ".

*Source: [verify.ts:263–278](../../../../../packages/vibestack/src/emulate/verify.ts#L263-L278)*

### `stripIgnoredFromNode(node, ignore, stripVolatileKeys)`

*Takes `node` (`ShapeNode`), `ignore` (set of text), and `stripVolatileKeys` (yes/no flag); returns `ShapeNode`.*

```mermaid
flowchart TD
    s1(["stripIgnoredFromNode"])
    s2{"the node is an object?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the node is an array?"}
    s2 --> s4
    s5["Return { ...node, item: stripIgnoredFromNod…"]
    s4 -- "Yes" --> s5
    s6{"the node is an union?"}
    s4 --> s6
    s7["Return { kind: union, variants: node.varian…"]
    s6 -- "Yes" --> s7
    s8(["Return node"])
    s6 --> s8
```

- When the node is an object:
  - Sets the fields to an empty object.
  - Walks through each entry (`k` and `v`) in `Object.entries(node.fields)`:
    - Calls `k.toLowerCase()`.
    - If `!(ignore.has(lower))`, if `!(stripVolatileKeys && DEFAULT_VOLATILE_KEYS.has(lower))`, updates `fields[k] = stripIgnoredFromNode(v, ignore, stripVolatileKeys)`.
  - Returns a `"object"` record with `fields`.
- Returns an object containing `item` and `ignore` if the node is an array.
- Returns a `"union"` record with `variants` and `ignore` when the node is an union, otherwise returns the node.

*Source: [verify.ts:280–298](../../../../../packages/vibestack/src/emulate/verify.ts#L280-L298)*

### `isNullableShape(node)`

*Takes `node` (`ShapeNode`); returns yes/no flag.*

Returns `node.kind === "null" || (node.kind === "union" && node.variants.some((v) => v.kind === "n…`.

*Source: [verify.ts:300–302](../../../../../packages/vibestack/src/emulate/verify.ts#L300-L302)*

### `diffNodes(expected, actual, path, issues, allowExtraKeys)`

*Takes `expected` (`ShapeNode`), `actual` (`ShapeNode`), `path` (text), `issues` (list of `ShapeDiffIssue`), and `allowExtraKeys` (yes/no flag).*

- Returns if the expected is an unknown or the actual is an unknown.
- When the expected is an union:
  - Sets the actual variants to the actual's variants when the actual is an union, otherwise `[actual]`.
  - Checks whether every item in the actual variants satisfies `expected.variants.some((ev) => { const probe: Shape…`.
  - When the all satisfied is missing:
    - Sets the is nullability to `actual.kind === "null" || expected.variants.some((v) => v.kind === "null")`.
    - Appends `{ path, kind: isNullability ? "nullability-mismatch" : "typ…` to the issues.
  - Returns.
- When the actual is an union:
  - Checks whether any item in the actual's variants has kind matches "null".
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
        - Appends an object containing `path` and `expected` to the issues.
        - Skips to the next iteration.
    - Calls `diffNodes(expectedField, actual.fields[key]!, childPath, issues, allowExtraKeys)`.
  - When the allow extra keys is missing:
    - Walks through each key in `Object.keys(actual.fields).sort()`:
      - When `!Object.hasOwn(expected.fields, key)`:
        - Sets the child path to ``${path}.${key}``.
        - Appends an object containing `path` and `expected` to the issues.

*Source: [verify.ts:304–401](../../../../../packages/vibestack/src/emulate/verify.ts#L304-L401)*

### `diffShapes(expected, actual, options?)`

Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.

*Takes `expected` (`ResponseShape` or `ShapeNode` or any value), `actual` (`ResponseShape` or `ShapeNode` or any value), and optional `options` (`DiffShapesOptions`); returns `ShapeDiffResult`.*

```mermaid
flowchart TD
    s1(["diffShapes"])
    s2["Set issues"]
    s1 --> s2
    s3["Set allow extra keys"]
    s2 --> s3
    s4["Set ignore"]
    s3 --> s4
    s5["Set strip volatile keys"]
    s4 --> s5
    s6["Set ignore content type parameters"]
    s5 --> s6
    s7{"the expected is a response shape and the ac…?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Set exp node"]
    s7 --> s9
    s10["Set act node"]
    s9 --> s10
    s11["diffNodes(expNode, actNode, $, issues, allowE…"]
    s10 --> s11
    s12(["Return { ok: issues.length === 0, issues }"])
    s11 --> s12
```

- Sets the issues to an empty list.
- Sets the allow extra keys to `options?.allowExtraKeys` (falling back to false).
- Sets the ignore to `new Set((options?.ignoreKeys ?? []).map((k) => k.toLowerCase()))`.
- Sets the strip volatile keys to `options?.stripVolatileKeys` (falling back to true).
- Sets the ignore content type parameters to `options?.ignoreContentTypeParams` (falling back to true).
- When the expected is a response shape and the actual is a response shape:
  - If the expected's status is not the actual's status, appends an object containing `path` and `expected` to the issues.
  - Sets the exp ct to `normalizeContentType(expected.contentType)` when the ignore content type parameters exists, otherwise `expected.con…`.
  - Sets the act ct to `normalizeContentType(actual.contentType)` when the ignore content type parameters exists, otherwise `actual.content…`.
  - If the exp ct is not the act ct, appends an object containing `path` and `expected` to the issues.
  - Calls `stripIgnoredFromNode(expected.body, ignore, stripVolatileKeys)`.
  - Calls `stripIgnoredFromNode(actual.body, ignore, stripVolatileKeys)`.
  - Calls `diffNodes(expBody, actBody, "$.body", issues, allowExtraKeys)`.
  - Returns `{ ok: issues.length === 0, issues }`.
- Sets the exp node to `stripIgnoredFromNode(expected, ignore, stripVolatileKeys)` when the expected is a shape node, otherwise `…`.
- Sets the act node to `stripIgnoredFromNode(actual, ignore, stripVolatileKeys)` when the actual is a shape node, otherwise `ext…`.
- Calls `diffNodes(expNode, actNode, "$", issues, allowExtraKeys)`.
- Returns `{ ok: issues.length === 0, issues }`.

*Source: [verify.ts:407–453](../../../../../packages/vibestack/src/emulate/verify.ts#L407-L453)*

### `validateCapturedExchange(raw, source?)`

Validate a parsed JSON value conforms to {@link CapturedExchange} before parity verification.

*Takes `raw` and optional `source` (text); returns `CapturedExchange`.*

```mermaid
flowchart TD
    s1(["validateCapturedExchange"])
    s2{"the raw is not an object or the raw is not …?"}
    s1 --> s2
    s3["Fail: an error (Invalid capture file (${sou…"]
    s2 -- "Yes" --> s3
    s4["Set rec"]
    s2 --> s4
    s5{"the rec's version is not 1?"}
    s4 --> s5
    s6["Fail: an error"]
    s5 -- "Yes" --> s6
    s7["Set request"]
    s5 --> s7
    s8{"the request is not an object or the request…?"}
    s7 --> s8
    s9["Fail: an error (Invalid capture file (${sou…"]
    s8 -- "Yes" --> s9
    s10["Set request rec"]
    s8 --> s10
    s11{"the request rec's method is not a string or…?"}
    s10 --> s11
    s12["Fail: an error"]
    s11 -- "Yes" --> s12
    s13{"the request rec's URL is not a string or !r…?"}
    s11 --> s13
    s14["Fail: an error"]
    s13 -- "Yes" --> s14
    s15{"the rec's shape is not a response shape?"}
    s13 --> s15
    s16["Fail: an error"]
    s15 -- "Yes" --> s16
    s17(["Return raw"])
    s15 --> s17
```

- Throws an error (`Invalid capture file (${source}): expected JSON object`) if the raw is not an object or the raw is not set or the raw is an array.
- Sets the rec to the raw.
- Throws an error if the rec's version is not 1.
- Sets the request to the rec's request.
- Throws an error (`Invalid capture file (${source}): missing request object`) if the request is not an object or the request is not set or the request is an array.
- Sets the request rec to the request.
- Throws an error if the request rec's method is not a string or `!reqRec.method.trim()`.
- Throws an error if the request rec's URL is not a string or `!reqRec.url.trim()`.
- Throws an error if the rec's shape is not a response shape.
- Returns the raw.

*Source: [verify.ts:507–530](../../../../../packages/vibestack/src/emulate/verify.ts#L507-L530)*

### `isBinaryMediaType(media)`

*Takes `media` (text); returns yes/no flag.*

Returns whether the media starts with "image/" or the media starts with "audio/" or the media starts with "video/" or `…`.

*Source: [verify.ts:532–540](../../../../../packages/vibestack/src/emulate/verify.ts#L532-L540)*

### `parseSseDataValue(rawData)`

*Takes `rawData` (text).*

Returns "[DONE]" if the raw data is "[DONE]", returns "" if `rawData.trim()` is "", and delegates to `tryParseJsonHeuristic(rawData, { primitives: true })`.

*Source: [verify.ts:545–549](../../../../../packages/vibestack/src/emulate/verify.ts#L545-L549)*

### `parseSseStream(text)`

Parse a `text/event-stream` wire body into structured frames with JSON-decoded `data` payloads.

*Takes `text` (text); returns list of `ParsedSseFrame`.*

```mermaid
flowchart TD
    s1(["parseSseStream"])
    s2["Set frames"]
    s1 --> s2
    s3["Set current ID"]
    s2 --> s3
    s4["Set current event"]
    s3 --> s4
    s5["Set data lines"]
    s4 --> s5
    s6["Set flush()"]
    s5 --> s6
    s7["For each rawLine in text.split(/\r?\n/)"]
    s6 --> s7
    s8["flush()"]
    s7 --> s8
    s9(["Return frames"])
    s8 --> s9
```

- Sets the frames to an empty list.
- Sets the current ID to nothing (`undefined`).
- Sets the current event to nothing (`undefined`).
- Sets the data lines to an empty list.
- Helper **`flush()`:**
  - Returns if the data lines is empty and the current event is missing and the current ID is missing.
  - Joins `dataLines` with "\n".
  - Appends `{ ...(currentId !== undefined ? { id: currentId } : {}), ..…` to the frames.
  - Updates the current ID to nothing (`undefined`).
  - Updates the current event to nothing (`undefined`).
  - Updates the data lines to an empty list.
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

*Takes `body` and `headers` (map from text to text); returns optional text.*

```mermaid
flowchart TD
    s1(["serializeRequestBody"])
    s2{"the body is missing or the body is not set?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the body is a string?"}
    s2 --> s4
    s5["Return body"]
    s4 -- "Yes" --> s5
    s6["Checks whether any item in Object.keys(header…"]
    s4 --> s6
    s7{"the has content type is missing?"}
    s6 --> s7
    s8["headers[content-type] = application/json"]
    s7 -- "Yes" --> s8
    s9["Serializes body to JSON"]
    s7 --> s9
```

- Returns nothing (`undefined`) if the body is missing or the body is not set.
- Returns the body if the body is a string.
- Checks whether any item in `Object.keys(headers)` satisfies `k.toLowerCase()` is "content-type".
- If the has content type is missing, updates `headers["content-type"] = "application/json"`.
- Serializes `body` to JSON.

*Source: [verify.ts:589–595](../../../../../packages/vibestack/src/emulate/verify.ts#L589-L595)*

### `parseFetchBody(res, maxBodyBytes?)`

*Takes `res` (`Response`) and optional `maxBodyBytes` (number); asynchronously returns `{ readonly contentType: string; readonly body: unknown; }`.*

```mermaid
flowchart TD
    s1(["parseFetchBody"])
    s2["Set content type"]
    s1 --> s2
    s3["normalizeContentType(contentType)"]
    s2 --> s3
    s4["Buffer.from((await readBoundedBytes(res, maxB…"]
    s3 --> s4
    s5{"the media is a binary media type?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["bytes.toString(utf8)"]
    s5 --> s7
    s8{"the media is text/event-stream?"}
    s7 --> s8
    s9["Return { contentType, body: parseSseStream(…"]
    s8 -- "Yes" --> s9
    s10{"text.trim() is?"}
    s8 --> s10
    s11["Return { contentType, body: null }"]
    s10 -- "Yes" --> s11
    s12(["Return { contentType, body: tryParseJsonHe…"])
    s10 --> s12
```

- Sets the content type to res.headers.get("content-type") ?? ".
- Calls `normalizeContentType(contentType)` (Normalize a `content-type` header to its media type (e.g. `application/json`).).
- Calls `Buffer.from((await readBoundedBytes(res, maxBodyBytes)).buffer)`.
- When the media is a binary media type:
  - Sets the summary to a `"binary"` record with `contentType`, `byteLength` and `sha256`.
  - Returns `{ contentType, body: summary }`.
- Calls `bytes.toString("utf8")`.
- Returns `{ contentType, body: parseSseStream(text) }` if the media is "text/event-stream".
- Returns `{ contentType, body: null }` when `text.trim()` is "", otherwise returns an object containing `contentType` and `forceJson`.

*Source: [verify.ts:597–619](../../../../../packages/vibestack/src/emulate/verify.ts#L597-L619)*

### `headersToRecord(headers)`

*Takes `headers` (`Headers`); returns map from text to text.*

Sets the out to an empty object, calls `headers.forEach((value, key) => { out[key.toLowerCase()] = value; })`, and returns the out.

*Source: [verify.ts:621–627](../../../../../packages/vibestack/src/emulate/verify.ts#L621-L627)*

### `captureExchange(options)`

Perform an opt-in live HTTP request, redact all secrets, verify zero leaks, and return the captured exchange + shape.

*Takes `options` (`CaptureExchangeOptions`); asynchronously returns `CapturedExchange`.*

- Calls `(options.method ?? "GET").toUpperCase()`.
- Sets the outbound headers to `{ ...(options.headers ?? {}) }`.
- Sets the wire body to nothing (`undefined`) when the method is "GET" or the method is "HEAD", otherwise `serializeRequestBody(options.bo…`.
- Sets the do fetch to the options' fetch impl (falling back to the global this' fetch).
- Sets the signal to the options' signal (falling back to `AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`).
- Awaits `doFetch(options.url, { method, headers: outboundHeaders, body: wireBody, signal, })`.
- Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )`.
- Sets the shape to an object containing `status`, `contentType`, and `body`.
- Calls `redactPayload(rawResponseBody)`.
- Sets the exchange to an object containing `version`, `capturedAt`, `request`, and `method`.
- Calls `assertNoSecrets(exchange, "captureExchange")`.
- Returns the exchange.

*Source: [verify.ts:630–675](../../../../../packages/vibestack/src/emulate/verify.ts#L630-L675)*

### `saveCapture(filePath, capture)`

Persist a {@link CapturedExchange} atomically after verifying zero unredacted secrets exist.

*Takes `filePath` (text) and `capture` (`CapturedExchange`).*

Calls `assertNoSecrets(capture, filePath)`, then calls `saveJsonAtomic(filePath, capture)`.

*Source: [verify.ts:678–681](../../../../../packages/vibestack/src/emulate/verify.ts#L678-L681)*

### `verifyEmulatorParity(options)`

Hit a local emulator endpoint and diff its response shape against a redacted real-API capture.

*Takes `options` (`VerifyEmulatorParityOptions`); asynchronously returns `ParityVerificationResult`.*

- Calls `(options.method ?? options.realCapture.request.method ?? "GET").toUpperCase()`.
- Strips trailing slashes from the options' emulator origin.
- Sets the normalized path to the options' path when the options' path starts with "/", otherwise ``/${options.path}``.
- Sets the emulator URL to ``${normalizedOrigin}${normalizedPath}``.
- Sets the outbound headers to `{ ...(options.headers ?? {}) }`.
- Sets the payload to the options' body when the options' body is present, otherwise the options's real capture request body.
- Sets the wire body to nothing (`undefined`) when the method is "GET" or the method is "HEAD", otherwise `serializeRequestBody(payload, o…`.
- Sets the do fetch to the options' fetch impl (falling back to the global this' fetch).
- Sets the signal to the options' signal (falling back to `AbortSignal.timeout(options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS)`).
- Awaits `doFetch(emulatorUrl, { method, headers: outboundHeaders, body: wireBody, signal, })`.
- Awaits `parseFetchBody( res, options.maxBodyBytes ?? DEFAULT_MAX_RESPONSE_BYTES, )`.
- Sets the actual shape to an object containing `status`, `contentType`, and `body`.
- Calls `diffShapes(options.realCapture.shape, actualShape, options.diffOptions)` (Compare two HTTP {@link ResponseShape} envelopes, two {@link ShapeNode} trees, or two raw JSON payloads. Strips volatile fields and reports status, content-type, missing/extra keys, nullability, and array item mismatches.).
- Returns an object containing `ok`, `verifiedAt`, `emulatorUrl`, and `expectedShape`.

*Source: [verify.ts:710–750](../../../../../packages/vibestack/src/emulate/verify.ts#L710-L750)*
