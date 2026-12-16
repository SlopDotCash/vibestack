# server.ts

*Source: [packages/vibestack/src/emulate/server.ts](../../../../../packages/vibestack/src/emulate/server.ts) · TypeScript · rev `453ee756af87`*

## Types & Contracts

- **`EmulatorOptions`** *(interface)* — Startup configuration shared by stateful loopback HTTP+SSE emulator servers. (readonly `port?: number`, readonly `host?: string`, readonly `stateFile?: string`, readonly `defaultNamespace?: string`, readonly `maxBodyBytes?: number`, readonly `maxRequestLog?: number`, readonly `maxNamespaces?: number`) · [server.ts:18–26](../../../../../packages/vibestack/src/emulate/server.ts#L18-L26)
- **`RunningEmulator`** *(interface)* — Running loopback HTTP+SSE emulator server handle with namespace-aware state access. (readonly `origin: string`, readonly `port: number`, readonly `defaultNamespace: string`, `getState: S`, `setState: void`, `reset: void`, `listNamespaces: readonly string[]`, readonly `sse: SseHub`, readonly `faults: FaultArmory`, readonly `requests: RequestLog`, `stop: Promise<void>`) · [server.ts:29–41](../../../../../packages/vibestack/src/emulate/server.ts#L29-L41)
- **`FaultRule`** *(interface)* — Armed fault rule returned by `/__control/fault` and matched against non-control requests. (readonly `method?: string`, readonly `path: string`, readonly `namespace?: string`, readonly `status?: number`, readonly `retryAfter?: number`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: unknown`, `remaining: number`, readonly `delayMs?: number`, readonly `stall?: boolean`, readonly `dropConnection?: boolean`) · [server.ts:44–56](../../../../../packages/vibestack/src/emulate/server.ts#L44-L56)
- **`FaultRuleInput`** *(type)* — Input accepted by {@link FaultArmory.arm}. (Omit<FaultRule, "remaining"> & { readonly remaining?: number }) · [server.ts:59](../../../../../packages/vibestack/src/emulate/server.ts#L59)
- **`RecordedRequest`** *(interface)* — Recorded wire request held in the emulator's ring buffer for `/__control/requests`. (readonly `seq: number`, readonly `at: number`, readonly `namespace: string`, readonly `method: string`, readonly `path: string`, readonly `query: Readonly<Record<string, string>>`, readonly `headers: Readonly<Record<string, string>>`, readonly `body: unknown`) · [server.ts:62–71](../../../../../packages/vibestack/src/emulate/server.ts#L62-L71)
- **`RequestLogFilter`** *(interface)* — Filter accepted by {@link RequestLog.list}. (readonly `path?: string`, readonly `method?: string`, readonly `namespace?: string`) · [server.ts:74–78](../../../../../packages/vibestack/src/emulate/server.ts#L74-L78)
- **`ParsedRequest`** *(interface)* — Parsed incoming HTTP request with unified query + body parameter map. (readonly `method: string`, readonly `url: URL`, readonly `pathname: string`, readonly `namespace: string`, readonly `explicitNamespace?: string`, readonly `cookies: Readonly<Record<string, string>>`, readonly `query: Readonly<Record<string, string>>`, readonly `headers: Readonly<Record<string, string>>`, readonly `rawBytes: Buffer`, readonly `rawBody: string`, readonly `body: unknown`, readonly `params: Readonly<Record<string, unknown>>`) · [server.ts:81–94](../../../../../packages/vibestack/src/emulate/server.ts#L81-L94)
- **`SseEnvelope`** *(interface)* — Single Server-Sent Event frame dispatched through {@link SseHub}. (readonly `id?: string`, readonly `event?: string`, readonly `data: unknown`, readonly `channel?: string`, readonly `namespace?: string`) · [server.ts:97–103](../../../../../packages/vibestack/src/emulate/server.ts#L97-L103)
- **`SseClient`** *(interface)* — readonly `res: ServerResponse`, readonly `filter?: (envelope: SseEnvelope) => boolean`, readonly `meta?: Readonly<Record<string, string>>` · [server.ts:105–109](../../../../../packages/vibestack/src/emulate/server.ts#L105-L109)
- **`EmulatorContext`** *(interface)* — Shared context passed into emulator route and control handlers. (readonly `namespace: string`, `getState: S`, `setState: void`, `reset: void`, `listNamespaces: readonly string[]`, `save: void`, readonly `sse: SseHub`, readonly `faults: FaultArmory`, readonly `requests: RequestLog`) · [server.ts:112–122](../../../../../packages/vibestack/src/emulate/server.ts#L112-L122)
- **`EmulatorServerConfig`** *(interface)* — Emulator server specification consumed by {@link createEmulatorServer}. (readonly `options?: EmulatorOptions`, readonly `scopeRequest?: (req: IncomingMessage, res: ServerResponse) => false | { readonly names…`, readonly `createInitial: (namespace: string) => S`, readonly `serializeState?: (state: S) => unknown`, readonly `deserializeState?: (raw: unknown, namespace: string) => S`, readonly `defaultFaultBody?: (fault: FaultRule) => unknown`, readonly `preflightHeaders?: (pathname: string) => string | undefined`, readonly `onReset?: ( params: Readonly<Record<string, unknown>>, ctx: EmulatorContext<S>, )…`, readonly `onControl?: ( req: ParsedRequest, res: ServerResponse, ctx: EmulatorContext<S>, ) =…`, readonly `onRequest: ( req: ParsedRequest, res: ServerResponse, ctx: EmulatorContext<S>, ) =…`, readonly `onUpgrade?: ( req: IncomingMessage, socket: Duplex, head: Buffer, ctx: EmulatorCont…`) · [server.ts:125–156](../../../../../packages/vibestack/src/emulate/server.ts#L125-L156)
- **`PayloadTooLargeError`** *(class)* — Error raised when an incoming HTTP body exceeds the emulator size limit. (extends Error) · [server.ts:185–190](../../../../../packages/vibestack/src/emulate/server.ts#L185-L190)
- **`SendSseStreamOptions`** *(interface)* — Options for {@link sendSseStream}. (readonly `delayMs?: number`, readonly `doneSentinel?: string | boolean`, readonly `extraHeaders?: Readonly<Record<string, string>>`) · [server.ts:419–423](../../../../../packages/vibestack/src/emulate/server.ts#L419-L423)
- **`AcceptWebSocketOptions`** *(interface)* — Options for {@link acceptWebSocket}. (readonly `maxFrameBytes?: number`, readonly `maxBufferBytes?: number`, readonly `head?: Buffer`, readonly `protocol?: string`, readonly `extraHeaders?: Readonly<Record<string, string>>`, readonly `onText?: (text: string, ws: EmulatorWebSocket) => void | Promise<void>`, readonly `onBinary?: (data: Buffer, ws: EmulatorWebSocket) => void | Promise<void>`, readonly `onClose?: (code: number, reason: string) => void`, readonly `onError?: (error: Error) => void`) · [server.ts:490–505](../../../../../packages/vibestack/src/emulate/server.ts#L490-L505)
- **`EmulatorWebSocket`** *(interface)* — Server-side RFC 6455 WebSocket handle returned by {@link acceptWebSocket}. (`sendText: void`, `sendBinary: void`, `ping: void`, `close: void`, readonly `isOpen: boolean`) · [server.ts:508–514](../../../../../packages/vibestack/src/emulate/server.ts#L508-L514)
- **`SseHub`** *(class)* — Fan-out Server-Sent Events hub with optional per-client filters and reconnect replay. (readonly `#clients: Set<SseClient>`) · [server.ts:812–911](../../../../../packages/vibestack/src/emulate/server.ts#L812-L911)
- **`RequestLog`** *(class)* — Fixed-capacity ring buffer capturing non-control wire requests. (`#seq: number`, `#items: RecordedRequest[]`, `#oldest: number`, readonly `#capacity: number`) · [server.ts:920–982](../../../../../packages/vibestack/src/emulate/server.ts#L920-L982)
- **`InvalidFaultError`** *(class)* — extends Error · [server.ts:1024–1029](../../../../../packages/vibestack/src/emulate/server.ts#L1024-L1029)
- **`CompiledFaultEntry`** *(interface)* — readonly `rule: FaultRule`, readonly `matchPath: (pathname: string) => boolean` · [server.ts:1055–1058](../../../../../packages/vibestack/src/emulate/server.ts#L1055-L1058)
- **`FaultArmory`** *(class)* — Armed HTTP fault rule registry supporting `429 Retry-After`, `503`, custom headers/bodies, latency `delayMs`, stalls, and connection drops. (readonly `#entries: CompiledFaultEntry[]`) · [server.ts:1061–1128](../../../../../packages/vibestack/src/emulate/server.ts#L1061-L1128)
- **`PersistedNamespacesEnvelope`** *(interface)* — readonly `__vibestackEmulatorState: 1`, readonly `namespaces: Record<string, unknown>` · [server.ts:1261–1264](../../../../../packages/vibestack/src/emulate/server.ts#L1261-L1264)
- **`EmulatorControlClient`** *(interface)* — Typed HTTP client for an emulator's `/__control/*` plane. (`reset: Promise<void>`, `requests: Promise<readonly RecordedRequest[]>`, `state: Promise<T>`, `armFault: Promise<readonly FaultRule[]>`, `clearFaults: Promise<readonly FaultRule[]>`, `listFaults: Promise<readonly FaultRule[]>`) · [server.ts:1757–1764](../../../../../packages/vibestack/src/emulate/server.ts#L1757-L1764)

## Behavior

### `NAMESPACE_HEADER`

Header checked first for request-scoped namespace isolation.

*Returns `"x-vibestack-namespace"`.*

Sets `NAMESPACE_HEADER` to `"x-vibestack-namespace"`.

*Source: [server.ts:9](../../../../../packages/vibestack/src/emulate/server.ts#L9)*

### `NAMESPACE_COOKIE`

Cookie checked as fallback for request-scoped namespace isolation.

*Returns `"vibestack-ns"`.*

Sets `NAMESPACE_COOKIE` to `"vibestack-ns"`.

*Source: [server.ts:12](../../../../../packages/vibestack/src/emulate/server.ts#L12)*

### `DEFAULT_NAMESPACE`

Default namespace used when neither header nor cookie is present.

*Returns `"default"`.*

Sets `DEFAULT_NAMESPACE` to `"default"`.

*Source: [server.ts:15](../../../../../packages/vibestack/src/emulate/server.ts#L15)*

### `CORS_HEADERS`

Permissive CORS headers allowing browser/Playwright/workerd clients to reach loopback emulators directly.

*Returns `Readonly<Record<string, string>>`.*

Sets `CORS_HEADERS` to `{ "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, P…`.

*Source: [server.ts:159–165](../../../../../packages/vibestack/src/emulate/server.ts#L159-L165)*

### `sanitizeNamespace(candidate)`

*Takes `candidate` (`string | undefined`); returns `string | undefined`.*

Returns `undefined` if `candidate` is missing or false, calls `candidate.trim()` (as `trimmed`), returns `undefined` if `trimmed` is missing or false or `FORBIDDEN_KEYS` already contains `trimmed`, and returns `trimmed`.

*Source: [server.ts:173–178](../../../../../packages/vibestack/src/emulate/server.ts#L173-L178)*

### `safeNamespaceOrDefault(candidate, defaultNamespace)`

*Takes `candidate` (`string | undefined`) and `defaultNamespace` (`string`); returns `string`.*

Returns `sanitizeNamespace(candidate) ?? defaultNamespace`.

*Source: [server.ts:180–182](../../../../../packages/vibestack/src/emulate/server.ts#L180-L182)*

### `ownGet(record, key)`

Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.

*Takes `record` (`Readonly<Record<string, T>> | undefined`) and `key` (`string | undefined`); returns `T | undefined`.*

Returns `undefined` if `record` is missing or `key` is missing, then returns `Object.hasOwn(record, key) ? record[key] : undefined`.

*Source: [server.ts:193–196](../../../../../packages/vibestack/src/emulate/server.ts#L193-L196)*

### `pruneRecordCap(record, max)`

Evict the oldest keys from a mutable record once its size exceeds `max`.

*Takes `record` (`Record<string, unknown>`) and `max` (`number`).*

- Calls `Object.keys(record)` (as `keys`).
- Returns if `keys.length` is at most `max`.
- **For each `key` in `keys.slice(0, keys.length - max)`:**
  - Reads `delete record[key]`.

*Source: [server.ts:199–205](../../../../../packages/vibestack/src/emulate/server.ts#L199-L205)*

### `asRecord(value)`

Safe narrow to plain record.

*Takes `value`; returns `Record<string, unknown> | undefined`.*

Returns `undefined` if `value` is not an object or `value` is null or `Array.isArray(value)`, then returns `value`.

*Source: [server.ts:208–211](../../../../../packages/vibestack/src/emulate/server.ts#L208-L211)*

### `asString(value)`

Safe narrow to string.

*Takes `value`; returns `string | undefined`.*

Returns `typeof value === "string" ? value : undefined`.

*Source: [server.ts:214–216](../../../../../packages/vibestack/src/emulate/server.ts#L214-L216)*

### `asNumber(value)`

Safe narrow to finite number (parsing numeric strings from query/form payloads).

*Takes `value`; returns `number | undefined`.*

- Returns `value` if `value` is a number and `value` is a finite number.
- **If** `value` is a string and `value.trim()` is not "":
  - Calls `Number(value)` (as `parsed`).
  - Returns `parsed` if `parsed` is a finite number.
- Returns `undefined`.

*Source: [server.ts:219–226](../../../../../packages/vibestack/src/emulate/server.ts#L219-L226)*

### `asBoolean(value)`

Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).

*Takes `value`; returns `boolean | undefined`.*

Returns `value` if `value` is a boolean, returns `true` if `value` is "true" or `value` is "1", returns `false` if `value` is "false" or `value` is "0", and returns `undefined`.

*Source: [server.ts:229–234](../../../../../packages/vibestack/src/emulate/server.ts#L229-L234)*

### `asStringArray(value)`

Safe narrow to string array.

*Takes `value`; returns `string[] | undefined`.*

- Returns `undefined` if `!Array.isArray(value)`.
- Sets `out` to `[]`.
- **For each `item` in `value`:**
  - If `item` is a string, appends `item` to `out`.
- Returns `out`.

*Source: [server.ts:237–244](../../../../../packages/vibestack/src/emulate/server.ts#L237-L244)*

### `asNumberArray(value)`

Safe narrow to finite number array (also accepting a single number).

*Takes `value`; returns `number[] | undefined`.*

- Calls `asNumber(value)` — Safe narrow to finite number (parsing numeric strings from query/form payloads). (as `single`).
- Returns `[single]` if `single` is present.
- Returns `undefined` if `!Array.isArray(value)`.
- Sets `out` to `[]`.
- **For each `item` in `value`:**
  - Calls `asNumber(item)` — Safe narrow to finite number (parsing numeric strings from query/form payloads). (as `num`).
  - If `num` is present, appends `num` to `out`.
- Returns `out`.

*Source: [server.ts:247–257](../../../../../packages/vibestack/src/emulate/server.ts#L247-L257)*

### `randomToken(prefix, bytes?)`

Generate a URL-safe random token with a caller-specified prefix.

*Takes `prefix` (`string`) and optional `bytes` (`number`); returns `string`.*

Returns ``${prefix}${randomBytes(bytes).toString("base64url")}``.

*Source: [server.ts:260–262](../../../../../packages/vibestack/src/emulate/server.ts#L260-L262)*

### `bearerToken(headers)`

Extract a Bearer token from normalized request headers.

*Takes `headers` (`Readonly<Record<string, string>>`); returns `string | undefined`.*

Calls `ownGet(headers, "authorization")` — Safe own-property lookup on plain object dictionaries, preventing prototype chain reads. (as `auth`), returns `undefined` if `auth` is missing or false, calls `/^Bearer\s+(\S+)$/i.exec(auth.trim())` (as `match`), and returns `match?.[1]`.

*Source: [server.ts:265–270](../../../../../packages/vibestack/src/emulate/server.ts#L265-L270)*

### `verifyPkceS256(verifier, challenge)`

Verify an OAuth2 PKCE S256 verifier against its base64url challenge using timing-safe comparison.

*Takes `verifier` (`string`) and `challenge` (`string`); returns `boolean`.*

Calls `Buffer.from(createHash("sha256").update(verifier, "ascii").digest("base64url"), "utf8")` (as `digest`), calls `Buffer.from(challenge, "utf8")` (as `expected`), returns `false` if `digest.byteLength` is not `expected.byteLength`, and returns the result of `timingSafeEqual(digest, expected)`.

*Source: [server.ts:273–278](../../../../../packages/vibestack/src/emulate/server.ts#L273-L278)*

### `escapeHtml(text)`

Escape special HTML characters for safe rendering in OAuth consent or status pages.

*Takes `text` (`string`); returns `string`.*

Returns the result of `text .replaceAll("&", "&amp;") .replaceAll("<", "&lt;") .replaceAll(">", "&gt;") .repla…`.

*Source: [server.ts:281–288](../../../../../packages/vibestack/src/emulate/server.ts#L281-L288)*

### `paginateSlice(items, cursor, limit)`

Paginate an array using an opaque base64url offset cursor.

*Takes `items` (`readonly T[]`), `cursor` (`string | undefined`), and `limit` (`number`); returns `{ readonly items: readonly T[]; readonly nextCursor: string; readonly hasMore: boolean; }`.*

- Calls `Math.max(1, Math.min(limit, 200))` (as `safeLimit`).
- Sets `offset` to `0`.
- **If** `cursor` and `cursor` is non-empty:
  - Calls `Number(Buffer.from(cursor, "base64url").toString("utf8"))` (as `decoded`).
  - If `Number.isInteger(decoded)` and `decoded` is at least `0`, updates `offset = decoded`.
- Calls `items.slice(offset, offset + safeLimit)` (as `page`).
- Sets `nextOffset` to `offset + page.length`.
- Sets `hasMore` to `nextOffset < items.length`.
- Sets `nextCursor` to `Buffer.from(String(nextOffset), "utf8").toString("base64url")` when `hasMore`, otherwise `""`.
- Returns `{ items: page, nextCursor, hasMore }`.

*Source: [server.ts:291–307](../../../../../packages/vibestack/src/emulate/server.ts#L291-L307)*

### `parseCookies(cookieHeader)`

Parse a `Cookie` header into a safe key-value map.

*Takes `cookieHeader` (`string | undefined`); returns `Record<string, string>`.*

- Sets `cookies` to `{}`.
- Returns `cookies` if `cookieHeader` is missing or false.
- **For each `part` in `cookieHeader.split(";")`:**
  - Calls `part.indexOf("=")` (as `eq`).
  - If `eq` is at most `0`, skips to the next iteration.
  - Calls `part.slice(0, eq).trim()` (as `key`).
  - If `key` is missing or false or `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
  - Calls `part.slice(eq + 1).trim()` (as `rawValue`).
  - Tries to updates `cookies[key] = decodeURIComponent(rawValue)`; if that fails, updates `cookies[key] = rawValue`.
- Returns `cookies`.

*Source: [server.ts:310–326](../../../../../packages/vibestack/src/emulate/server.ts#L310-L326)*

### `resolveNamespace(headers, cookies, defaultNamespace?)`

Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys.

*Takes `headers` (`Readonly<Record<string, string>>`), `cookies` (`Readonly<Record<string, string>>`), and optional `defaultNamespace` (`string`); returns `{ readonly namespace: string; readonly explicit?: string; }`.*

- Sets `safeDefault` to `sanitizeNamespace(defaultNamespace) ?? DEFAULT_NAMESPACE`.
- Calls `sanitizeNamespace(ownGet(headers, NAMESPACE_HEADER))` (as `fromHeader`).
- Returns `{ namespace: fromHeader, explicit: fromHeader }` if `fromHeader`.
- Calls `sanitizeNamespace(ownGet(cookies, NAMESPACE_COOKIE))` (as `fromCookie`).
- Returns `{ namespace: fromCookie, explicit: fromCookie }` if `fromCookie`.
- Returns `{ namespace: safeDefault }`.

*Source: [server.ts:329–340](../../../../../packages/vibestack/src/emulate/server.ts#L329-L340)*

### `sendJson(res, status, data, extraHeaders?)`

Write a JSON response with CORS headers.

*Takes `res` (`ServerResponse`), `status` (`number`), `data`, and optional `extraHeaders` (`Readonly<Record<string, string>>`).*

Returns if `res.writableEnded` or `res.destroyed`, calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": "application/json; charset=utf…`, and calls `res.end(JSON.stringify(data))`.

*Source: [server.ts:343–356](../../../../../packages/vibestack/src/emulate/server.ts#L343-L356)*

### `sendHtml(res, status, html, extraHeaders?)`

Write an HTML response with CORS headers.

*Takes `res` (`ServerResponse`), `status` (`number`), `html` (`string`), and optional `extraHeaders` (`Readonly<Record<string, string>>`).*

Returns if `res.writableEnded` or `res.destroyed`, calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": "text/html; charset=utf-8", ..…`, and calls `res.end(html)`.

*Source: [server.ts:359–372](../../../../../packages/vibestack/src/emulate/server.ts#L359-L372)*

### `sendRedirect(res, location, extraHeaders?, status?)`

Write an HTTP redirect response (302 by default) with CORS headers.

*Takes `res` (`ServerResponse`), `location` (`string`), optional `extraHeaders` (`Readonly<Record<string, string>>`), and optional `status` (`number`).*

Returns if `res.writableEnded` or `res.destroyed`, calls `res.writeHead(status, { ...CORS_HEADERS, location, ...extraHeaders })`, and calls `res.end()`.

*Source: [server.ts:375–384](../../../../../packages/vibestack/src/emulate/server.ts#L375-L384)*

### `sendBytes(res, status, data, contentType, extraHeaders?)`

Write raw binary bytes (e.g. PNG, WAV, protobuf) with CORS headers and exact `content-length`.

*Takes `res` (`ServerResponse`), `status` (`number`), `data` (`Uint8Array | Buffer`), `contentType` (`string`), and optional `extraHeaders` (`Readonly<Record<string, string>>`).*

Returns if `res.writableEnded` or `res.destroyed`, sets `buf` to `data` when `Buffer.isBuffer(data)`, otherwise `Buffer.from(data.buffer, data.byteOffset, data.byteL…`, calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": contentType, "content-length":…`, and calls `res.end(buf)`.

*Source: [server.ts:387–403](../../../../../packages/vibestack/src/emulate/server.ts#L387-L403)*

### `formatSseFrame(envelope)`

Format a single SSE envelope into wire frames.

*Takes `envelope` (`SseEnvelope`); returns `string`.*

- Sets `frame` to `""`.
- If `envelope.id` is present, updates `frame += `id: ${envelope.id}\n``.
- If `envelope.event` is present, updates `frame += `event: ${envelope.event}\n``.
- Sets `payload` to `envelope.data` when `envelope.data` is a string, otherwise `JSON.stringify(envelope.data)`.
- **For each `line` in `payload.split(/\r?\n/)`:**
  - Updates `frame += `data: ${line}\n``.
- Updates `frame += "\n"`.
- Returns `frame`.

*Source: [server.ts:406–416](../../../../../packages/vibestack/src/emulate/server.ts#L406-L416)*

### `waitOnResponse(ms, res)`

*Takes `ms` (`number`) and `res` (`ServerResponse`); returns `Promise<boolean>`.*

Returns `new Promise((resolve) => { if (res.writableEnded || res.destroyed) { resolve(false); retu…`.

*Source: [server.ts:425–442](../../../../../packages/vibestack/src/emulate/server.ts#L425-L442)*

### `sendSseStream(res, chunks, options?)`

Write a finite Server-Sent Events stream (`text/event-stream`) with optional inter-chunk delay and terminal sentinel.

*Takes `res` (`ServerResponse`), `chunks` (`Iterable<SseEnvelope> | AsyncIterable<SseEnvelope>`), and optional `options` (`SendSseStreamOptions`).*

- Returns if `res.writableEnded` or `res.destroyed`.
- Calls `res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/event-stream; charset=utf-8…`.
- Calls `res.flushHeaders()`.
- Sets `delayMs` to `options.delayMs` when `options?.delayMs` is not `undefined` and `options.delayMs` exceeds `0`, otherwise `0`.
- **For each `chunk` in `chunks`:**
  - Returns if `res.writableEnded` or `res.destroyed`.
  - **If** `delayMs` exceeds `0`:
    - Awaits `waitOnResponse(delayMs, res)` (as `alive`).
    - Returns if `alive` is missing or false.
  - Calls `res.write(formatSseFrame(chunk))`.
- Returns if `res.writableEnded` or `res.destroyed`.
- Sets `sentinel` to `"[DONE]"` when `options?.doneSentinel` is `true`, otherwise `typeof options?.doneSentinel === "strin…`.
- If `sentinel` is present, calls `res.write(formatSseFrame({ data: sentinel }))`.
- If `res.writableEnded` is missing or false and `res.destroyed` is missing or false, calls `res.end()`.

*Source: [server.ts:445–483](../../../../../packages/vibestack/src/emulate/server.ts#L445-L483)*

### `encodeWsFrame(opcode, payload)`

*Takes `opcode` (`number`) and `payload` (`Buffer`); returns `Buffer`.*

- Sets `len` to `payload.byteLength`.
- Sets `header` to `undefined`.
- **If** `len` is below `126`:
  - Updates `header = Buffer.alloc(2)`.
  - Updates `header[0] = 0x80 | (opcode & 0x0f)`.
  - Updates `header[1] = len`.
- **Otherwise:**
  - **If** `len` is below `65_536`:
    - Updates `header = Buffer.alloc(4)`.
    - Updates `header[0] = 0x80 | (opcode & 0x0f)`.
    - Updates `header[1] = 126`.
    - Calls `header.writeUInt16BE(len, 2)`.
  - **Otherwise:**
    - Updates `header = Buffer.alloc(10)`.
    - Updates `header[0] = 0x80 | (opcode & 0x0f)`.
    - Updates `header[1] = 127`.
    - Calls `header.writeBigUInt64BE(BigInt(len), 2)`.
- Returns the result of `Buffer.concat([header, payload])`.

*Source: [server.ts:516–535](../../../../../packages/vibestack/src/emulate/server.ts#L516-L535)*

### `buildWsClosePayload(code?, reason?)`

*Takes optional `code` (`number`) and optional `reason` (`string`); returns `Buffer`.*

- If `code` is missing, returns the result of `Buffer.alloc(0)`.
- Sets `reasonBuf` to `Buffer.from(reason, "utf8")` when `reason`, otherwise `Buffer.alloc(0)`.
- Calls `Buffer.alloc(2 + reasonBuf.byteLength)` (as `out`).
- Calls `out.writeUInt16BE(code, 0)`.
- Calls `reasonBuf.copy(out, 2)`.
- Returns `out`.

*Source: [server.ts:537–544](../../../../../packages/vibestack/src/emulate/server.ts#L537-L544)*

### `acceptWebSocket(req, socket, options?)`

Complete an RFC 6455 WebSocket server handshake and attach a zero-dep frame codec (FIN, continuation, ping/pong, close, caps).

*Takes `req` (`IncomingMessage`), `socket` (`Duplex`), and optional `options` (`AcceptWebSocketOptions`); returns `EmulatorWebSocket`.*

- Sets `rawKey` to `req.headers["sec-websocket-key"]`.
- Sets `key` to `rawKey[0]` when `Array.isArray(rawKey)`, otherwise `rawKey`.
- **If** `key` is missing or false or `!key.trim()`:
  - **If** `socket.destroyed` is missing or false:
    - Calls `socket.write("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n")`.
    - Calls `socket.destroy()`.
  - Throws `Error` (`"Missing Sec-WebSocket-Key header"`).
- Calls `createHash("sha1") .update(`${key.trim()}${WS_ACCEPT_GUID}`, "ascii") .digest("base64")` (as `accept`).
- Sets `lines` to `[ "HTTP/1.1 101 Switching Protocols", "Upgrade: websocket", "Connection: Upgrade", …`.
- **If** `options?.protocol` is not `undefined`:
  - **If** `CRLF_RE.test(options.protocol)`:
    - If `socket.destroyed` is missing or false, calls `socket.destroy()`.
    - Throws `Error`.
  - If `options.protocol`, appends ``Sec-WebSocket-Protocol: ${options.protocol}`` to `lines`.
- **If** `options?.extraHeaders`:
  - **For each `[hKey, hVal]` in `Object.entries(options.extraHeaders)`:**
    - **If** `!hKey.trim()` or `hKey.includes(":")` or `CRLF_RE.test(hKey)` or `CRLF_RE.test(hVal)`:
      - If `socket.destroyed` is missing or false, calls `socket.destroy()`.
      - Throws `Error`.
    - Appends ``${hKey}: ${hVal}`` to `lines`.
- If `"setNoDelay" in socket` and `typeof (socket as { setNoDelay?: (noDelay?: boolean) => unknown }).setNoDelay === "function"`, calls `(socket as { setNoDelay: (noDelay?: boolean) => unknown }).setNoDelay(true)`.
- Calls `socket.write(`${lines.join("\r\n")}\r\n\r\n`)`.
- Calls `Math.max(1, options?.maxFrameBytes ?? DEFAULT_WS_MAX_FRAME_BYTES)` (as `maxFrameBytes`).
- Calls `Math.max(maxFrameBytes, options?.maxBufferBytes ?? DEFAULT_WS_MAX_BUFFER_BYTES)` (as `maxBufferBytes`).
- Sets `open` to `!socket.destroyed`.
- Sets `closedNotified` to `false`.
- Calls `Buffer.alloc(0)` (as `pending`).
- Sets `fragmentOpcode` to `null`.
- Sets `fragmentChunks` to `[]`.
- Sets `fragmentBytes` to `0`.
- Sets `notifyClose` to `(code: number, reason: string): void => { open = false; if (closedNotified) return;…`.
- Sets `writeFrame` to `(opcode: number, payload: Buffer): void => { if (!open || socket.destroyed) return;…`.
- Sets `failClose` to `(code: number, reason: string): void => { if (open && !socket.destroyed) { try { so…`.
- Sets `handle` to `{ get isOpen(): boolean { return open && !socket.destroyed; }, sendText(text: strin…`.
- Sets `dispatchCallback` to `(promiseOrVoid: void | Promise<void>): void => { if (promiseOrVoid && typeof (promi…`.
- Sets `processData` to `(chunk: Buffer): void => { if (!open || chunk.byteLength === 0) return; if (pending…`.
- Calls `socket.on("data", (data: Buffer | string) => { const buf = Buffer.isBuffer(data) ? data…`.
- Calls `socket.once("close", () => notifyClose(1006, ""))`.
- Calls `socket.once("error", (error: Error) => { options?.onError?.(error); notifyClose(1006, e…`.
- **If** `options?.head` and `options.head.byteLength` exceeds `0`:
  - Calls `Buffer.from(options.head)` (as `initialHead`).
  - Calls `queueMicrotask(() => processData(initialHead))`.
- Returns `handle`.

*Source: [server.ts:547–809](../../../../../packages/vibestack/src/emulate/server.ts#L547-L809)*

### `SseHub.connect(res, options?)`

*Takes `res` (`ServerResponse`) and optional `options` (`{ readonly filter?: (envelope: SseEnvelope) => boolean; rea…`).*

- Returns if `res.writableEnded` or `res.destroyed`.
- Sets `client` to `{ res, filter: options?.filter, meta: options?.meta }`.
- Sets `cleanup` to `(): void => { this.#clients.delete(client); }`.
- Calls `res.on("error", () => { cleanup(); if (!res.destroyed) res.destroy(); })`.
- Calls `res.on("close", cleanup)`.
- **Tries the following:**
  - Calls `res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/event-stream; charset=utf-8…`.
  - Calls `res.flushHeaders()`.
  - Calls `res.write(": connected\n\n")`.
  - **If** `options?.replay`:
    - **For each `item` in `options.replay`:**
      - If `res.writableEnded` or `res.destroyed`, exits the loop.
      - If `options.filter` is missing or false or `options.filter(item)`, calls `res.write(formatSseFrame(item))`.
  **On failure:**
    - Calls `cleanup()`.
    - If `res.destroyed` is missing or false, calls `res.destroy()`.
    - Returns.
- Returns if `res.writableEnded` or `res.destroyed`.
- Calls `this.#clients.add(client)`.

*Source: [server.ts:819–865](../../../../../packages/vibestack/src/emulate/server.ts#L819-L865)*

### `SseHub.broadcast(envelope)`

*Takes `envelope` (`SseEnvelope`).*

- Calls `formatSseFrame(envelope)` — Format a single SSE envelope into wire frames. (as `wire`).
- **For each `client` in `[...this.#clients]`:**
  - **If** `client.res.writableEnded` or `client.res.destroyed`:
    - Removes `client` from `this.#clients`.
    - Skips to the next iteration.
  - **If** `client.filter` is missing or false or `client.filter(envelope)`:
    - **Tries the following:**
      - Calls `client.res.write(wire)`.
      **On failure:**
        - Removes `client` from `this.#clients`.
        - Calls `client.res.destroy()`.

*Source: [server.ts:867–883](../../../../../packages/vibestack/src/emulate/server.ts#L867-L883)*

### `SseHub.closeWhere(predicate)`

*Takes `predicate` (`(meta: Readonly<Record<string, string>> | undefined) => boo…`).*

- **For each `client` in `[...this.#clients]`:**
  - If `!predicate(client.meta)`, skips to the next iteration.
  - Removes `client` from `this.#clients`.
  - **If** `client.res.writableEnded` is missing or false and `client.res.destroyed` is missing or false:
    - Tries to call `client.res.end()`; if that fails, calls `client.res.destroy()`.

*Source: [server.ts:885–897](../../../../../packages/vibestack/src/emulate/server.ts#L885-L897)*

### `SseHub.closeAll()`

- **For each `client` in `[...this.#clients]`:**
  - **If** `client.res.writableEnded` is missing or false and `client.res.destroyed` is missing or false:
    - Tries to call `client.res.end()`; if that fails, calls `client.res.destroy()`.
- Calls `this.#clients.clear()`.

*Source: [server.ts:899–910](../../../../../packages/vibestack/src/emulate/server.ts#L899-L910)*

### `matchesPathPrefix(itemPath, filterPath)`

*Takes `itemPath` (`string`) and `filterPath` (`string`); returns `boolean`.*

Returns `true` if `itemPath` is `filterPath`, sets `prefix` to `filterPath` when `filterPath` ends with `"/"`, otherwise ``${filterPath}/``, and returns the result of `itemPath.startsWith(prefix)`.

*Source: [server.ts:913–917](../../../../../packages/vibestack/src/emulate/server.ts#L913-L917)*

### `RequestLog.record(req)`

*Takes `req` (`ParsedRequest`); returns `RecordedRequest`.*

- Sets `entry` to `{ seq: ++this.#seq, at: Date.now(), namespace: req.namespace, method: req.method, p…`.
- **If** `this.#items.length` is at least `this.#capacity`:
  - Updates `this.#items[this.#oldest] = entry`.
  - Updates `this.#oldest = (this.#oldest + 1) % this.#items.length`.
- **Otherwise:**
  - Appends `entry` to `this.#items`.
- Returns `entry`.

*Source: [server.ts:934–952](../../../../../packages/vibestack/src/emulate/server.ts#L934-L952)*

### `RequestLog.list(filter?)`

*Takes optional `filter` (`string | RequestLogFilter`); returns `readonly RecordedRequest[]`.*

If `filter` is missing or false, returns the result of `this.#chronological()`, sets `normalized` to `{ path: filter }` when `filter` is a string, otherwise `filter`, calls `normalized.method?.toUpperCase()` (as `upperMethod`), and returns the result of `this.#chronological((item) => { if (normalized.namespace && item.namespace !== normaliz…`.

*Source: [server.ts:954–964](../../../../../packages/vibestack/src/emulate/server.ts#L954-L964)*

### `RequestLog.clear(namespace?)`

*Takes optional `namespace` (`string`).*

Updates `this.#items = namespace ? this.#chronological((item) => item.namespace !=…`, then updates `this.#oldest = 0`.

*Source: [server.ts:966–969](../../../../../packages/vibestack/src/emulate/server.ts#L966-L969)*

### `RequestLog.#chronological(accept?)`

*Takes optional `accept` (`(item: RecordedRequest) => boolean`); returns `RecordedRequest[]`.*

- If `accept` is missing or false and `this.#oldest` is `0`, returns the result of `this.#items.slice()`.
- Sets `chronological` to `[]`.
- Sets `index` to `this.#oldest`.
- **For let seen = 0; seen < this.#items.length; seen++:**
  - Sets `item` to `this.#items[index]`.
  - If `accept` is missing or false or `accept(item)`, appends `item` to `chronological`.
  - If `++index` is `this.#items.length`, updates `index = 0`.
- Returns `chronological`.

*Source: [server.ts:971–981](../../../../../packages/vibestack/src/emulate/server.ts#L971-L981)*

### `globToRegExp(pattern)`

*Takes `pattern` (`string`); returns `RegExp`.*

- Sets `out` to `"^"`.
- **For let i = 0; i < pattern.length; i += 1:**
  - Sets `ch` to `pattern[i]`.
  - **If** `ch` is "*":
    - **If** `pattern[i + 1]` is "*":
      - **If** `pattern[i + 2]` is "/":
        - Updates `out += "(?:.*/)?"`.
        - Updates `i += 2`.
      - **Otherwise:**
        - Updates `out += ".*"`.
        - Updates `i += 1`.
    - **Otherwise:**
      - Updates `out += "[^/]*"`.
  - **Otherwise:**
    - **If** `ch` is "?":
      - Updates `out += "[^/]"`.
    - **Otherwise:**
      - **If** `/[\\^$+?.()|[\]{}]/.test(ch)`:
        - Updates `out += `\\${ch}``.
      - **Otherwise:**
        - Updates `out += ch`.
- Updates `out += "$"`.
- Returns `new RegExp(out)`.

*Source: [server.ts:984–1010](../../../../../packages/vibestack/src/emulate/server.ts#L984-L1010)*

### `compilePathGlob(pattern)`

*Takes `pattern` (`string`); returns `(pathname: string) => boolean`.*

Returns `() => true` if `pattern` is "*" or `pattern` is "**", returns `(pathname) => pathname === pattern` if `!pattern.includes("*")` and `!pattern.includes("?")`, calls `globToRegExp(pattern)` (as `compiled`), and returns `(pathname) => compiled.test(pathname)`.

*Source: [server.ts:1012–1017](../../../../../packages/vibestack/src/emulate/server.ts#L1012-L1017)*

### `matchesPathGlob(pattern, pathname)`

Match a request pathname against an exact path or glob pattern (`*` single segment, `**` multi-segment, `?` single char).

*Takes `pattern` (`string`) and `pathname` (`string`); returns `boolean`.*

Returns the result of `compilePathGlob(pattern)(pathname)`.

*Source: [server.ts:1020–1022](../../../../../packages/vibestack/src/emulate/server.ts#L1020-L1022)*

### `validateFaultStatus(status)`

*Takes `status` (`number | undefined`); returns `number | undefined`.*

Returns `undefined` if `status` is missing, throws `InvalidFaultError` if `!Number.isInteger(status)` or `status` is below `100` or `status` exceeds `599`, and returns `status`.

*Source: [server.ts:1031–1037](../../../../../packages/vibestack/src/emulate/server.ts#L1031-L1037)*

### `sanitizeHeadersRecord(raw)`

*Takes `raw`; returns `Record<string, string> | undefined`.*

- Calls `asRecord(raw)` — Safe narrow to plain record. (as `rec`).
- Returns `undefined` if `rec` is missing or false.
- Sets `out` to `{}`.
- Sets `count` to `0`.
- **For each `[key, value]` in `Object.entries(rec)`:**
  - Calls `key.toLowerCase()` (as `lower`).
  - If `FORBIDDEN_KEYS` already contains `lower`, skips to the next iteration.
  - **If** `value` is a string:
    - Updates `out[lower] = value`.
    - Updates `count += 1`.
- Returns `count > 0 ? out : undefined`.

*Source: [server.ts:1039–1053](../../../../../packages/vibestack/src/emulate/server.ts#L1039-L1053)*

### `FaultArmory.arm(rule)`

*Takes `rule` (`FaultRuleInput`); returns `FaultRule`.*

- Sets `remaining` to `rule.remaining ?? 1`.
- Calls `validateFaultStatus(rule.status)` (as `status`).
- Calls `sanitizeHeadersRecord(rule.headers)` (as `headers`).
- Sets `normalized` to `{ method: rule.method?.toUpperCase(), path: rule.path, namespace: rule.namespace ? …`.
- If `normalized.remaining` exceeds `0`, appends `{ rule: normalized, matchPath: compilePathGlob(normalized.p…` to `this.#entries`.
- Returns `normalized`.

*Source: [server.ts:1064–1085](../../../../../packages/vibestack/src/emulate/server.ts#L1064-L1085)*

### `FaultArmory.consume(method, pathname, namespace?)`

*Takes `method` (`string`), `pathname` (`string`), and optional `namespace` (`string`); returns `FaultRule | undefined`.*

- Calls `method.toUpperCase()` (as `upper`).
- **For let index = 0; index < this.#entries.length; index += 1:**
  - Sets `entry` to `this.#entries[index]`.
  - Sets `{ rule, matchPath }` to `entry`.
  - **If** `rule.remaining` is at most `0`:
    - Calls `this.#entries.splice(index, 1)`.
    - Updates `index -= 1`.
    - Skips to the next iteration.
  - Sets `methodOk` to `!rule.method || rule.method === upper`.
  - Sets `namespaceOk` to `!rule.namespace || rule.namespace === namespace`.
  - **If** `methodOk` and `namespaceOk` and `matchPath(pathname)`:
    - Updates `rule.remaining -= 1`.
    - If `rule.remaining` is at most `0`, calls `this.#entries.splice(index, 1)`.
    - Returns `rule`.
- Returns `undefined`.

*Source: [server.ts:1087–1106](../../../../../packages/vibestack/src/emulate/server.ts#L1087-L1106)*

### `FaultArmory.list(namespace?)`

*Takes optional `namespace` (`string`); returns `readonly FaultRule[]`.*

Sets `matching` to `namespace ? this.#entries.filter(({ rule }) => !rule.namespace || rule.namespace ==…`, then returns the result of `matching.map(({ rule }) => ({ ...rule, ...(rule.headers ? { headers: { ...rule.headers …`.

*Source: [server.ts:1108–1113](../../../../../packages/vibestack/src/emulate/server.ts#L1108-L1113)*

### `FaultArmory.clear(namespace?, options?)`

*Takes optional `namespace` (`string`) and optional `options` (`{ readonly includeUnscoped?: boolean }`).*

- **If** `namespace` is missing or false:
  - Updates `this.#entries.length = 0`.
  - Returns.
- Sets `includeUnscoped` to `options?.includeUnscoped ?? false`.
- **For let i = this.#entries.length …; i >= 0; i -= 1:**
  - Sets `ruleNs` to `this.#entries[i]!.rule.namespace`.
  - If `ruleNs` is `namespace` or `includeUnscoped` and `ruleNs` is missing, calls `this.#entries.splice(i, 1)`.

*Source: [server.ts:1115–1127](../../../../../packages/vibestack/src/emulate/server.ts#L1115-L1127)*

### `normalizeHeaders(raw)`

*Takes `raw` (`IncomingMessage["headers"]`); returns `Record<string, string>`.*

- Sets `out` to `{}`.
- **For each `[key, value]` in `Object.entries(raw)`:**
  - Calls `key.toLowerCase()` (as `lower`).
  - If `FORBIDDEN_KEYS` already contains `lower`, skips to the next iteration.
  - **If** `value` is a string:
    - Updates `out[lower] = value`.
  - **Otherwise:**
    - If `Array.isArray(value)`, updates `out[lower] = value.join(", ")`.
- Returns `out`.

*Source: [server.ts:1130–1139](../../../../../packages/vibestack/src/emulate/server.ts#L1130-L1139)*

### `stripForbiddenKeys(value)`

*Takes `value`.*

- If `Array.isArray(value)`, returns the result of `value.map((item) => stripForbiddenKeys(item))`.
- Returns `value` if `value` is not an object or `value` is null.
- Sets `clean` to `{}`.
- **For each `[key, entry]` in `Object.entries(value as Record<string, unknown>)`:**
  - If `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
  - Updates `clean[key] = stripForbiddenKeys(entry)`.
- Returns `clean`.

*Source: [server.ts:1141–1150](../../../../../packages/vibestack/src/emulate/server.ts#L1141-L1150)*

### `tryParseJsonHeuristic(raw, options?)`

Parse a JSON-like string payload heuristically, returning the original string on parse failure.

*Takes `raw` (`string`) and optional `options` (`{ readonly forceJson?: boolean; readonly primitives?: boole…`).*

- Calls `raw.trim()` (as `trimmed`).
- Sets `looksJson` to `Boolean(options?.forceJson) || trimmed.startsWith("{") || trimmed.startsWith("[") |…`.
- Returns `raw` if `looksJson` is missing or false.
- **Tries the following:**
  - Calls `JSON.parse(trimmed)` (as `parsed`).
  - Returns `options?.stripForbidden ? stripForbiddenKeys(parsed) : parsed`.
  **On failure:**
    - Returns `raw`.

*Source: [server.ts:1153–1170](../../../../../packages/vibestack/src/emulate/server.ts#L1153-L1170)*

### `parseRawBody(rawBody, contentType)`

*Takes `rawBody` (`string`) and `contentType` (`string`).*

- Returns `undefined` if `rawBody.trim()` is "".
- Calls `contentType.toLowerCase()` (as `lower`).
- **If** `lower.includes("application/x-www-form-urlencoded")`:
  - Sets `form` to `{}`.
  - **For each `[key, value]` in `new URLSearchParams(rawBody)`:**
    - If `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
    - Updates `form[key] = value`.
  - Returns `form`.
- Returns the result of `tryParseJsonHeuristic(rawBody, { forceJson: lower.includes("application/json"), stripFo…` — Parse a JSON-like string payload heuristically, returning the original string on parse failure..

*Source: [server.ts:1172–1187](../../../../../packages/vibestack/src/emulate/server.ts#L1172-L1187)*

### `parseRequest(req, options?)`

Read and parse an incoming Node HTTP request into query, body, namespace, cookies, and merged params.

*Takes `req` (`IncomingMessage`) and optional `options` (`{ readonly maxBodyBytes?: number; readonly defaultNamespace…`); asynchronously returns `Promise<ParsedRequest>`.*

- Sets `maxBodyBytes` to `options?.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES`.
- Sets `defaultNamespace` to `options?.defaultNamespace ?? DEFAULT_NAMESPACE`.
- Sets `url` to `new URL(req.url ?? "/", "http://127.0.0.1")`.
- Sets `query` to `{}`.
- **For each `[key, value]` in `url.searchParams`:**
  - If `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
  - Updates `query[key] = value`.
- Calls `normalizeHeaders(req.headers)` (as `headers`).
- Calls `ownGet(headers, "content-length")` — Safe own-property lookup on plain object dictionaries, preventing prototype chain reads. (as `declaredLength`).
- **If** `declaredLength` is present:
  - Calls `Number(declaredLength)` (as `parsedLength`).
  - Throws `PayloadTooLargeError` (`maxBodyBytes`) if `parsedLength` is a finite number and `parsedLength` exceeds `maxBodyBytes`.
- Calls `parseCookies(ownGet(headers, "cookie"))` — Parse a `Cookie` header into a safe key-value map. (as `cookies`).
- Calls `resolveNamespace(headers, cookies, defaultNamespace)` — Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys. (as `{ namespace, explicit }`).
- Sets `chunks` to `[]`.
- Sets `totalBytes` to `0`.
- **For each `chunk` in `req`:**
  - Sets `buffer` to `chunk` when `Buffer.isBuffer(chunk)`, otherwise `Buffer.from(String(chunk), "utf8")`.
  - Updates `totalBytes += buffer.byteLength`.
  - Throws `PayloadTooLargeError` (`maxBodyBytes`) if `totalBytes` exceeds `maxBodyBytes`.
  - Appends `buffer` to `chunks`.
- Calls `Buffer.concat(chunks)` (as `rawBytes`).
- Calls `rawBytes.toString("utf8")` (as `rawBody`).
- Calls `parseRawBody(rawBody, ownGet(headers, "content-type") ?? "")` (as `body`).
- Calls `asRecord(body)` — Safe narrow to plain record. (as `bodyRecord`).
- Sets `params` to `{ ...query }`.
- **If** `bodyRecord` is present:
  - **For each `[key, value]` in `Object.entries(bodyRecord)`:**
    - If `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
    - Updates `params[key] = value`.
- Returns `{ method: (req.method ?? "GET").toUpperCase(), url, pathname: url.pathname, namespace, ex…`.

*Source: [server.ts:1190–1245](../../../../../packages/vibestack/src/emulate/server.ts#L1190-L1245)*

### `saveJsonAtomic(filePath, data)`

Atomically write JSON to disk using a `0o600` temp file + rename.

*Takes `filePath` (`string`) and `data`.*

- Calls `fs.mkdirSync(path.dirname(filePath), { recursive: true })`.
- Sets `temp` to ``${filePath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp``.
- **Tries the following:**
  - Calls `fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, { encoding: "utf8", mode: …`.
  - Calls `fs.chmodSync(temp, 0o600)`.
  - Calls `fs.renameSync(temp, filePath)`.
  **If `error (cause)` occurs:**
    - Calls `fs.rmSync(temp, { force: true })`.
    - Throws `cause`.

*Source: [server.ts:1248–1259](../../../../../packages/vibestack/src/emulate/server.ts#L1248-L1259)*

### `isPersistedEnvelope(value)`

*Takes `value`; returns `boolean`.*

Calls `asRecord(value)` — Safe narrow to plain record. (as `rec`), then returns `rec !== undefined && rec.__vibestackEmulatorState === 1 && asRecord(rec.namespaces) !== u…`.

*Source: [server.ts:1266–1269](../../../../../packages/vibestack/src/emulate/server.ts#L1266-L1269)*

### `loadNamespacesFromFile(stateFile, defaultNamespace, config)`

*Takes `stateFile` (`string | undefined`), `defaultNamespace` (`string`), and `config` (`EmulatorServerConfig<S>`); returns `Map<string, S>`.*

- Sets `map` to `new Map<string, S>()`.
- **If** `stateFile` is missing or false:
  - Saves `defaultNamespace` in `map`.
  - Returns `map`.
- **If** `fs.existsSync(stateFile)`:
  - Calls `JSON.parse(fs.readFileSync(stateFile, "utf8"))` (as `parsed`).
  - **If** `isPersistedEnvelope(parsed)`:
    - **For each `[ns, raw]` in `Object.entries(parsed.namespaces)`:**
      - If `FORBIDDEN_KEYS` already contains `ns`, skips to the next iteration.
      - Saves `ns` in `map`.
    - If `map` does not contain `defaultNamespace`, saves `defaultNamespace` in `map`.
    - Returns `map`.
  - Throws `Error` if `asRecord(parsed)` is `undefined`.
  - Saves `defaultNamespace` in `map`.
  - Returns `map`.
- Saves `defaultNamespace` in `map`.
- Calls `saveNamespacesToFile(stateFile, map, config.serializeState)`.
- Returns `map`.

*Source: [server.ts:1271–1303](../../../../../packages/vibestack/src/emulate/server.ts#L1271-L1303)*

### `saveNamespacesToFile(stateFile, states, serializeState?)`

*Takes `stateFile` (`string | undefined`), `states` (`ReadonlyMap<string, S>`), and optional `serializeState` (`(state: S) => unknown`).*

- Returns if `stateFile` is missing or false.
- Calls `Object.create(null)` (as `namespaces`).
- **For each `[ns, value]` in `states`:**
  - If `FORBIDDEN_KEYS` already contains `ns`, skips to the next iteration.
  - Updates `namespaces[ns] = serializeState ? serializeState(value) : value`.
- Sets `envelope` to `{ __vibestackEmulatorState: 1, namespaces, }`.
- Calls `saveJsonAtomic(stateFile, envelope)` — Atomically write JSON to disk using a `0o600` temp file + rename..

*Source: [server.ts:1305–1321](../../../../../packages/vibestack/src/emulate/server.ts#L1305-L1321)*

### `armFaultsFromParams(params, faults, explicitNamespace?)`

*Takes `params` (`Readonly<Record<string, unknown>>`), `faults` (`FaultArmory`), and optional `explicitNamespace` (`string`).*

- **If** `asBoolean(params.clear)` is `true`:
  - Calls `faults.clear(sanitizeNamespace(asString(params.namespace)) ?? explicitNamespace)`.
  - Returns.
- Sets `rulesRaw` to `params.rules` when `Array.isArray(params.rules)`, otherwise `[params]`.
- **For each `item` in `rulesRaw`:**
  - Calls `asRecord(item)` — Safe narrow to plain record. (as `rec`).
  - If `rec` is missing or false, skips to the next iteration.
  - Sets `faultPath` to `asString(rec.path) ?? "*"`.
  - Calls `asNumber(rec.delayMs ?? rec.delay_ms)` — Safe narrow to finite number (parsing numeric strings from query/form payloads). (as `delayMs`).
  - Calls `asBoolean(rec.stall)` — Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads). (as `stall`).
  - Calls `asBoolean(rec.dropConnection ?? rec.drop_connection)` — Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads). (as `dropConnection`).
  - Sets `rawStatus` to `undefined`.
  - **If** `rec.status` is present:
    - Calls `asNumber(rec.status)` — Safe narrow to finite number (parsing numeric strings from query/form payloads). (as `parsedStatus`).
    - Throws `InvalidFaultError` if `parsedStatus` is missing.
    - Updates `rawStatus = validateFaultStatus(parsedStatus)`.
  - Sets `status` to `rawStatus ?? (delayMs === undefined && !stall && !dropConnection ? 503 : undefined)`.
  - Calls `sanitizeHeadersRecord(rec.headers)` (as `headers`).
  - Calls `faults.arm({ method: asString(rec.method), path: faultPath, namespace: sanitizeNamespac…`.

*Source: [server.ts:1323–1364](../../../../../packages/vibestack/src/emulate/server.ts#L1323-L1364)*

### `handleSharedControl(parsed, res, config, ctx, peekState, resetNamespaceNoSave, resetAllNoSave, snapshotAll)`

*Takes `parsed` (`ParsedRequest`), `res` (`ServerResponse`), `config` (`EmulatorServerConfig<S>`), `ctx` (`EmulatorContext<S>`), `peekState` (`(ns?: string) => S`), `resetNamespaceNoSave` (`(ns?: string) => void`), `resetAllNoSave` (`() => void`), and `snapshotAll` (`() => Record<string, unknown>`); asynchronously returns `Promise<boolean>`.*

- **If** `parsed.pathname` is "/__control/reset" and `parsed.method` is "POST":
  - Sets `targetNs` to `sanitizeNamespace(asString(parsed.params.namespace)) ?? parsed.explicitNamespace`.
  - **If** `asBoolean(parsed.params.all)` is `true`:
    - Calls `resetAllNoSave()`.
  - **Otherwise:**
    - Sets `scopeNs` to `targetNs ?? ctx.namespace`.
    - Calls `resetNamespaceNoSave(scopeNs)`.
  - Awaits `config.onReset?.(parsed.params, ctx)`.
  - Calls `ctx.save()`.
  - Calls `sendJson(res, 200, { ok: true, reset: true, namespace: asBoolean(parsed.params.all) ? "…` — Write a JSON response with CORS headers..
  - Returns `true`.
- **If** `parsed.pathname` is "/__control/requests" and `parsed.method` is "GET":
  - Sets `queryNs` to `parsed.query.namespace`.
  - Sets `namespaceFilter` to `undefined` when `queryNs` is "*", otherwise `(sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
  - Calls `ctx.requests.list({ path: parsed.query.path, method: parsed.query.method, namespace: na…` (as `requests`).
  - Calls `sendJson(res, 200, { ok: true, requests })` — Write a JSON response with CORS headers..
  - Returns `true`.
- **If** `parsed.pathname` is "/__control/state" and `parsed.method` is "GET":
  - **If** `asBoolean(parsed.query.all)` is `true`:
    - Calls `sendJson(res, 200, { ok: true, namespaces: snapshotAll() })` — Write a JSON response with CORS headers..
    - Returns `true`.
  - Sets `targetNs` to `sanitizeNamespace(parsed.query.namespace) ?? ctx.namespace`.
  - Calls `peekState(targetNs)` (as `state`).
  - Sets `snapshot` to `config.serializeState(state)` when `config.serializeState`, otherwise `state`.
  - Calls `sendJson(res, 200, { ok: true, namespace: targetNs, state: snapshot })` — Write a JSON response with CORS headers..
  - Returns `true`.
- **If** `parsed.pathname` is "/__control/fault" and `parsed.method` is "GET":
  - Sets `queryNs` to `parsed.query.namespace`.
  - Sets `targetNs` to `undefined` when `queryNs` is "*", otherwise `(sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
  - Calls `sendJson(res, 200, { ok: true, armed: ctx.faults.list(targetNs) })` — Write a JSON response with CORS headers..
  - Returns `true`.
- **If** `parsed.pathname` is "/__control/fault" and `parsed.method` is "POST":
  - **Tries the following:**
    - Calls `armFaultsFromParams(parsed.params, ctx.faults, parsed.explicitNamespace)`.
    **If `error (error)` occurs:**
      - **If** `error instanceof InvalidFaultError`:
        - Calls `sendJson(res, 400, { ok: false, error: "invalid_fault", detail: error.message })` — Write a JSON response with CORS headers..
        - Returns `true`.
      - Throws `error`.
  - Calls `asString(parsed.params.namespace)` — Safe narrow to string. (as `paramNs`).
  - Sets `targetNs` to `undefined` when `paramNs` is "*", otherwise `(sanitizeNamespace(paramNs) ?? parsed.explicitNamespa…`.
  - Calls `sendJson(res, 200, { ok: true, armed: ctx.faults.list(targetNs) })` — Write a JSON response with CORS headers..
  - Returns `true`.
- **If** `parsed.pathname` is "/__control/fault" and `parsed.method` is "DELETE":
  - Sets `queryNs` to `parsed.query.namespace ?? asString(parsed.params.namespace)`.
  - Sets `targetNs` to `undefined` when `queryNs` is "*", otherwise `(sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
  - Calls `ctx.faults.clear(targetNs)`.
  - Calls `sendJson(res, 200, { ok: true, cleared: true, armed: ctx.faults.list(targetNs) })` — Write a JSON response with CORS headers..
  - Returns `true`.
- If `config.onControl`, returns the result of `config.onControl(parsed, res, ctx)`.
- Returns `false`.

*Source: [server.ts:1366–1459](../../../../../packages/vibestack/src/emulate/server.ts#L1366-L1459)*

### `buildRequestCorsHeaders(incoming)`

*Takes `incoming` (`IncomingMessage`); returns `Record<string, string>`.*

Sets `reqOrigin` to `incoming.headers.origin`, returns `{ "access-control-allow-origin": reqOrigin, "access-control-allow-credentials": "true", v…` if `reqOrigin` is a string and `reqOrigin.trim()` is not "" and `!CRLF_RE.test(reqOrigin)`, and returns `{}`.

*Source: [server.ts:1461–1471](../../../../../packages/vibestack/src/emulate/server.ts#L1461-L1471)*

### `buildPreflightHeaders(incoming, config)`

*Takes `incoming` (`IncomingMessage`) and `config` (`EmulatorServerConfig<S>`); returns `Readonly<Record<string, string>>`.*

- Sets `pathname` to `new URL(incoming.url ?? "/", "http://127.0.0.1").pathname`.
- Calls `config.preflightHeaders?.(pathname)` (as `customAllowed`).
- Sets `requested` to `incoming.headers["access-control-request-headers"]`.
- Sets `allowHeaders` to `customAllowed` when `customAllowed` is a string and `customAllowed.trim()` is not "", otherwise `…`.
- Sets `headers` to `{ ...CORS_HEADERS, ...buildRequestCorsHeaders(incoming), }`.
- If `allowHeaders`, updates `headers["access-control-allow-headers"] = allowHeaders`.
- Returns `headers`.

*Source: [server.ts:1473–1494](../../../../../packages/vibestack/src/emulate/server.ts#L1473-L1494)*

### `createEmulatorServer(config)`

Create and start a zero-dep stateful loopback HTTP+SSE emulator server with namespace isolation, fault injection, request log, and `/__control/*` plane.

*Takes `config` (`EmulatorServerConfig<S>`); asynchronously returns `Promise<RunningEmulator<S>>`.*

- Calls `safeNamespaceOrDefault(config.options?.defaultNamespace, DEFAULT_NAMESPACE)` (as `defaultNamespace`).
- Sets `stateFile` to `config.options?.stateFile`.
- Sets `maxBodyBytes` to `config.options?.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES`.
- Calls `Math.max(1, Math.floor(config.options?.maxNamespaces ?? DEFAULT_MAX_NAMESPACES))` (as `maxNamespaces`).
- Calls `loadNamespacesFromFile(stateFile, defaultNamespace, config)` (as `states`).
- Sets `sse` to `new SseHub()`.
- Sets `faults` to `new FaultArmory()`.
- Sets `requests` to `new RequestLog(config.options?.maxRequestLog ?? DEFAULT_MAX_REQUEST_LOG)`.
- Sets `pendingTimers` to `new Set<() => void>()`.
- Sets `stopped` to `false`.
- Sets `sleepCancellable` to `(ms: number, res: ServerResponse): Promise<boolean> => new Promise((resolve) => { i…`.
- Sets `putState` to `(safeNs: string, value: S): void => { if (states.has(safeNs)) { states.delete(safeN…`.
- Sets `peekState` to `(ns?: string): S => { const safeNs = safeNamespaceOrDefault(ns, defaultNamespace); …`.
- Sets `getState` to `(ns?: string): S => { const safeNs = safeNamespaceOrDefault(ns, defaultNamespace); …`.
- Sets `setState` to `(next: S, ns?: string): void => { const safeNs = safeNamespaceOrDefault(ns, default…`.
- Sets `save` to `(): void => { saveNamespacesToFile(stateFile, states, config.serializeState); }`.
- Sets `resetNamespaceNoSave` to `(ns?: string): void => { const safeNs = safeNamespaceOrDefault(ns, defaultNamespace…`.
- Sets `reset` to `(ns?: string): void => { resetNamespaceNoSave(ns); save(); }`.
- Sets `resetAllNoSave` to `(): void => { states.clear(); states.set(defaultNamespace, config.createInitial(def…`.
- Sets `listNamespaces` to `(): readonly string[] => [...states.keys()].sort()`.
- Sets `snapshotAll` to `(): Record<string, unknown> => { const out: Record<string, unknown> = Object.create…`.
- Sets `makeContext` to `(namespace: string): EmulatorContext<S> => ({ namespace, getState: (ns = namespace)…`.
- Sets `upgradeSockets` to `new Set<Duplex>()`.
- Calls `http.createServer((incoming, outgoing) => { void (async () => { const scope = config.sc…` (as `server`).
- **If** `config.onUpgrade`:
  - Sets `handleUpgrade` to `config.onUpgrade`.
  - Calls `server.on("upgrade", (incoming, socket, head) => { if (stopped || socket.destroyed) { s…`.
- Sets `requestedPort` to `config.options?.port ?? 0`.
- Sets `host` to `config.options?.host ?? "127.0.0.1"`.
- Reads `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…`.
- Sets `port` to `(server.address() as AddressInfo).port`.
- Sets `origin` to ``http://${host}:${port}``.
- **`stop()`:**
  - Updates `stopped = true`.
  - **For each `cancel` in `[...pendingTimers]`:**
    - Calls `cancel()`.
  - Calls `pendingTimers.clear()`.
  - Calls `sse.closeAll()`.
  - **For each `socket` in `[...upgradeSockets]`:**
    - If `socket.destroyed` is missing or false, calls `socket.destroy()`.
  - Calls `upgradeSockets.clear()`.
  - Reads `new Promise<void>((resolve) => { server.close(() => resolve()); server.closeAllConn…`.

*Source: [server.ts:1497–1754](../../../../../packages/vibestack/src/emulate/server.ts#L1497-L1754)*

### `createEmulatorControlClient(origin, defaultNamespace?, fetchImpl?)`

Create a typed client for `/__control/{reset,requests,state,fault}` on a running emulator server.

*Takes `origin` (`string`), optional `defaultNamespace` (`string`), and optional `fetchImpl` (`typeof fetch`); returns `EmulatorControlClient`.*

- Calls `origin.replace(/\/+$/, "")` (as `baseOrigin`).
- Sets `callControl` to `async ( method: "GET" | "POST" | "DELETE", pathname: string, options?: { readonly b…`.
- **`reset(options)`:**
  - Sets `body` to `{}`.
  - If `options?.all`, updates `body.all = true`.
  - Sets `targetNs` to `options?.namespace ?? defaultNamespace`.
  - If `!options?.all` and `targetNs`, updates `body.namespace = targetNs`.
  - Awaits `callControl("POST", "/__control/reset", { body, namespace: targetNs })`.
- **`requests(filter)`:**
  - Sets `params` to `new URLSearchParams()`.
  - If `filter?.path`, saves `"path"` in `params`.
  - If `filter?.method`, saves `"method"` in `params`.
  - Sets `ns` to `filter.namespace` when `filter?.namespace` is not `undefined`, otherwise `defaultNamespace`.
  - If `ns`, saves `"namespace"` in `params`.
  - Calls `params.toString()` (as `qs`).
  - Awaits `callControl("GET", `/__control/requests${qs ? `?${qs}` : ""}`, { namespace: ns })` (as `data`).
  - Throws `Error` if `!Array.isArray(data.requests)`.
  - Returns `data.requests`.
- **`state(options)`:**
  - Sets `params` to `new URLSearchParams()`.
  - **If** `options?.all`:
    - Saves `"all"` in `params`.
    - Awaits `callControl("GET", `/__control/state?${params.toString()}`)` (as `data`).
    - Returns `data.namespaces`.
  - Sets `ns` to `options?.namespace ?? defaultNamespace`.
  - If `ns`, saves `"namespace"` in `params`.
  - Calls `params.toString()` (as `qs`).
  - Awaits `callControl("GET", `/__control/state${qs ? `?${qs}` : ""}`, { namespace: ns })` (as `data`).
  - Returns `data.state`.
- **`armFault(rule)`:**
  - Sets `body` to `{ rules: rule }` when `Array.isArray(rule)`, otherwise `rule`.
  - Sets `singleNs` to `(rule as FaultRuleInput).namespace` when `!Array.isArray(rule)`, otherwise `undefined`.
  - Awaits `callControl("POST", "/__control/fault", { body, namespace: singleNs ?? defaultNamespace…` (as `data`).
  - Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.
- **`clearFaults(namespace)`:**
  - Sets `ns` to `namespace` when `namespace` is present, otherwise `defaultNamespace`.
  - Sets `qs` to ``?namespace=${encodeURIComponent(ns)}`` when `ns`, otherwise `""`.
  - Awaits `callControl("DELETE", `/__control/fault${qs}`, { namespace: ns })` (as `data`).
  - Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.
- **`listFaults(namespace)`:**
  - Sets `ns` to `namespace` when `namespace` is present, otherwise `defaultNamespace`.
  - Sets `qs` to ``?namespace=${encodeURIComponent(ns)}`` when `ns`, otherwise `""`.
  - Awaits `callControl("GET", `/__control/fault${qs}`, { namespace: ns })` (as `data`).
  - Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.

*Source: [server.ts:1767–1871](../../../../../packages/vibestack/src/emulate/server.ts#L1767-L1871)*
