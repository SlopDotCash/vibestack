# Module Specification: `remote-cache.ts`

- **Source:** `packages/vibestack/src/remote-cache.ts` (TypeScript, rev `e9258f52630d`)
- **Coverage:** 41 explained · 2 partial · 0 opaque (43 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Artifact` | `size: number`, `httpEtag: string`, `customMetadata?: Record<string, string>` — *Intent: Turbo's v8 artifact protocol: https://turborepo.dev/api/remote-cache-spec. R2 requires a known-length stream: https://developers.cloudflare.com/r2/api/workers/workers-api-reference/.* | `remote-cache.ts:L3-L7` |
| interface | `ArtifactWithBody` | `body: ReadableStream<Uint8Array>` | `remote-cache.ts:L9-L11` |
| export interface | `CacheBucket` | `get: Promise<ArtifactWithBody \| null>`, `head: Promise<Artifact \| null>`, `put: Promise<Artifact \| null>` | `remote-cache.ts:L15-L22` |
| export interface | `CacheEnvironment` | `CACHE_BUCKET: CacheBucket`, `CACHE_READ_TOKEN: string`, `CACHE_WRITE_TOKEN: string`, `CACHE_BOX_TOKEN?: string`, `CACHE_PREFIX?: string` | `remote-cache.ts:L24-L32` |
| type | `Role` | "read" \| "write" \| "box" | `remote-cache.ts:L34` |
| export interface | `ExecutionContextLike` | `waitUntil: void` | `remote-cache.ts:L36-L38` |
| interface | `EdgeCache` | `match: Promise<Response \| undefined>`, `put: Promise<void>`, `delete: Promise<boolean>` | `remote-cache.ts:L40-L44` |
| class | `RequestError` | extends Error | `remote-cache.ts:L61-L64` |

## Behaviors

### `hasBody` (function)

- **Inputs:** `artifact: Artifact`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `"body" in artifact && artifact.body !== undefined`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L13`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote-cache.ts:13-13` (offsets `377..497`, hash `5bb388d97efb`)

</details>

### `json` (function)

- **Inputs:** `value: unknown`, `status: number`
- **Contract (declared/inferred):** Returns `Response`

**Execution sequence:**
1. Returns result of: Calls `Response.json(value, { status, headers: { "Cache-Control": "no-store" } })`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L66`, status: explained)</summary>

- Raw return type: `Response`
- Source span: `packages/vibestack/src/remote-cache.ts:66-66` (offsets `2355..2477`, hash `f0b8058cbcd2`)

</details>

### `resolvePrefix` (exported function)

