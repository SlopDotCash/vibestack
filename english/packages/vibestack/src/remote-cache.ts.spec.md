# remote-cache.ts

*Source: [packages/vibestack/src/remote-cache.ts](../../../../packages/vibestack/src/remote-cache.ts) · TypeScript · rev `e9258f52630d`*

## Types & Contracts

- **`Artifact`** *(interface)* — Turbo's v8 artifact protocol: https://turborepo.dev/api/remote-cache-spec. R2 requires a known-length stream: https://developers.cloudflare.com/r2/api/workers/workers-api-reference/. (`size: number`, `httpEtag: string`, `customMetadata?: Record<string, string>`) · [remote-cache.ts:3–7](../../../../packages/vibestack/src/remote-cache.ts#L3-L7)
- **`ArtifactWithBody`** *(interface)* — `body: ReadableStream<Uint8Array>` · [remote-cache.ts:9–11](../../../../packages/vibestack/src/remote-cache.ts#L9-L11)
- **`CacheBucket`** *(interface)* — `get: Promise<ArtifactWithBody | null>`, `head: Promise<Artifact | null>`, `put: Promise<Artifact | null>` · [remote-cache.ts:15–22](../../../../packages/vibestack/src/remote-cache.ts#L15-L22)
- **`CacheEnvironment`** *(interface)* — `CACHE_BUCKET: CacheBucket`, `CACHE_READ_TOKEN: string`, `CACHE_WRITE_TOKEN: string`, `CACHE_BOX_TOKEN?: string`, `CACHE_PREFIX?: string` · [remote-cache.ts:24–32](../../../../packages/vibestack/src/remote-cache.ts#L24-L32)
- **`Role`** *(type)* — "read" | "write" | "box" · [remote-cache.ts:34](../../../../packages/vibestack/src/remote-cache.ts#L34)
- **`ExecutionContextLike`** *(interface)* — `waitUntil: void` · [remote-cache.ts:36–38](../../../../packages/vibestack/src/remote-cache.ts#L36-L38)
- **`EdgeCache`** *(interface)* — `match: Promise<Response | undefined>`, `put: Promise<void>`, `delete: Promise<boolean>` · [remote-cache.ts:40–44](../../../../packages/vibestack/src/remote-cache.ts#L40-L44)
- **`RequestError`** *(class)* — extends Error · [remote-cache.ts:61–64](../../../../packages/vibestack/src/remote-cache.ts#L61-L64)

## Behavior

### `hasBody(artifact)`

*Takes `artifact` (`Artifact`); returns `boolean`.*

Returns body" in artifact && artifact.body !== undefined.

*Source: [remote-cache.ts:13](../../../../packages/vibestack/src/remote-cache.ts#L13)*

### `json(value, status?)`

*Takes `value` and optional `status` (`number`); returns `Response`.*

Delegates to `Response.json(value, { status, headers: { "Cache-Control": "no-store" } })`.

*Source: [remote-cache.ts:66](../../../../packages/vibestack/src/remote-cache.ts#L66)*

### `resolvePrefix(configured?)`

*Takes optional `configured` (`string`); returns `string`.*

- Calls `configured?.trim()`.
- Returns the default prefix (`DEFAULT_PREFIX`) if the trimmed is missing.
- Calls `trimmed.replace(/^\/+/, "")`.
- Throws `RequestError` if the normalized is missing or `/[?#\s\\]/.test(normalized)` or `normalized.split("/").includes("..")`.
- Returns `normalized.endsWith("/") ? normalized : `${normalized}/``.

*Source: [remote-cache.ts:67–75](../../../../packages/vibestack/src/remote-cache.ts#L67-L75)*

### `keyOf(hash, prefix, namespace?)`

*Takes `hash` (`string`), `prefix` (`string`), and optional `namespace` (`string`); returns `string`.*

Throws `RequestError` (`400, "Invalid artifact hash"`) if `!HASH.test(hash)`, then returns `prefix + namespace + hash.toLowerCase()`.

*Source: [remote-cache.ts:76–79](../../../../packages/vibestack/src/remote-cache.ts#L76-L79)*

### `keysOf(hash, role, prefix)`

Where a role looks for an artifact, in order; a role writes only to the first.

*Takes `hash` (`string`), `role` (`Role`), and `prefix` (`string`); returns `string[]`.*

Returns whether the role is `"box" ? [keyOf(hash, prefix, "box/"), keyOf(hash, prefix)] : [keyOf(hash, prefix…`.

*Source: [remote-cache.ts:81](../../../../packages/vibestack/src/remote-cache.ts#L81)*

### `first(keys, look)`

*Takes `keys` (`readonly string[]`) and `look` (`(key: string) => Promise<T | null>`); asynchronously returns `Promise<T | null>`.*

- Walks through each key in the keys:
  - Awaits `look(key)`.
  - Returns the found if the found exists.
- Returns nothing (`null`).

*Source: [remote-cache.ts:82–88](../../../../packages/vibestack/src/remote-cache.ts#L82-L88)*

### `equal(left, right)`

*Takes `left` (`ArrayBuffer`) and `right` (`ArrayBuffer`); returns `boolean`.*

- Sets the a to `new Uint8Array(left)`.
- Sets the b to `new Uint8Array(right)`.
- Returns false if the a's length is not the b's length.
- Sets the difference to 0.
- For let i = 0; i < a.length; i++:
  - Updates `difference |= a[i]! ^ b[i]!`.
- Returns whether the difference is 0.

*Source: [remote-cache.ts:89–95](../../../../packages/vibestack/src/remote-cache.ts#L89-L95)*

### `digestToken(value, cacheable?)`

*Takes `value` (`string`) and optional `cacheable` (`boolean`); returns `Promise<ArrayBuffer>`.*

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

*Takes `request` (`Request`) and `env` (`CacheEnvironment`); asynchronously returns `Promise<Role>`.*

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

*Takes `headers` (`Headers`); returns `Record<string, string>`.*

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

*Returns `EdgeCache | undefined`.*

Returns whether `typeof caches` is not `"undefined" ? caches?.default : undefined`.

*Source: [remote-cache.ts:155](../../../../packages/vibestack/src/remote-cache.ts#L155)*

### `edgeCacheKey(key)`

*Takes `key` (`string`); returns `string`.*

Returns ``${EDGE_CACHE_ORIGIN}${key}``.

*Source: [remote-cache.ts:156](../../../../packages/vibestack/src/remote-cache.ts#L156)*

### `etagMatches(ifNoneMatch, etag)`

*Takes `ifNoneMatch` (`string | null`) and `etag` (`string | null`); returns `boolean`.*

- Returns false if the if none match is missing or the etag is missing.
- Calls `ifNoneMatch.trim()`.
- Returns true if the trimmed is "*".
- Calls `etag.replace(/^W\//, "").trim()`.
- Delegates to `trimmed.split(",").some((candidate) => candidate.trim().replace(/^W\//, "") === normali…`.

*Source: [remote-cache.ts:158–164](../../../../packages/vibestack/src/remote-cache.ts#L158-L164)*

### `clientHeadersFrom(source)`

*Takes `source` (`Headers`); returns `Headers`.*

Sets the headers to `new Headers(source)`, saves "Cache-Control" in the headers, and returns the headers.

*Source: [remote-cache.ts:166–170](../../../../packages/vibestack/src/remote-cache.ts#L166-L170)*

### `artifactHeaders(artifact, cacheControl?)`

*Takes `artifact` (`Artifact`) and optional `cacheControl` (`string`); returns `Headers`.*

- Sets the headers to `new Headers({ "Content-Type": "application/octet-stream", "Content-Length": String(…`.
- Walks through each name in the metadata (`METADATA`):
  - Sets the value to `artifact.customMetadata?.[name]`.
  - If the value is present, saves the name in the headers.
- Returns the headers.

*Source: [remote-cache.ts:172–180](../../../../packages/vibestack/src/remote-cache.ts#L172-L180)*

### `createFixedLengthStream(expected)`

*Takes `expected` (`number`); returns `{ readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; }`.*

Returns `new FixedLengthStream(expected)` if `FixedLengthStream` is a function, sets the seen to 0, and returns whether `new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, controller) { seen += chun…`.

*Source: [remote-cache.ts:182–195](../../../../packages/vibestack/src/remote-cache.ts#L182-L195)*

### `upload(request, env, key)`

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and `key` (`string`); asynchronously returns `Promise<Response>`.*

- Calls `request.headers.get("Content-Length")`.
- Throws `RequestError` (`411, "Content-Length is required"`) if the header is not set.
- Throws `RequestError` (`400, "Invalid Content-Length"`) if `!/^\d{1,16}$/.test(header)` or `!Number.isSafeInteger(Number(header))`.
- Parses the header as a number.
- Throws `RequestError` (`413, "Artifact is too large"`) if the length exceeds the maximum artifact bytes (`MAX_ARTIFACT_BYTES`).
- Sets the options to `{ httpMetadata: { contentType: "application/octet-stream" }, customMetadata: metada…`.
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

*Takes `request` (`Request`); asynchronously returns `Promise<unknown>`.*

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
- Tries to delegates to `JSON.parse(TEXT_DECODER.decode(bytes))`; if that fails, throws `RequestError` (`400, "Invalid JSON"`).

*Source: [remote-cache.ts:229–252](../../../../packages/vibestack/src/remote-cache.ts#L229-L252)*

### `handle(request, env, ctx?)`

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and optional `ctx` (`ExecutionContextLike`); asynchronously returns `Promise<Response>`.*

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
  - Throws `RequestError` if `!Array.isArray(hashes)` or the hashes' length exceeds 100 or `hashes.some((hash) => typeof hash !== "string" || !HASH.test(hash))`.
  - Sets the unique by hash to whether `new Map<string, string[]>()`.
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
  - Sets the worker to `async () => { while (next < entries.length) { const [normalized, matchingHashes] = …`.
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
      - If `hasBody(found)`, awaits `found.body.cancel()`.
      - Returns `new Response(null, { status: 304, headers: artifactHeaders(found) })`.
    - Returns `new Response(null, { headers: artifactHeaders(found) })` if the request's method is "HEAD" or `!hasBody(found)`.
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

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and optional `ctx` (`ExecutionContextLike`); asynchronously returns `Promise<Response>`.*

- Sets the response to nothing (`undefined`).
- Tries to updates the response to `await handle(request, env, ctx)`; if that fails, updates the response to `error instanceof RequestError ? json({ error: error.message…`.
- When the request's method is "HEAD":
  - Awaits `response.body?.cancel()`.
  - Returns `new Response(null, { status: response.status, statusText: response.statusText, headers: r…`.
- Returns the response.

*Source: [remote-cache.ts:356–365](../../../../packages/vibestack/src/remote-cache.ts#L356-L365)*
