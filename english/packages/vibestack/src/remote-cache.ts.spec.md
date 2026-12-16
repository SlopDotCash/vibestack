# remote-cache.ts

*Source: [packages/vibestack/src/remote-cache.ts](../../../../packages/vibestack/src/remote-cache.ts) · TypeScript · rev `e9258f52630d`*

## Overview

```mermaid
flowchart LR
    resolvePrefix["resolvePrefix"]
    RequestError["RequestError"]
    keyOf["keyOf"]
    authorize["authorize"]
    equal["equal"]
    metadataOf["metadataOf"]
    upload["upload"]
    Artifact["Artifact"]
    createFixedLengthStream["createFixedLengthStream"]
    edgeCacheOf["edgeCacheOf"]
    edgeCacheKey["edgeCacheKey"]
    json["json"]
    readJson["readJson"]
    handle["handle"]
    keysOf["keysOf"]
    first["first"]
    fetch["fetch"]
    resolvePrefix --> RequestError
    keyOf --> RequestError
    authorize --> RequestError
    authorize --> equal
    metadataOf --> RequestError
    upload --> RequestError
    upload --> Artifact
    upload --> createFixedLengthStream
    upload --> edgeCacheOf
    upload --> edgeCacheKey
    upload --> json
    readJson --> RequestError
    handle --> authorize
    handle --> json
    handle --> resolvePrefix
    handle --> edgeCacheOf
    handle --> readJson
    handle --> RequestError
    handle --> keysOf
    handle --> first
    handle --> upload
    handle --> edgeCacheKey
    handle --> Artifact
    fetch --> handle
    fetch --> RequestError
    fetch --> json
```

## Data Shapes & Contracts

### `Artifact` *(Data Shape)* · [remote-cache.ts:3–7](../../../../packages/vibestack/src/remote-cache.ts#L3-L7)

Turbo's v8 artifact protocol: https://turborepo.dev/api/remote-cache-spec. R2 requires a known-length stream: https://developers.cloudflare.com/r2/api/workers/workers-api-reference/.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **size** | number | required |
| **httpEtag** | text | required |
| **customMetadata** | map from text to text | optional |

### `ArtifactWithBody` *(Data Shape)* · [remote-cache.ts:9–11](../../../../packages/vibestack/src/remote-cache.ts#L9-L11)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **body** | `ReadableStream<Uint8Array>` | required |

### `CacheBucket` *(Data Shape)* · [remote-cache.ts:15–22](../../../../packages/vibestack/src/remote-cache.ts#L15-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **get** | async `ArtifactWithBody` or none | required |
| **head** | async `Artifact` or none | required |
| **put** | async `Artifact` or none | required |

### `CacheEnvironment` *(Data Shape)* · [remote-cache.ts:24–32](../../../../packages/vibestack/src/remote-cache.ts#L24-L32)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **CACHE_BUCKET** | `CacheBucket` | required |
| **CACHE_READ_TOKEN** | text | required |
| **CACHE_WRITE_TOKEN** | text | required |
| **CACHE_BOX_TOKEN** | text | optional |
| **CACHE_PREFIX** | text | optional |

### `ExecutionContextLike` *(Data Shape)* · [remote-cache.ts:36–38](../../../../packages/vibestack/src/remote-cache.ts#L36-L38)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **waitUntil** | nothing | required |

### `EdgeCache` *(Data Shape)* · [remote-cache.ts:40–44](../../../../packages/vibestack/src/remote-cache.ts#L40-L44)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **match** | async optional `Response` | required |
| **put** | async completion | required |
| **delete** | async yes/no flag | required |

### `RequestError` *(Class)* · [remote-cache.ts:61–64](../../../../packages/vibestack/src/remote-cache.ts#L61-L64)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Role`** | type | "read", "write", or "box" | [remote-cache.ts:34](../../../../packages/vibestack/src/remote-cache.ts#L34) |

## Behavior

### `hasBody(artifact)`

*Takes `artifact` (`Artifact`); returns yes/no flag.*

Returns body" in artifact && artifact.body !== undefined.

