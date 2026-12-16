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

Returns `"body" in artifact && artifact.body !== undefined`.

*Source: [remote-cache.ts:13](../../../../packages/vibestack/src/remote-cache.ts#L13)*

### `json(value, status?)`

*Takes `value` and optional `status` (`number`); returns `Response`.*

Returns the result of `Response.json(value, { status, headers: { "Cache-Control": "no-store" } })`.

*Source: [remote-cache.ts:66](../../../../packages/vibestack/src/remote-cache.ts#L66)*

### `resolvePrefix(configured?)`

*Takes optional `configured` (`string`); returns `string`.*

- Calls `configured?.trim()` (as `trimmed`).
- Returns `DEFAULT_PREFIX` if `trimmed` is missing or false.
- Calls `trimmed.replace(/^\/+/, "")` (as `normalized`).
- Throws `RequestError` (`503, "Invalid CACHE_PREFIX configuration"`) if `normalized` is missing or false or `/[?#\s\\]/.test(normalized)` or `normalized.split("/").includes("..")`.
- Returns `normalized.endsWith("/") ? normalized : `${normalized}/``.

*Source: [remote-cache.ts:67–75](../../../../packages/vibestack/src/remote-cache.ts#L67-L75)*

### `keyOf(hash, prefix, namespace?)`

*Takes `hash` (`string`), `prefix` (`string`), and optional `namespace` (`string`); returns `string`.*

Throws `RequestError` (`400, "Invalid artifact hash"`) if `!HASH.test(hash)`, then returns `prefix + namespace + hash.toLowerCase()`.

*Source: [remote-cache.ts:76–79](../../../../packages/vibestack/src/remote-cache.ts#L76-L79)*

### `keysOf(hash, role, prefix)`

Where a role looks for an artifact, in order; a role writes only to the first.

*Takes `hash` (`string`), `role` (`Role`), and `prefix` (`string`); returns `string[]`.*

Returns `role === "box" ? [keyOf(hash, prefix, "box/"), keyOf(hash, prefix)] : [keyOf(hash, prefix…`.

*Source: [remote-cache.ts:81](../../../../packages/vibestack/src/remote-cache.ts#L81)*

### `first(keys, look)`

*Takes `keys` (`readonly string[]`) and `look` (`(key: string) => Promise<T | null>`); asynchronously returns `Promise<T | null>`.*

- **For each `key` in `keys`:**
  - Awaits `look(key)` (as `found`).
  - Returns `found` if `found`.
- Returns `null`.

*Source: [remote-cache.ts:82–88](../../../../packages/vibestack/src/remote-cache.ts#L82-L88)*

### `equal(left, right)`

*Takes `left` (`ArrayBuffer`) and `right` (`ArrayBuffer`); returns `boolean`.*

- Sets `a` to `new Uint8Array(left)`.
- Sets `b` to `new Uint8Array(right)`.
- Returns `false` if `a.length` is not `b.length`.
- Sets `difference` to `0`.
- **For let i = 0; i < a.length; i++:**
  - Updates `difference |= a[i]! ^ b[i]!`.
- Returns `difference === 0`.

*Source: [remote-cache.ts:89–95](../../../../packages/vibestack/src/remote-cache.ts#L89-L95)*

### `digestToken(value, cacheable?)`

*Takes `value` (`string`) and optional `cacheable` (`boolean`); returns `Promise<ArrayBuffer>`.*

- If `cacheable` is missing or false, returns the result of `crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(value))`.
- Calls `tokenDigestCache.get(value)` (as `promise`).
- **If** `promise` is missing or false:
  - **If** `tokenDigestCache.size` is at least `16`:
    - Sets `oldest` to `tokenDigestCache.keys().next().value`.
    - If `oldest` is present, removes `oldest` from `tokenDigestCache`.
  - Calls `crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(value))` (as `created`).
  - Updates `promise = created`.
  - Saves `value` in `tokenDigestCache`.
  - Reads `void created.catch(() => { if (tokenDigestCache.get(value) === created) tokenDigest…`.
- Returns `promise`.

*Source: [remote-cache.ts:101–117](../../../../packages/vibestack/src/remote-cache.ts#L101-L117)*

### `authorize(request, env)`

*Takes `request` (`Request`) and `env` (`CacheEnvironment`); asynchronously returns `Promise<Role>`.*

- Throws `RequestError` if `!TOKEN.test(env.CACHE_READ_TOKEN ?? "")` or `!TOKEN.test(env.CACHE_WRITE_TOKEN ?? "")` or `env.CACHE_READ_TOKEN` is `env.CACHE_WRITE_TOKEN`.
- Sets `box` to `TOKEN.test(env.CACHE_BOX_TOKEN ?? "") && env.CACHE_BOX_TOKEN !== env.CACHE_READ_TOK…`.
- Sets `token` to `request.headers.get("Authorization")?.match(/^Bearer ([!-~]{32,512})$/)?.[1]`.
- Throws `RequestError` (`401, "Unauthorized"`) if `token` is missing or false.
- Runs `digestToken(token)` and `digestToken(env.CACHE_READ_TOKEN, true)` and `digestToken(env.CACHE_WRITE_TOKEN, true)` and `box === undefined ? null : digestToken(box, true)` concurrently (as `[provided, read, write, boxed]`).
- Calls `equal(provided, read)` (as `mayRead`).
- Calls `equal(provided, write)` (as `mayWrite`).
- Returns `"write"` if `mayWrite`.
- Returns `"read"` if `mayRead`.
- Returns `"box"` if `boxed` and `equal(provided, boxed)`.
- Throws `RequestError` (`401, "Unauthorized"`).

*Source: [remote-cache.ts:119–136](../../../../packages/vibestack/src/remote-cache.ts#L119-L136)*

### `metadataOf(headers)`

*Takes `headers` (`Headers`); returns `Record<string, string>`.*

- Sets `metadata` to `{}`.
- **For each `name` in `METADATA`:**
  - Calls `headers.get(name)` (as `value`).
  - If `value` is null, skips to the next iteration.
  - Sets `valid` to `name === "x-artifact-duration" ? /^\d{1,16}$/.test(value) && Number.isSafeInteger(N…`.
  - Throws `RequestError` (`400, `Invalid ${name}``) if `valid` is missing or false.
  - Updates `metadata[name] = value`.
- Returns `metadata`.

*Source: [remote-cache.ts:138–152](../../../../packages/vibestack/src/remote-cache.ts#L138-L152)*

### `edgeCacheOf()`

*Returns `EdgeCache | undefined`.*

Returns `typeof caches !== "undefined" ? caches?.default : undefined`.

*Source: [remote-cache.ts:155](../../../../packages/vibestack/src/remote-cache.ts#L155)*

### `edgeCacheKey(key)`

*Takes `key` (`string`); returns `string`.*

Returns ``${EDGE_CACHE_ORIGIN}${key}``.

*Source: [remote-cache.ts:156](../../../../packages/vibestack/src/remote-cache.ts#L156)*

### `etagMatches(ifNoneMatch, etag)`

*Takes `ifNoneMatch` (`string | null`) and `etag` (`string | null`); returns `boolean`.*

- Returns `false` if `ifNoneMatch` is missing or false or `etag` is missing or false.
- Calls `ifNoneMatch.trim()` (as `trimmed`).
- Returns `true` if `trimmed` is "*".
- Calls `etag.replace(/^W\//, "").trim()` (as `normalizedTarget`).
- Returns the result of `trimmed.split(",").some((candidate) => candidate.trim().replace(/^W\//, "") === normali…`.

*Source: [remote-cache.ts:158–164](../../../../packages/vibestack/src/remote-cache.ts#L158-L164)*

### `clientHeadersFrom(source)`

*Takes `source` (`Headers`); returns `Headers`.*

Sets `headers` to `new Headers(source)`, saves `"Cache-Control"` in `headers`, and returns `headers`.

*Source: [remote-cache.ts:166–170](../../../../packages/vibestack/src/remote-cache.ts#L166-L170)*

### `artifactHeaders(artifact, cacheControl?)`

*Takes `artifact` (`Artifact`) and optional `cacheControl` (`string`); returns `Headers`.*

- Sets `headers` to `new Headers({ "Content-Type": "application/octet-stream", "Content-Length": String(…`.
- **For each `name` in `METADATA`:**
  - Sets `value` to `artifact.customMetadata?.[name]`.
  - If `value` is present, saves `name` in `headers`.
- Returns `headers`.

*Source: [remote-cache.ts:172–180](../../../../packages/vibestack/src/remote-cache.ts#L172-L180)*

### `createFixedLengthStream(expected)`

*Takes `expected` (`number`); returns `{ readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; }`.*

Returns `new FixedLengthStream(expected)` if `FixedLengthStream` is a function, sets `seen` to `0`, and returns `new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, controller) { seen += chun…`.

*Source: [remote-cache.ts:182–195](../../../../packages/vibestack/src/remote-cache.ts#L182-L195)*

### `upload(request, env, key)`

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and `key` (`string`); asynchronously returns `Promise<Response>`.*

- Calls `request.headers.get("Content-Length")` (as `header`).
- Throws `RequestError` (`411, "Content-Length is required"`) if `header` is null.
- Throws `RequestError` (`400, "Invalid Content-Length"`) if `!/^\d{1,16}$/.test(header)` or `!Number.isSafeInteger(Number(header))`.
- Calls `Number(header)` (as `length`).
- Throws `RequestError` (`413, "Artifact is too large"`) if `length` exceeds `MAX_ARTIFACT_BYTES`.
- Sets `options` to `{ httpMetadata: { contentType: "application/octet-stream" }, customMetadata: metada…`.
- **If** `request.body` is missing or false:
  - Throws `RequestError` (`400, "Artifact body is missing"`) if `length` is not `0`.
  - Awaits `env.CACHE_BUCKET.put(key, new Uint8Array(), options)`.
- **Otherwise:**
  - Calls `createFixedLengthStream(length)` (as `stream`).
  - Sets `abort` to `new AbortController()`.
  - Calls `env.CACHE_BUCKET.put(key, stream.readable, options)` (as `stored`).
  - Calls `request.body.pipeTo(stream.writable, { signal: abort.signal })` (as `copied`).
  - **Tries the following:**
    - Runs `stored` and `copied` concurrently.
    **If `error (error)` occurs:**
      - Calls `abort.abort()`.
      - Runs `stored` and `copied` concurrently and collects every outcome.
      - Throws `RequestError` if `error instanceof TypeError`.
      - Throws `RequestError` (`503, "Artifact upload did not complete"`).
- Calls `edgeCacheOf()` (as `edge`).
- **If** `edge`:
  - Tries to removes `edgeCacheKey(key)` from `edge`; if that fails, handles it with ``.
- Returns the result of `json({ urls: [request.url] })`.

*Source: [remote-cache.ts:197–227](../../../../packages/vibestack/src/remote-cache.ts#L197-L227)*

### `readJson(request)`

*Takes `request` (`Request`); asynchronously returns `Promise<unknown>`.*

- Throws `RequestError` (`400, "JSON body is required"`) if `request.body` is missing or false.
- Calls `request.body.getReader()` (as `reader`).
- Sets `chunks` to `[]`.
- Sets `size` to `0`.
- **Runs with guaranteed cleanup:**
  - **For ; ; :**
    - Awaits `reader.read()` (as `{ done, value }`).
    - If `done`, exits the loop.
    - Updates `size += value.byteLength`.
    - **If** `size` exceeds `MAX_JSON_BYTES`:
      - Awaits `reader.cancel()`.
      - Throws `RequestError` (`413, "JSON body is too large"`).
    - Appends `value` to `chunks`.
  **Always afterwards:** calls `reader.releaseLock()`.
- Sets `bytes` to `new Uint8Array(size)`.
- Sets `offset` to `0`.
- **For each `chunk` in `chunks`:**
  - Saves `chunk` in `bytes`.
  - Updates `offset += chunk.byteLength`.
- Tries to returns the result of `JSON.parse(TEXT_DECODER.decode(bytes))`; if that fails, throws `RequestError` (`400, "Invalid JSON"`).

*Source: [remote-cache.ts:229–252](../../../../packages/vibestack/src/remote-cache.ts#L229-L252)*

### `handle(request, env, ctx?)`

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and optional `ctx` (`ExecutionContextLike`); asynchronously returns `Promise<Response>`.*

- Awaits `authorize(request, env)` (as `role`).
- Sets `url` to `new URL(request.url)`.
- Calls `url.pathname.replace(/^\/v8(?=\/)/, "")` (as `path`).
- If `path` is "/artifacts/status" and `request.method` is "GET", returns the result of `json({ status: "enabled" })`.
- **If** `path` is "/artifacts/events" and `request.method` is "POST":
  - Awaits `request.body?.cancel()`.
  - Returns `new Response(null, { status: 200, headers: { "Cache-Control": "no-store" } })`.
- Calls `resolvePrefix(env.CACHE_PREFIX)` (as `prefix`).
- Calls `edgeCacheOf()` (as `edge`).
- **If** `path` is "/artifacts" and `request.method` is "POST":
  - Awaits `readJson(request)` (as `body`).
  - Sets `hashes` to `body.hashes` when `body` and `body` is an object and `"hashes" in body`, otherwise `undefined`.
  - Throws `RequestError` if `!Array.isArray(hashes)` or `hashes.length` exceeds `100` or `hashes.some((hash) => typeof hash !== "string" || !HASH.test(hash))`.
  - Sets `uniqueByHash` to `new Map<string, string[]>()`.
  - **For each `hash` in `hashes as string[]`:**
    - Calls `hash.toLowerCase()` (as `normalized`).
    - Calls `uniqueByHash.get(normalized)` (as `list`).
    - **If** `list`:
      - Appends `hash` to `list`.
    - **Otherwise:**
      - Saves `normalized` in `uniqueByHash`.
  - Sets `entries` to `[...uniqueByHash.entries()]`.
  - Sets `result` to `{}`.
  - Sets `next` to `0`.
  - Sets `worker` to `async () => { while (next < entries.length) { const [normalized, matchingHashes] = …`.
  - Runs `Array.from({ length: Math.min(10, entries.length) }, worker)` concurrently.
  - Returns the result of `json(result)`.
- Sets `artifact` to `path.match(/^\/artifacts\/([^/]+)$/)?.[1]`.
- Throws `RequestError` (`404, "Not found"`) if `artifact` is missing.
- Calls `keysOf(artifact, role, prefix)` — Where a role looks for an artifact, in order; a role writes only to the first. (as `keys`).
- **If** `request.method` is "PUT":
  - Throws `RequestError` (`403, "Forbidden"`) if `role` is "read".
  - Returns the result of `upload(request, env, keys[0]!)`.
- Throws `RequestError` (`405, "Method not allowed"`) if `request.method` is not "GET" and `request.method` is not "HEAD".
- Calls `request.headers.get("If-None-Match")` (as `ifNoneMatch`).
- **For each `key` in `keys`:**
  - **If** `edge`:
    - **Tries the following:**
      - Awaits `edge.match(edgeCacheKey(key))` (as `cached`).
      - **If** `cached`:
        - **If** `etagMatches(ifNoneMatch, cached.headers.get("ETag"))`:
          - Awaits `cached.body?.cancel()`.
          - Returns `new Response(null, { status: 304, headers: clientHeadersFrom(cached.headers) })`.
        - **If** `request.method` is "HEAD":
          - Awaits `cached.body?.cancel()`.
          - Returns `new Response(null, { status: 200, headers: clientHeadersFrom(cached.headers) })`.
        - Returns `new Response(cached.body, { status: 200, headers: clientHeadersFrom(cached.headers) })`.
      **On failure:** handles it with ``.
  - Sets `found` to `await env.CACHE_BUCKET.head(key)` when `request.method` is "HEAD", otherwise `await env.CACHE_BUCK…`.
  - If `found` is missing or false, skips to the next iteration.
  - **If** `etagMatches(ifNoneMatch, found.httpEtag)`:
    - If `hasBody(found)`, awaits `found.body.cancel()`.
    - Returns `new Response(null, { status: 304, headers: artifactHeaders(found) })`.
  - Returns `new Response(null, { headers: artifactHeaders(found) })` if `request.method` is "HEAD" or `!hasBody(found)`.
  - **If** `edge` and `found.size` is at most `MAX_EDGE_CACHE_BYTES`:
    - Calls `found.body.tee()` (as `[clientStream, cacheStream]`).
    - Calls `edge .put(edgeCacheKey(key), new Response(cacheStream, { status: 200, headers: artifact…` (as `cachePut`).
    - If `ctx`, calls `ctx.waitUntil(cachePut)`.
    - Returns `new Response(clientStream, { headers: artifactHeaders(found) })`.
  - Returns `new Response(found.body, { headers: artifactHeaders(found) })`.
- Throws `RequestError` (`404, "Artifact not found"`).

*Source: [remote-cache.ts:254–353](../../../../packages/vibestack/src/remote-cache.ts#L254-L353)*

### `fetch(request, env, ctx?)`

One repository's authenticated artifact service; R2 and credentials are Cloudflare bindings.

*Takes `request` (`Request`), `env` (`CacheEnvironment`), and optional `ctx` (`ExecutionContextLike`); asynchronously returns `Promise<Response>`.*

- Sets `response` to `undefined`.
- Tries to updates `response = await handle(request, env, ctx)`; if that fails, updates `response = error instanceof RequestError ? json({ error: error.message…`.
- **If** `request.method` is "HEAD":
  - Awaits `response.body?.cancel()`.
  - Returns `new Response(null, { status: response.status, statusText: response.statusText, headers: r…`.
- Returns `response`.

*Source: [remote-cache.ts:356–365](../../../../packages/vibestack/src/remote-cache.ts#L356-L365)*