- **Inputs:** `configured?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `configured?.trim()`.
2. **If** `!trimmed`:
   1. Returns `DEFAULT_PREFIX`.
3. Stores as `normalized`: Calls `trimmed.replace(/^\/+/, "")`.
4. **If** `!normalized || /[?#\s\\]/.test(normalized) || normalized.split("/").includes(".…`:
   1. **Throws** `new RequestError(503, "Invalid CACHE_PREFIX configuration")`.
5. Returns `normalized.endsWith("/") ? normalized : `${normalized}/``.

<details>
<summary>Details & Provenance (`remote-cache.ts:L67-L75`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote-cache.ts:67-75` (offsets `2478..2901`, hash `6c8945a26d03`)

</details>

### `keyOf` (function)

- **Inputs:** `hash: string`, `prefix: string`, `namespace: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!HASH.test(hash)`:
   1. **Throws** `new RequestError(400, "Invalid artifact hash")`.
2. Returns `prefix + namespace + hash.toLowerCase()`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L76-L79`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote-cache.ts:76-79` (offsets `2902..3098`, hash `607030468764`)

</details>

### `keysOf` (function)

- **Author intent (jsdoc):** Where a role looks for an artifact, in order; a role writes only to the first.
- **Inputs:** `hash: string`, `role: Role`, `prefix: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `role === "box" ? [keyOf(hash, prefix, "box/"), keyOf(hash, prefix)] : [keyOf(hash, prefix…`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L81`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote-cache.ts:81-81` (offsets `3185..3338`, hash `c21d38f6a685`)

</details>

### `first` (function)

- **Inputs:** `keys: readonly string[]`, `look: (key: string) => Promise<T | null>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T | null>`

**Execution sequence:**
1. **Loops (for-of)** over `const key of keys`:
   1. Stores as `found`: Awaits `look(key)`.
   2. **If** `found`:
      1. Returns `found`.
2. Returns `null`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L82-L88`, status: explained)</summary>

- Raw return type: `Promise<T | null>`
- Source span: `packages/vibestack/src/remote-cache.ts:82-88` (offsets `3339..3563`, hash `ee80801fc013`)

</details>

### `equal` (function)

- **Inputs:** `left: ArrayBuffer`, `right: ArrayBuffer`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `a` to `new Uint8Array(left)`.
2. Sets `b` to `new Uint8Array(right)`.
3. **If** `a.length !== b.length`:
   1. Returns `false`.
4. Sets `difference` to `0`.
5. **Loops (for)** over `let i = 0; i < a.length; i++`:
   1. Mutates state: difference |= a[i]! ^ b[i]!.
6. Returns `difference === 0`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L89-L95`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote-cache.ts:89-95` (offsets `3564..3844`, hash `96a300e1375e`)

</details>

### `digestToken` (function)

- **Inputs:** `value: string`, `cacheable: boolean`
- **Contract (declared/inferred):** Returns `Promise<ArrayBuffer>`

**Execution sequence:**
1. **If** `!cacheable`:
   1. Returns result of: Calls `crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(value))`.
2. Stores as `promise`: Calls `tokenDigestCache.get(value)`.
3. **If** `!promise`:
   1. **If** `tokenDigestCache.size >= 16`:
      1. Sets `oldest` to `tokenDigestCache.keys().next().value`.
      2. **If** `oldest !== undefined`:
         1. Mutates state: Removes `oldest` from `tokenDigestCache`.
   2. Stores as `created`: Calls `crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(value))`.
   3. Mutates state: promise = created.
   4. Mutates state: Stores `value` → `created` in `tokenDigestCache`.
   5. **[Opaque expression]** `void created.catch(() => { if (tokenDigestCache.get(value) === created) tokenDigest…` (`remote-cache.ts:L112-L114`).
4. Returns `promise`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L101-L117`, status: explained)</summary>

- Raw return type: `Promise<ArrayBuffer>`
- Source span: `packages/vibestack/src/remote-cache.ts:101-117` (offsets `4017..4705`, hash `88166bbc7608`)

</details>

### `authorize` (function)

- **Inputs:** `request: Request`, `env: CacheEnvironment`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Role>`

**Execution sequence:**
1. **If** `!TOKEN.test(env.CACHE_READ_TOKEN ?? "") || !TOKEN.test(env.CACHE_WRITE_TOKEN ??…`:
   1. **Throws** `new RequestError(503, "Cache credentials are not configured")`.
2. Sets `box` to `TOKEN.test(env.CACHE_BOX_TOKEN ?? "") && env.CACHE_BOX_TOKEN !== env.CACHE_READ_TOK…`.
3. Sets `token` to `request.headers.get("Authorization")?.match(/^Bearer ([!-~]{32,512})$/)?.[1]`.
4. **If** `!token`:
   1. **Throws** `new RequestError(401, "Unauthorized")`.
5. Stores as `[provided, read, write, boxed]`: **Runs concurrently**: `digestToken(token)`, `digestToken(env.CACHE_READ_TOKEN, true)`, `digestToken(env.CACHE_WRITE_TOKEN, true)`, `box === undefined ? null : digestToken(box, true)`
6. Stores as `mayRead`: Calls `equal(provided, read)`.
7. Stores as `mayWrite`: Calls `equal(provided, write)`.
8. **If** `mayWrite`:
   1. Returns `"write"`.
9. **If** `mayRead`:
   1. Returns `"read"`.
10. **If** `boxed && equal(provided, boxed)`:
   1. Returns `"box"`.
11. **Throws** `new RequestError(401, "Unauthorized")`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L119-L136`, status: explained)</summary>

- Raw return type: `Promise<Role>`
- Source span: `packages/vibestack/src/remote-cache.ts:119-136` (offsets `4707..5817`, hash `7e39dd7dbaee`)

</details>

### `metadataOf` (function)

- **Inputs:** `headers: Headers`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `metadata` to `{}`.
2. **Loops (for-of)** over `const name of METADATA`:
   1. Stores as `value`: Calls `headers.get(name)`.
   2. **If** `value === null`:
      1. **[Opaque expression]** `continue;` (`remote-cache.ts:L142`).
   3. Sets `valid` to `name === "x-artifact-duration" ? /^\d{1,16}$/.test(value) && Number.isSafeInteger(N…`.
   4. **If** `!valid`:
      1. **Throws** `new RequestError(400, `Invalid ${name}`)`.
   5. Mutates state: metadata[name] = value.
3. Returns `metadata`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L138-L152`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/remote-cache.ts:138-152` (offsets `5819..6396`, hash `014357ab872e`)

</details>

### `edgeCacheOf` (function)

- **Contract (declared/inferred):** Returns `EdgeCache | undefined`

**Execution sequence:**
1. Returns `typeof caches !== "undefined" ? caches?.default : undefined`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L155`, status: explained)</summary>

- Raw return type: `EdgeCache | undefined`
- Source span: `packages/vibestack/src/remote-cache.ts:155-155` (offsets `6461..6572`, hash `bfdf99c47daa`)

</details>

### `edgeCacheKey` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${EDGE_CACHE_ORIGIN}${key}``.

<details>
<summary>Details & Provenance (`remote-cache.ts:L156`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote-cache.ts:156-156` (offsets `6573..6640`, hash `cce6e65cadd2`)

</details>

### `etagMatches` (function)

- **Inputs:** `ifNoneMatch: string | null`, `etag: string | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!ifNoneMatch || !etag`:
   1. Returns `false`.
2. Stores as `trimmed`: Calls `ifNoneMatch.trim()`.
3. **If** `trimmed === "*"`:
   1. Returns `true`.
4. Stores as `normalizedTarget`: Calls `etag.replace(/^W\//, "").trim()`.
5. Returns result of: Calls `trimmed.split(",").some((candidate) => candidate.trim().replace(/^W\//, "") === normali…`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L158-L164`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote-cache.ts:158-164` (offsets `6642..7009`, hash `69cc00376a1e`)

</details>

### `clientHeadersFrom` (function)

- **Inputs:** `source: Headers`
- **Contract (declared/inferred):** Returns `Headers`

**Execution sequence:**
1. Sets `headers` to `new Headers(source)`.
2. Mutates state: Stores `"Cache-Control"` → `"private, no-store"` in `headers`.
3. Returns `headers`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L166-L170`, status: explained)</summary>

- Raw return type: `Headers`
- Source span: `packages/vibestack/src/remote-cache.ts:166-170` (offsets `7011..7177`, hash `b32a51f9833b`)

</details>

### `artifactHeaders` (function)

- **Inputs:** `artifact: Artifact`, `cacheControl: string`
- **Contract (declared/inferred):** Returns `Headers`

**Execution sequence:**
1. Sets `headers` to `new Headers({ "Content-Type": "application/octet-stream", "Content-Length": String(…`.
2. **Loops (for-of)** over `const name of METADATA`:
   1. Sets `value` to `artifact.customMetadata?.[name]`.
   2. **If** `value !== undefined`:
      1. Mutates state: Stores `name` → `value` in `headers`.
3. Returns `headers`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L172-L180`, status: explained)</summary>

- Raw return type: `Headers`
- Source span: `packages/vibestack/src/remote-cache.ts:172-180` (offsets `7179..7613`, hash `482cd4fdebd0`)

</details>

### `createFixedLengthStream` (function)

- **Inputs:** `expected: number`
- **Contract (declared/inferred):** Returns `{ readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; }`

**Execution sequence:**
1. **If** `typeof FixedLengthStream === "function"`:
   1. Returns `new FixedLengthStream(expected)`.
2. Sets `seen` to `0`.
3. Returns `new TransformStream<Uint8Array, Uint8Array>({ transform(chunk, controller) { seen += chun…`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L182-L195`, status: explained)</summary>

- Raw return type: `{ readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; }`
- Source span: `packages/vibestack/src/remote-cache.ts:182-195` (offsets `7615..8232`, hash `8eed13421a3f`)

</details>

### `upload` (function)

- **Inputs:** `request: Request`, `env: CacheEnvironment`, `key: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Response>`

**Execution sequence:**
1. Stores as `header`: Calls `request.headers.get("Content-Length")`.
2. **If** `header === null`:
   1. **Throws** `new RequestError(411, "Content-Length is required")`.
3. **If** `!/^\d{1,16}$/.test(header) || !Number.isSafeInteger(Number(header))`:
   1. **Throws** `new RequestError(400, "Invalid Content-Length")`.
4. Stores as `length`: Calls `Number(header)`.
5. **If** `length > MAX_ARTIFACT_BYTES`:
   1. **Throws** `new RequestError(413, "Artifact is too large")`.
6. Sets `options` to `{ httpMetadata: { contentType: "application/octet-stream" }, customMetadata: metada…`.
7. **If** `!request.body`:
   1. **If** `length !== 0`:
      1. **Throws** `new RequestError(400, "Artifact body is missing")`.
   2. Awaits `env.CACHE_BUCKET.put(key, new Uint8Array(), options)`.
   **Otherwise:**
      1. Stores as `stream`: Calls `createFixedLengthStream(length)`.
      2. Sets `abort` to `new AbortController()`.
      3. Stores as `stored`: Calls `env.CACHE_BUCKET.put(key, stream.readable, options)`.
      4. Stores as `copied`: Calls `request.body.pipeTo(stream.writable, { signal: abort.signal })`.
      5. **Runs protected scope** with failure handling:
         1. **Runs concurrently**: `stored`, `copied`
         **On failure** (`error (error)`):
            1. Calls `abort.abort()`.
            2. **Runs all concurrently and collects every Exit (infallible)**: `stored`, `copied`
            3. **If** `error instanceof TypeError`:
               1. **Throws** `new RequestError(400, "Artifact body length did not match Content-Length")`.
            4. **Throws** `new RequestError(503, "Artifact upload did not complete")`.
8. Stores as `edge`: Calls `edgeCacheOf()`.
9. **If** `edge`:
   1. **Runs protected scope** with failure handling:
      1. Mutates state: Removes `edgeCacheKey(key)` from `edge`.
      **On failure** (`any exception`): handles via `undefined`.
10. Returns result of: Calls `json({ urls: [request.url] })`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L197-L227`, status: explained)</summary>

- Raw return type: `Promise<Response>`
- Source span: `packages/vibestack/src/remote-cache.ts:197-227` (offsets `8234..9812`, hash `207240e2ef01`)

</details>

### `readJson` (function)

- **Inputs:** `request: Request`
- **Contract (declared/inferred):** Asynchronously returns `Promise<unknown>`

**Execution sequence:**
1. **If** `!request.body`:
   1. **Throws** `new RequestError(400, "JSON body is required")`.
2. Stores as `reader`: Calls `request.body.getReader()`.
3. Sets `chunks` to `[]`.
4. Sets `size` to `0`.
5. **Ensures cleanup afterwards** around:
   1. **Loops (for)** over `; ; `:
      1. Stores as `{ done, value }`: Awaits `reader.read()`.
      2. **If** `done`:
         1. **[Opaque expression]** `break;` (`remote-cache.ts:L236`).
      3. Mutates state: size += value.byteLength.
      4. **If** `size > MAX_JSON_BYTES`:
         1. Awaits `reader.cancel()`.
         2. **Throws** `new RequestError(413, "JSON body is too large")`.
      5. Calls `chunks.push(value)`.
   **Always afterwards (finally):**
      1. Calls `reader.releaseLock()`.
6. Sets `bytes` to `new Uint8Array(size)`.
7. Sets `offset` to `0`.
8. **Loops (for-of)** over `const chunk of chunks`:
   1. Mutates state: Stores `chunk` → `offset` in `bytes`.
   2. Mutates state: offset += chunk.byteLength.
9. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(TEXT_DECODER.decode(bytes))`.
   **On failure** (`any exception`):
      1. **Throws** `new RequestError(400, "Invalid JSON")`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L229-L252`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote-cache.ts:229-252` (offsets `9814..10638`, hash `1b5e10e8bdcc`)

</details>

### `handle` (function)

- **Inputs:** `request: Request`, `env: CacheEnvironment`, `ctx?: ExecutionContextLike`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Response>`

**Execution sequence:**
1. Stores as `role`: Awaits `authorize(request, env)`.
2. Sets `url` to `new URL(request.url)`.
3. Stores as `path`: Calls `url.pathname.replace(/^\/v8(?=\/)/, "")`.
4. **If** `path === "/artifacts/status" && request.method === "GET"`:
   1. Returns result of: Calls `json({ status: "enabled" })`.
5. **If** `path === "/artifacts/events" && request.method === "POST"`:
   1. Awaits `request.body?.cancel()`.
   2. Returns `new Response(null, { status: 200, headers: { "Cache-Control": "no-store" } })`.
6. Stores as `prefix`: Calls `resolvePrefix(env.CACHE_PREFIX)`.
7. Stores as `edge`: Calls `edgeCacheOf()`.
8. **If** `path === "/artifacts" && request.method === "POST"`:
   1. Stores as `body`: Awaits `readJson(request)`.
   2. Sets `hashes` to `body && typeof body === "object" && "hashes" in body ? body.hashes : undefined`.
   3. **If** `!Array.isArray(hashes) || hashes.length > 100 || hashes.some((hash) => typeof h…`:
      1. **Throws** `new RequestError(400, "Expected at most 100 artifact hashes")`.
   4. Sets `uniqueByHash` to `new Map<string, string[]>()`.
   5. **Loops (for-of)** over `const hash of hashes as string[]`:
      1. Stores as `normalized`: Calls `hash.toLowerCase()`.
      2. Stores as `list`: Calls `uniqueByHash.get(normalized)`.
      3. **If** `list`:
         1. Calls `list.push(hash)`.
         **Otherwise:**
            1. Mutates state: Stores `normalized` → `[hash]` in `uniqueByHash`.
   6. Sets `entries` to `[...uniqueByHash.entries()]`.
   7. Sets `result` to `{}`.
   8. Sets `next` to `0`.
   9. Sets `worker` to `async () => { while (next < entries.length) { const [normalized, matchingHashes] = …`.
   10. **Runs concurrently**: `Array.from({ length: Math.min(10, entries.length) }, worker)`
   11. Returns result of: Calls `json(result)`.
9. Sets `artifact` to `path.match(/^\/artifacts\/([^/]+)$/)?.[1]`.
10. **If** `artifact === undefined`:
   1. **Throws** `new RequestError(404, "Not found")`.
11. Stores as `keys`: Calls `keysOf(artifact, role, prefix)`. *(callee intent: Where a role looks for an artifact, in order; a role writes only to the first.)*
12. **If** `request.method === "PUT"`:
   1. **If** `role === "read"`:
      1. **Throws** `new RequestError(403, "Forbidden")`.
   2. Returns result of: Calls `upload(request, env, keys[0]!)`.
13. **If** `request.method !== "GET" && request.method !== "HEAD"`:
   1. **Throws** `new RequestError(405, "Method not allowed")`.
14. Stores as `ifNoneMatch`: Calls `request.headers.get("If-None-Match")`.
15. **Loops (for-of)** over `const key of keys`:
   1. **If** `edge`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `cached`: Awaits `edge.match(edgeCacheKey(key))`.
         2. **If** `cached`:
            1. **If** `etagMatches(ifNoneMatch, cached.headers.get("ETag"))`:
               1. Awaits `cached.body?.cancel()`.
               2. Returns `new Response(null, { status: 304, headers: clientHeadersFrom(cached.headers) })`.
            2. **If** `request.method === "HEAD"`:
               1. Awaits `cached.body?.cancel()`.
               2. Returns `new Response(null, { status: 200, headers: clientHeadersFrom(cached.headers) })`.
            3. Returns `new Response(cached.body, { status: 200, headers: clientHeadersFrom(cached.headers) })`.
         **On failure** (`any exception`): handles via `undefined`.
   2. Sets `found` to `request.method === "HEAD" ? await env.CACHE_BUCKET.head(key) : await env.CACHE_BUCK…`.
   3. **If** `!found`:
      1. **[Opaque expression]** `continue;` (`remote-cache.ts:L333`).
   4. **If** `etagMatches(ifNoneMatch, found.httpEtag)`:
      1. **If** `hasBody(found)`:
         1. Awaits `found.body.cancel()`.
      2. Returns `new Response(null, { status: 304, headers: artifactHeaders(found) })`.
   5. **If** `request.method === "HEAD" || !hasBody(found)`:
      1. Returns `new Response(null, { headers: artifactHeaders(found) })`.
   6. **If** `edge && found.size <= MAX_EDGE_CACHE_BYTES`:
      1. Stores as `[clientStream, cacheStream]`: Calls `found.body.tee()`.
      2. Stores as `cachePut`: Calls `edge .put(edgeCacheKey(key), new Response(cacheStream, { status: 200, headers: artifact…`.
      3. **If** `ctx`:
         1. Calls `ctx.waitUntil(cachePut)`.
         **Otherwise:**
            1. **[Opaque expression]** `void cachePut` (`remote-cache.ts:L347`).
      4. Returns `new Response(clientStream, { headers: artifactHeaders(found) })`.
   7. Returns `new Response(found.body, { headers: artifactHeaders(found) })`.
16. **Throws** `new RequestError(404, "Artifact not found")`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L254-L353`, status: explained)</summary>

- Raw return type: `Promise<Response>`
- Source span: `packages/vibestack/src/remote-cache.ts:254-353` (offsets `10640..15797`, hash `307767afeb74`)

</details>

### `fetch` (exported function)

- **Author intent (jsdoc):** One repository's authenticated artifact service; R2 and credentials are Cloudflare bindings.
- **Inputs:** `request: Request`, `env: CacheEnvironment`, `ctx?: ExecutionContextLike`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Response>`

**Execution sequence:**
1. Sets `response` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: response = await handle(request, env, ctx).
   **On failure** (`error (error)`):
      1. Mutates state: response = error instanceof RequestError ? json({ error: error.message….
3. **If** `request.method === "HEAD"`:
   1. Awaits `response.body?.cancel()`.
   2. Returns `new Response(null, { status: response.status, statusText: response.statusText, headers: r…`.
4. Returns `response`.

<details>
<summary>Details & Provenance (`remote-cache.ts:L356-L365`, status: explained)</summary>

- Raw return type: `Promise<Response>`
- Source span: `packages/vibestack/src/remote-cache.ts:356-365` (offsets `15899..16472`, hash `4115e0d4b31d`)

</details>