*Source: [remote-cache.ts:13](../../../../packages/vibestack/src/remote-cache.ts#L13)*

### `json(value, status?)`

*Takes `value` and optional `status` (number); returns `Response`.*

Delegates to `Response.json(value, { status, headers: { "Cache-Control": "no-store" } })`.

*Source: [remote-cache.ts:66](../../../../packages/vibestack/src/remote-cache.ts#L66)*

### `resolvePrefix(configured?)`

*Takes optional `configured` (text); returns text.*

- Trims whitespace from `configured`.
- Returns the default prefix (`DEFAULT_PREFIX`) if the trimmed is missing.
- Calls `trimmed.replace(/^\/+/, "")`.
- Throws `RequestError` if the normalized is missing or `/[?#\s\\]/.test(normalized)` or `normalized.split("/").includes("..")`.
- Returns `normalized.endsWith("/") ? normalized : `${normalized}/``.

*Source: [remote-cache.ts:67–75](../../../../packages/vibestack/src/remote-cache.ts#L67-L75)*

### `keyOf(hash, prefix, namespace?)`

*Takes `hash` (text), `prefix` (text), and optional `namespace` (text); returns text.*

Throws `RequestError` (`400, "Invalid artifact hash"`) if `!HASH.test(hash)`, then returns `prefix + namespace + hash.toLowerCase()`.

*Source: [remote-cache.ts:76–79](../../../../packages/vibestack/src/remote-cache.ts#L76-L79)*

### `keysOf(hash, role, prefix)`

Where a role looks for an artifact, in order; a role writes only to the first.

*Takes `hash` (text), `role` (`Role`), and `prefix` (text); returns list of text.*

Returns whether the role is `"box" ? [keyOf(hash, prefix, "box/"), keyOf(hash, prefix)] : [keyOf(hash, prefix…`.

*Source: [remote-cache.ts:81](../../../../packages/vibestack/src/remote-cache.ts#L81)*

### `first(keys, look)`

*Takes `keys` (list of text) and `look` (function returning `Promise<T` or `null>`); asynchronously returns `T` or none.*

- Walks through each key in the keys:
  - Awaits `look(key)`.
  - Returns the found if the found exists.
- Returns nothing (`null`).

*Source: [remote-cache.ts:82–88](../../../../packages/vibestack/src/remote-cache.ts#L82-L88)*

### `equal(left, right)`

*Takes `left` (`ArrayBuffer`) and `right` (`ArrayBuffer`); returns yes/no flag.*

- Sets `a` to `new Uint8Array(left)`.
- Sets `b` to `new Uint8Array(right)`.
- Returns false if the a's length is not the b's length.
- Sets the difference to 0.
- For let i = 0; i < a.length; i++:
  - Updates `difference |= a[i]! ^ b[i]!`.
- Returns whether the difference is 0.

*Source: [remote-cache.ts:89–95](../../../../packages/vibestack/src/remote-cache.ts#L89-L95)*

### `digestToken(value, cacheable?)`

*Takes `value` (text) and optional `cacheable` (yes/no flag); asynchronously returns `ArrayBuffer`.*

```mermaid
flowchart TD
    s1(["digestToken"])
    s2{"the cacheable is missing?"}
    s1 --> s2
    s3["crypto.subtle.digest(SHA-256, TEXT_ENCODER.…"]
    s2 -- "Yes" --> s3
    s4["tokenDigestCache.get(value)"]
    s2 --> s4
    s5{"the promise is missing?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return promise"])
    s5 --> s7
```

- If the cacheable is missing, delegates to `crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(value))`.
- Looks up the value in the token digest cache.
- When the promise is missing:
  - When the token digest cache's size is at least 16:
    - Sets the oldest to `tokenDigestCache.keys().next().value`.
    - If the oldest is present, removes the oldest from the token digest cache.
  - Calls `crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(value))`.
  - Updates the promise to the created.
  - Saves the value in the token digest cache.
  - Reads `void created.catch(() => { if (tokenDigestCache.get(value) === created) tokenDigest…`.
- Returns the promise.

*Source: [remote-cache.ts:101–117](../../../../packages/vibestack/src/remote-cache.ts#L101-L117)*

### `authorize(request, env)`

*Takes `request` (`Request`) and `env` (`CacheEnvironment`); asynchronously returns `Role`.*

```mermaid
flowchart TD
    s1(["authorize"])
    s2{"!TOKEN.test(env.CACHE_READ_TOKEN ?? ) or !T…?"}
    s1 --> s2
    s3["Fail: RequestError"]
    s2 -- "Yes" --> s3
    s4["Set box"]
    s2 --> s4
    s5["Set token"]
    s4 --> s5
    s6{"the token is missing?"}
    s5 --> s6
    s7["Fail: RequestError (401, Unauthorized)"]
    s6 -- "Yes" --> s7
    s8["concurrent"]
    s6 --> s8
    s9["equal(provided, read)"]
    s8 --> s9
    s10["equal(provided, write)"]
    s9 --> s10
    s11{"the may write exists?"}
    s10 --> s11
    s12["Return write"]
    s11 -- "Yes" --> s12
    s13{"the may read exists?"}
    s11 --> s13
    s14["Return read"]
    s13 -- "Yes" --> s14
    s15{"the boxed exists and equal(provided, boxed)?"}
    s13 --> s15
    s16["Return box"]
    s15 -- "Yes" --> s16
    s17["Fail: RequestError (401, Unauthorized)"]
    s15 --> s17
```

- Throws `RequestError` if `!TOKEN.test(env.CACHE_READ_TOKEN ?? "")` or `!TOKEN.test(env.CACHE_WRITE_TOKEN ?? "")` or the environment's cache read token is the environment's cache write token.
- Sets the box to whether `TOKEN.test(env.CACHE_BOX_TOKEN ?? "")` and the environment's cache box token is not `env.CACHE_READ_TOK…`.
- Sets the token to `request.headers.get("Authorization")?.match(/^Bearer ([!-~]{32,512})$/)?.[1]`.
- Throws `RequestError` (`401, "Unauthorized"`) if the token is missing.
- Runs `digestToken(token)` and `digestToken(env.CACHE_READ_TOKEN, true)` and `digestToken(env.CACHE_WRITE_TOKEN, true)` and `box === undefined ? null : digestToken(box, true)` concurrently.
- Calls `equal(provided, read)`.
- Calls `equal(provided, write)`.
- Returns "write" if the may write exists.
- Returns "read" if the may read exists.
- Returns "box" if the boxed exists and `equal(provided, boxed)`.
- Throws `RequestError` (`401, "Unauthorized"`).

*Source: [remote-cache.ts:119–136](../../../../packages/vibestack/src/remote-cache.ts#L119-L136)*

### `metadataOf(headers)`

*Takes `headers` (`Headers`); returns map from text to text.*

```mermaid
flowchart TD
    s1(["metadataOf"])
    s2["Set metadata"]
    s1 --> s2
    s3["For each name in METADATA"]
    s2 --> s3
    s4(["Return metadata"])
    s3 --> s4
```

- Sets the metadata to an empty object.
- Walks through each name in the metadata (`METADATA`):
  - Looks up the name in the headers.
  - When the value is set:
    - Sets the valid to whether the name is `"x-artifact-duration" ? /^\d{1,16}$/.test(value)` and `Number.isSafeInteger(N…`.
    - Throws `RequestError` (`400, `Invalid ${name}``) if the valid is missing.
    - Updates `metadata[name] = value`.
- Returns the metadata.

*Source: [remote-cache.ts:138–152](../../../../packages/vibestack/src/remote-cache.ts#L138-L152)*

### `edgeCacheOf()`

*Returns optional `EdgeCache`.*

Returns whether `typeof caches` is not `"undefined" ? caches?.default : undefined`.

*Source: [remote-cache.ts:155](../../../../packages/vibestack/src/remote-cache.ts#L155)*

### `edgeCacheKey(key)`

*Takes `key` (text); returns text.*

Returns ``${EDGE_CACHE_ORIGIN}${key}``.

*Source: [remote-cache.ts:156](../../../../packages/vibestack/src/remote-cache.ts#L156)*

### `etagMatches(ifNoneMatch, etag)`

*Takes `ifNoneMatch` (text or none) and `etag` (text or none); returns yes/no flag.*

- Returns false if the if none match is missing or the etag is missing.
- Trims whitespace from `ifNoneMatch`.
- Returns true if the trimmed is "*".
- Trims whitespace from `etag.replace(/^W\//, "")`.
- Checks whether any item in `trimmed.split(",")` satisfies `candidate.trim().replace(/^W\//, "")` is `nor…`.

*Source: [remote-cache.ts:158–164](../../../../packages/vibestack/src/remote-cache.ts#L158-L164)*

### `clientHeadersFrom(source)`

*Takes `source` (`Headers`); returns `Headers`.*

Sets the headers to `new Headers(source)`, saves "Cache-Control" in the headers, and returns the headers.

*Source: [remote-cache.ts:166–170](../../../../packages/vibestack/src/remote-cache.ts#L166-L170)*

### `artifactHeaders(artifact, cacheControl?)`

*Takes `artifact` (`Artifact`) and optional `cacheControl` (text); returns `Headers`.*

- Sets the headers to `new Headers({ "Content-Type": "application/octet-stream", "Content-Length": String(…`.
- Walks through each name in the metadata (`METADATA`):
  - Sets the value to `artifact.customMetadata?.[name]`.
  - If the value is present, saves the name in the headers.
- Returns the headers.

*Source: [remote-cache.ts:172–180](../../../../packages/vibestack/src/remote-cache.ts#L172-L180)*

### `createFixedLengthStream(expected)`

*Takes `expected` (number); returns `{ readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; }`.*

Returns `new FixedLengthStream(expected)` if `FixedLengthStream` is a function, sets the seen to 0, and returns `new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, controller) { seen += chun…`.

*Source: [remote-cache.ts:182–195](../../../../packages/vibestack/src/remote-cache.ts#L182-L195)*

### `upload(request, env, key)`

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and `key` (text); asynchronously returns `Response`.*

```mermaid
flowchart TD
    s1(["upload"])
    s2["request.headers.get(Content-Length)"]
    s1 --> s2
    s3{"the header is not set?"}
    s2 --> s3
    s4["Fail: RequestError (411, Content-Length is …"]
    s3 -- "Yes" --> s4
    s5{"!/^\d{1,16}$/.test(header) or !Number.isSaf…?"}
    s3 --> s5
    s6["Fail: RequestError (400, Invalid Content-Le…"]
    s5 -- "Yes" --> s6
    s7["Number(header)"]
    s5 --> s7
    s8{"the length exceeds the maximum artifact byt…?"}
    s7 --> s8
    s9["Fail: RequestError (413, Artifact is too la…"]
    s8 -- "Yes" --> s9
    s10["Set options"]
    s8 --> s10
    s11{"the request's body is missing?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13["edgeCacheOf()"]
    s11 --> s13
    s14{"the edge exists?"}
    s13 --> s14
    s15["Handle branch"]
    s14 -- "Yes" --> s15
    s16["json({ urls: [request.url] })"]
    s14 --> s16
```

- Calls `request.headers.get("Content-Length")`.
- Throws `RequestError` (`411, "Content-Length is required"`) if the header is not set.
- Throws `RequestError` (`400, "Invalid Content-Length"`) if `!/^\d{1,16}$/.test(header)` or `!Number.isSafeInteger(Number(header))`.
- Parses the header as a number.
- Throws `RequestError` (`413, "Artifact is too large"`) if the length exceeds the maximum artifact bytes (`MAX_ARTIFACT_BYTES`).
- Sets the options to an object containing `httpMetadata`, `contentType`, and `customMetadata`.
- When the request's body is missing:
  - Throws `RequestError` (`400, "Artifact body is missing"`) if the length is not 0.
  - Awaits `env.CACHE_BUCKET.put(key, new Uint8Array(), options)`.
- Otherwise:
  - Calls `createFixedLengthStream(length)`.
  - Sets the abort to `new AbortController()`.
  - Calls `env.CACHE_BUCKET.put(key, stream.readable, options)`.
  - Calls `request.body.pipeTo(stream.writable, { signal: abort.signal })`.
  - Tries the following:
    - Runs `stored` and `copied` concurrently.
    If `error (error)` occurs:
      - Calls `abort.abort()`.
      - Runs `stored` and `copied` concurrently and collects every outcome.
      - Throws `RequestError` if `error instanceof TypeError`.
      - Throws `RequestError`.
- Calls `edgeCacheOf()`.
- When the edge exists:
  - Tries to removes `edgeCacheKey(key)` from the edge; if that fails, handles it with ``.
- Delegates to `json({ urls: [request.url] })`.

*Source: [remote-cache.ts:197–227](../../../../packages/vibestack/src/remote-cache.ts#L197-L227)*

### `readJson(request)`

*Takes `request` (`Request`); asynchronously returns any value.*

```mermaid
flowchart TD
    s1(["readJson"])
    s2{"the request's body is missing?"}
    s1 --> s2
    s3["Fail: RequestError (400, JSON body is requi…"]
    s2 -- "Yes" --> s3
    s4["request.body.getReader()"]
    s2 --> s4
    s5["Set chunks"]
    s4 --> s5
    s6["Set size"]
    s5 --> s6
    s7["Guaranteed cleanup block"]
    s6 --> s7
    s8["Set bytes"]
    s7 --> s8
    s9["Set offset"]
    s8 --> s9
    s10["For each chunk in chunks"]
    s9 --> s10
    s11["Protected scope + error handlers"]
    s10 --> s11
```

- Throws `RequestError` (`400, "JSON body is required"`) if the request's body is missing.
- Calls `request.body.getReader()`.
- Sets the chunks to an empty list.
- Sets the size to 0.
- Runs with guaranteed cleanup:
  - For ; ; :
    - Awaits `reader.read()`.
    - If the done exists, exits the loop.
    - Updates `size += value.byteLength`.
    - When the size exceeds the maximum JSON bytes (`MAX_JSON_BYTES`):
      - Awaits `reader.cancel()`.
      - Throws `RequestError` (`413, "JSON body is too large"`).
    - Appends the value to the chunks.
  Always afterwards: calls `reader.releaseLock()`.
- Sets the bytes to `new Uint8Array(size)`.
- Sets the offset to 0.
- Walks through each chunk in the chunks:
  - Saves the chunk in the bytes.
  - Updates `offset += chunk.byteLength`.
- Tries to parses `TEXT_DECODER.decode(bytes)` as JSON; if that fails, throws `RequestError` (`400, "Invalid JSON"`).

*Source: [remote-cache.ts:229–252](../../../../packages/vibestack/src/remote-cache.ts#L229-L252)*

### `handle(request, env, ctx?)`

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and optional `ctx` (`ExecutionContextLike`); asynchronously returns `Response`.*

- Awaits `authorize(request, env)`.
- Sets the URL to `new URL(request.url)`.
- Calls `url.pathname.replace(/^\/v8(?=\/)/, "")`.
- If the path is "/artifacts/status" and the request's method is "GET", delegates to `json({ status: "enabled" })`.
- When the path is "/artifacts/events" and the request's method is "POST":
  - Awaits `request.body?.cancel()`.
  - Returns `new Response(null, { status: 200, headers: { "Cache-Control": "no-store" } })`.
- Calls `resolvePrefix(env.CACHE_PREFIX)`.
- Calls `edgeCacheOf()`.
- When the path is "/artifacts" and the request's method is "POST":
  - Awaits `readJson(request)`.
  - Sets the hashes to the body's hashes when the body exists and the body is an object and `"hashes" in body`, otherwise nothing (`undefined`).
  - Throws `RequestError` if the hashes is not an array or the hashes' length exceeds 100 or `hashes.some((hash) => typeof hash !== "string" || !HASH.test(hash))`.
  - Sets the unique by hash to `new Map<string, string[]>()`.
  - Walks through each hash in `hashes as string[]`:
    - Calls `hash.toLowerCase()`.
    - Looks up the normalized in the unique by hash.
    - When the list exists:
      - Appends the hash to the list.
    - Otherwise:
      - Saves the normalized in the unique by hash.
  - Sets the entries to `[...uniqueByHash.entries()]`.
  - Sets the result to an empty object.
  - Sets the next to 0.
  - Helper **`worker()`:**
    - While the next is below the entries' length:
      - Sets `[normalized, matchingHashes]` to `entries[next++]`.
      - Awaits `first(keysOf(normalized, role, prefix), async (key) => { if (edge) { try { const cached…`.
      - Walks through each hash in the matching hashes:
        - Updates `result[hash] = info`.
  - Runs `Array.from({ length: Math.min(10, entries.length) }, worker)` concurrently.
  - Delegates to `json(result)`.
- Sets the artifact to `path.match(/^\/artifacts\/([^/]+)$/)?.[1]`.
- Throws `RequestError` (`404, "Not found"`) if the artifact is missing.
- Calls `keysOf(artifact, role, prefix)` (Where a role looks for an artifact, in order; a role writes only to the first.).
- When the request's method is "PUT":
  - Throws `RequestError` (`403, "Forbidden"`) if the role is "read".
  - Delegates to `upload(request, env, keys[0]!)`.
- Throws `RequestError` (`405, "Method not allowed"`) if the request's method is neither "GET" nor "HEAD".
- Calls `request.headers.get("If-None-Match")`.
- Walks through each key in the keys:
  - When the edge exists:
    - Tries the following:
      - Awaits `edge.match(edgeCacheKey(key))`.
      - When the cached exists:
        - When `etagMatches(ifNoneMatch, cached.headers.get("ETag"))`:
          - Awaits `cached.body?.cancel()`.
          - Returns `new Response(null, { status: 304, headers: clientHeadersFrom(cached.headers) })`.
        - When the request's method is "HEAD":
          - Awaits `cached.body?.cancel()`.
          - Returns `new Response(null, { status: 200, headers: clientHeadersFrom(cached.headers) })`.
        - Returns `new Response(cached.body, { status: 200, headers: clientHeadersFrom(cached.headers) })`.
      On failure: handles it with ``.
  - Sets the found to `await env.CACHE_BUCKET.head(key)` when the request's method is "HEAD", otherwise `await env.CACHE_BUCK…`.
  - When the found exists:
    - When `etagMatches(ifNoneMatch, found.httpEtag)`:
      - If the found has body, awaits `found.body.cancel()`.
      - Returns `new Response(null, { status: 304, headers: artifactHeaders(found) })`.
    - Returns `new Response(null, { headers: artifactHeaders(found) })` if the request's method is "HEAD" or the found does not have body.
    - When the edge exists and the found's size is at most the maximum edge cache bytes (`MAX_EDGE_CACHE_BYTES`):
      - Calls `found.body.tee()`.
      - Calls `edge .put(edgeCacheKey(key), new Response(cacheStream, { status: 200, headers: artifact…`.
      - If the ctx exists, calls `ctx.waitUntil(cachePut)`.
      - Returns `new Response(clientStream, { headers: artifactHeaders(found) })`.
    - Returns `new Response(found.body, { headers: artifactHeaders(found) })`.
- Throws `RequestError` (`404, "Artifact not found"`).

*Source: [remote-cache.ts:254–353](../../../../packages/vibestack/src/remote-cache.ts#L254-L353)*

### `fetch(request, env, ctx?)`

One repository's authenticated artifact service; R2 and credentials are Cloudflare bindings.

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and optional `ctx` (`ExecutionContextLike`); asynchronously returns `Response`.*

- Sets the response to nothing (`undefined`).
- Tries to updates the response to `await handle(request, env, ctx)`; if that fails, updates the response to `error instanceof RequestError ? json({ error: error.message…`.
- When the request's method is "HEAD":
  - Awaits `response.body?.cancel()`.
  - Returns `new Response(null, { status: response.status, statusText: response.statusText, headers: r…`.
- Returns the response.

*Source: [remote-cache.ts:356–365](../../../../packages/vibestack/src/remote-cache.ts#L356-L365)*
