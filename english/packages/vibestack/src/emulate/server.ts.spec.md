# Module Specification: `server.ts`

- **Source:** `packages/vibestack/src/emulate/server.ts` (TypeScript, rev `453ee756af87`)
- **Coverage:** 81 explained · 1 partial · 0 opaque (82 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `EmulatorOptions` | readonly `port?: number`, readonly `host?: string`, readonly `stateFile?: string`, readonly `defaultNamespace?: string`, readonly `maxBodyBytes?: number`, readonly `maxRequestLog?: number`, readonly `maxNamespaces?: number` — *Intent: Startup configuration shared by stateful loopback HTTP+SSE emulator servers.* | `server.ts:L18-L26` |
| export interface | `RunningEmulator` | readonly `origin: string`, readonly `port: number`, readonly `defaultNamespace: string`, `getState: S`, `setState: void`, `reset: void`, `listNamespaces: readonly string[]`, readonly `sse: SseHub`, readonly `faults: FaultArmory`, readonly `requests: RequestLog`, `stop: Promise<void>` — *Intent: Running loopback HTTP+SSE emulator server handle with namespace-aware state access.* | `server.ts:L29-L41` |
| export interface | `FaultRule` | readonly `method?: string`, readonly `path: string`, readonly `namespace?: string`, readonly `status?: number`, readonly `retryAfter?: number`, readonly `headers?: Readonly<Record<string, string>>`, readonly `body?: unknown`, `remaining: number`, readonly `delayMs?: number`, readonly `stall?: boolean`, readonly `dropConnection?: boolean` — *Intent: Armed fault rule returned by `/__control/fault` and matched against non-control requests.* | `server.ts:L44-L56` |
| export type | `FaultRuleInput` | Omit<FaultRule, "remaining"> & { readonly remaining?: number } — *Intent: Input accepted by {@link FaultArmory.arm}.* | `server.ts:L59` |
| export interface | `RecordedRequest` | readonly `seq: number`, readonly `at: number`, readonly `namespace: string`, readonly `method: string`, readonly `path: string`, readonly `query: Readonly<Record<string, string>>`, readonly `headers: Readonly<Record<string, string>>`, readonly `body: unknown` — *Intent: Recorded wire request held in the emulator's ring buffer for `/__control/requests`.* | `server.ts:L62-L71` |
| export interface | `RequestLogFilter` | readonly `path?: string`, readonly `method?: string`, readonly `namespace?: string` — *Intent: Filter accepted by {@link RequestLog.list}.* | `server.ts:L74-L78` |
| export interface | `ParsedRequest` | readonly `method: string`, readonly `url: URL`, readonly `pathname: string`, readonly `namespace: string`, readonly `explicitNamespace?: string`, readonly `cookies: Readonly<Record<string, string>>`, readonly `query: Readonly<Record<string, string>>`, readonly `headers: Readonly<Record<string, string>>`, readonly `rawBytes: Buffer`, readonly `rawBody: string`, readonly `body: unknown`, readonly `params: Readonly<Record<string, unknown>>` — *Intent: Parsed incoming HTTP request with unified query + body parameter map.* | `server.ts:L81-L94` |
| export interface | `SseEnvelope` | readonly `id?: string`, readonly `event?: string`, readonly `data: unknown`, readonly `channel?: string`, readonly `namespace?: string` — *Intent: Single Server-Sent Event frame dispatched through {@link SseHub}.* | `server.ts:L97-L103` |
| interface | `SseClient` | readonly `res: ServerResponse`, readonly `filter?: (envelope: SseEnvelope) => boolean`, readonly `meta?: Readonly<Record<string, string>>` | `server.ts:L105-L109` |
| export interface | `EmulatorContext` | readonly `namespace: string`, `getState: S`, `setState: void`, `reset: void`, `listNamespaces: readonly string[]`, `save: void`, readonly `sse: SseHub`, readonly `faults: FaultArmory`, readonly `requests: RequestLog` — *Intent: Shared context passed into emulator route and control handlers.* | `server.ts:L112-L122` |
| export interface | `EmulatorServerConfig` | readonly `options?: EmulatorOptions`, readonly `scopeRequest?: (req: IncomingMessage, res: ServerResponse) => false \| { readonly names…`, readonly `createInitial: (namespace: string) => S`, readonly `serializeState?: (state: S) => unknown`, readonly `deserializeState?: (raw: unknown, namespace: string) => S`, readonly `defaultFaultBody?: (fault: FaultRule) => unknown`, readonly `preflightHeaders?: (pathname: string) => string \| undefined`, readonly `onReset?: ( params: Readonly<Record<string, unknown>>, ctx: EmulatorContext<S>, )…`, readonly `onControl?: ( req: ParsedRequest, res: ServerResponse, ctx: EmulatorContext<S>, ) =…`, readonly `onRequest: ( req: ParsedRequest, res: ServerResponse, ctx: EmulatorContext<S>, ) =…`, readonly `onUpgrade?: ( req: IncomingMessage, socket: Duplex, head: Buffer, ctx: EmulatorCont…` — *Intent: Emulator server specification consumed by {@link createEmulatorServer}.* | `server.ts:L125-L156` |
| export class | `PayloadTooLargeError` | extends Error — *Intent: Error raised when an incoming HTTP body exceeds the emulator size limit.* | `server.ts:L185-L190` |
| export interface | `SendSseStreamOptions` | readonly `delayMs?: number`, readonly `doneSentinel?: string \| boolean`, readonly `extraHeaders?: Readonly<Record<string, string>>` — *Intent: Options for {@link sendSseStream}.* | `server.ts:L419-L423` |
| export interface | `AcceptWebSocketOptions` | readonly `maxFrameBytes?: number`, readonly `maxBufferBytes?: number`, readonly `head?: Buffer`, readonly `protocol?: string`, readonly `extraHeaders?: Readonly<Record<string, string>>`, readonly `onText?: (text: string, ws: EmulatorWebSocket) => void \| Promise<void>`, readonly `onBinary?: (data: Buffer, ws: EmulatorWebSocket) => void \| Promise<void>`, readonly `onClose?: (code: number, reason: string) => void`, readonly `onError?: (error: Error) => void` — *Intent: Options for {@link acceptWebSocket}.* | `server.ts:L490-L505` |
| export interface | `EmulatorWebSocket` | `sendText: void`, `sendBinary: void`, `ping: void`, `close: void`, readonly `isOpen: boolean` — *Intent: Server-side RFC 6455 WebSocket handle returned by {@link acceptWebSocket}.* | `server.ts:L508-L514` |
| export class | `SseHub` | readonly `#clients: Set<SseClient>` — *Intent: Fan-out Server-Sent Events hub with optional per-client filters and reconnect replay.* | `server.ts:L812-L911` |
| export class | `RequestLog` | `#seq: number`, `#items: RecordedRequest[]`, `#oldest: number`, readonly `#capacity: number` — *Intent: Fixed-capacity ring buffer capturing non-control wire requests.* | `server.ts:L920-L982` |
| class | `InvalidFaultError` | extends Error | `server.ts:L1024-L1029` |
| interface | `CompiledFaultEntry` | readonly `rule: FaultRule`, readonly `matchPath: (pathname: string) => boolean` | `server.ts:L1055-L1058` |
| export class | `FaultArmory` | readonly `#entries: CompiledFaultEntry[]` — *Intent: Armed HTTP fault rule registry supporting `429 Retry-After`, `503`, custom headers/bodies, latency `delayMs`, stalls, and connection drops.* | `server.ts:L1061-L1128` |
| interface | `PersistedNamespacesEnvelope` | readonly `__vibestackEmulatorState: 1`, readonly `namespaces: Record<string, unknown>` | `server.ts:L1261-L1264` |
| export interface | `EmulatorControlClient` | `reset: Promise<void>`, `requests: Promise<readonly RecordedRequest[]>`, `state: Promise<T>`, `armFault: Promise<readonly FaultRule[]>`, `clearFaults: Promise<readonly FaultRule[]>`, `listFaults: Promise<readonly FaultRule[]>` — *Intent: Typed HTTP client for an emulator's `/__control/*` plane.* | `server.ts:L1757-L1764` |

## Behaviors

### `NAMESPACE_HEADER` (exported value)

- **Author intent (jsdoc):** Header checked first for request-scoped namespace isolation.
- **Contract (declared/inferred):** Returns `"x-vibestack-namespace"`

**Execution sequence:**
1. Sets `NAMESPACE_HEADER` to `"x-vibestack-namespace"`.

<details>
<summary>Details & Provenance (`server.ts:L9`, status: explained)</summary>

- Raw return type: `"x-vibestack-namespace"`
- Source span: `packages/vibestack/src/emulate/server.ts:9-9` (offsets `362..418`, hash `add9f582ac88`)

</details>

### `NAMESPACE_COOKIE` (exported value)

- **Author intent (jsdoc):** Cookie checked as fallback for request-scoped namespace isolation.
- **Contract (declared/inferred):** Returns `"vibestack-ns"`

**Execution sequence:**
1. Sets `NAMESPACE_COOKIE` to `"vibestack-ns"`.

<details>
<summary>Details & Provenance (`server.ts:L12`, status: explained)</summary>

- Raw return type: `"vibestack-ns"`
- Source span: `packages/vibestack/src/emulate/server.ts:12-12` (offsets `494..541`, hash `a59f6449f545`)

</details>

### `DEFAULT_NAMESPACE` (exported value)

- **Author intent (jsdoc):** Default namespace used when neither header nor cookie is present.
- **Contract (declared/inferred):** Returns `"default"`

**Execution sequence:**
1. Sets `DEFAULT_NAMESPACE` to `"default"`.

<details>
<summary>Details & Provenance (`server.ts:L15`, status: explained)</summary>

- Raw return type: `"default"`
- Source span: `packages/vibestack/src/emulate/server.ts:15-15` (offsets `616..659`, hash `1b581c66462b`)

</details>

### `CORS_HEADERS` (exported value)

- **Author intent (jsdoc):** Permissive CORS headers allowing browser/Playwright/workerd clients to reach loopback emulators directly.
- **Contract (declared/inferred):** Returns `Readonly<Record<string, string>>`

**Execution sequence:**
1. Sets `CORS_HEADERS` to `{ "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, P…`.

<details>
<summary>Details & Provenance (`server.ts:L159-L165`, status: explained)</summary>

- Raw return type: `Readonly<Record<string, string>>`
- Source span: `packages/vibestack/src/emulate/server.ts:159-165` (offsets `5506..5938`, hash `06585dbf91fe`)

</details>

### `sanitizeNamespace` (function)

- **Inputs:** `candidate: string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!candidate`:
   1. Returns `undefined`.
2. Stores as `trimmed`: Calls `candidate.trim()`.
3. **If** `!trimmed || FORBIDDEN_KEYS.has(trimmed)`:
   1. Returns `undefined`.
4. Returns `trimmed`.

<details>
<summary>Details & Provenance (`server.ts:L173-L178`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:173-178` (offsets `6159..6395`, hash `9022eeef5641`)

</details>

### `safeNamespaceOrDefault` (function)

- **Inputs:** `candidate: string | undefined`, `defaultNamespace: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `sanitizeNamespace(candidate) ?? defaultNamespace`.

<details>
<summary>Details & Provenance (`server.ts:L180-L182`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/server.ts:180-182` (offsets `6397..6556`, hash `ab48506c87cb`)

</details>

### `ownGet` (exported function)

- **Author intent (jsdoc):** Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.
- **Inputs:** `record: Readonly<Record<string, T>> | undefined`, `key: string | undefined`
- **Contract (declared/inferred):** Returns `T | undefined`

**Execution sequence:**
1. **If** `record === undefined || key === undefined`:
   1. Returns `undefined`.
2. Returns `Object.hasOwn(record, key) ? record[key] : undefined`.

<details>
<summary>Details & Provenance (`server.ts:L193-L196`, status: explained)</summary>

- Raw return type: `T | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:193-196` (offsets `6954..7202`, hash `60524bcb0910`)

</details>

### `pruneRecordCap` (exported function)

- **Author intent (jsdoc):** Evict the oldest keys from a mutable record once its size exceeds `max`.
- **Inputs:** `record: Record<string, unknown>`, `max: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `keys`: Calls `Object.keys(record)`.
2. **If** `keys.length <= max`:
   1. Returns `void`.
3. **Loops (for-of)** over `const key of keys.slice(0, keys.length - max)`:
   1. **[Opaque expression]** `delete record[key]` (`server.ts:L203`).

<details>
<summary>Details & Provenance (`server.ts:L199-L205`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:199-205` (offsets `7284..7524`, hash `8cf723b2fa91`)

</details>

### `asRecord` (exported function)

- **Author intent (jsdoc):** Safe narrow to plain record.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **If** `typeof value !== "object" || value === null || Array.isArray(value)`:
   1. Returns `undefined`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`server.ts:L208-L211`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:208-211` (offsets `7562..7779`, hash `18bc880861b8`)

</details>

### `asString` (exported function)

- **Author intent (jsdoc):** Safe narrow to string.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `typeof value === "string" ? value : undefined`.

<details>
<summary>Details & Provenance (`server.ts:L214-L216`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:214-216` (offsets `7811..7931`, hash `efd5af8b5b72`)

</details>

### `asNumber` (exported function)

- **Author intent (jsdoc):** Safe narrow to finite number (parsing numeric strings from query/form payloads).
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. **If** `typeof value === "number" && Number.isFinite(value)`:
   1. Returns `value`.
2. **If** `typeof value === "string" && value.trim() !== ""`:
   1. Stores as `parsed`: Calls `Number(value)`.
   2. **If** `Number.isFinite(parsed)`:
      1. Returns `parsed`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`server.ts:L219-L226`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:219-226` (offsets `8021..8322`, hash `79965d1b702c`)

</details>

### `asBoolean` (exported function)

- **Author intent (jsdoc):** Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean | undefined`

**Execution sequence:**
1. **If** `typeof value === "boolean"`:
   1. Returns `value`.
2. **If** `value === "true" || value === "1"`:
   1. Returns `true`.
3. **If** `value === "false" || value === "0"`:
   1. Returns `false`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`server.ts:L229-L234`, status: explained)</summary>

- Raw return type: `boolean | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:229-234` (offsets `8421..8665`, hash `dd660b2b8945`)

</details>

### `asStringArray` (exported function)

- **Author intent (jsdoc):** Safe narrow to string array.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **If** `!Array.isArray(value)`:
   1. Returns `undefined`.
2. Sets `out` to `[]`.
3. **Loops (for-of)** over `const item of value`:
   1. **If** `typeof item === "string"`:
      1. Calls `out.push(item)`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`server.ts:L237-L244`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:237-244` (offsets `8703..8947`, hash `77f5320c9860`)

</details>

### `asNumberArray` (exported function)

- **Author intent (jsdoc):** Safe narrow to finite number array (also accepting a single number).
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `number[] | undefined`

**Execution sequence:**
1. Stores as `single`: Calls `asNumber(value)`. *(callee intent: Safe narrow to finite number (parsing numeric strings from query/form payloads).)*
2. **If** `single !== undefined`:
   1. Returns `[single]`.
3. **If** `!Array.isArray(value)`:
   1. Returns `undefined`.
4. Sets `out` to `[]`.
5. **Loops (for-of)** over `const item of value`:
   1. Stores as `num`: Calls `asNumber(item)`. *(callee intent: Safe narrow to finite number (parsing numeric strings from query/form payloads).)*
   2. **If** `num !== undefined`:
      1. Calls `out.push(num)`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`server.ts:L247-L257`, status: explained)</summary>

- Raw return type: `number[] | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:247-257` (offsets `9025..9372`, hash `1e8779d1fd5a`)

</details>

### `randomToken` (exported function)

- **Author intent (jsdoc):** Generate a URL-safe random token with a caller-specified prefix.
- **Inputs:** `prefix: string`, `bytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${prefix}${randomBytes(bytes).toString("base64url")}``.

<details>
<summary>Details & Provenance (`server.ts:L260-L262`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/server.ts:260-262` (offsets `9446..9578`, hash `45a8ced0a099`)

</details>

### `bearerToken` (exported function)

- **Author intent (jsdoc):** Extract a Bearer token from normalized request headers.
- **Inputs:** `headers: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `auth`: Calls `ownGet(headers, "authorization")`. *(callee intent: Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.)*
2. **If** `!auth`:
   1. Returns `undefined`.
3. Stores as `match`: Calls `/^Bearer\s+(\S+)$/i.exec(auth.trim())`.
4. Returns `match?.[1]`.

<details>
<summary>Details & Provenance (`server.ts:L265-L270`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:265-270` (offsets `9643..9893`, hash `ae94b74c83ac`)

</details>

### `verifyPkceS256` (exported function)

- **Author intent (jsdoc):** Verify an OAuth2 PKCE S256 verifier against its base64url challenge using timing-safe comparison.
- **Inputs:** `verifier: string`, `challenge: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `digest`: Calls `Buffer.from(createHash("sha256").update(verifier, "ascii").digest("base64url"), "utf8")`.
2. Stores as `expected`: Calls `Buffer.from(challenge, "utf8")`.
3. **If** `digest.byteLength !== expected.byteLength`:
   1. Returns `false`.
4. Returns result of: Calls `timingSafeEqual(digest, expected)`.

<details>
<summary>Details & Provenance (`server.ts:L273-L278`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/server.ts:273-278` (offsets `10000..10344`, hash `3f599d4f95f0`)

</details>

### `escapeHtml` (exported function)

- **Author intent (jsdoc):** Escape special HTML characters for safe rendering in OAuth consent or status pages.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text .replaceAll("&", "&amp;") .replaceAll("<", "&lt;") .replaceAll(">", "&gt;") .repla…`.

<details>
<summary>Details & Provenance (`server.ts:L281-L288`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/server.ts:281-288` (offsets `10437..10653`, hash `95afdc8ed97a`)

</details>

### `paginateSlice` (exported function)

- **Author intent (jsdoc):** Paginate an array using an opaque base64url offset cursor.
- **Inputs:** `items: readonly T[]`, `cursor: string | undefined`, `limit: number`
- **Contract (declared/inferred):** Returns `{ readonly items: readonly T[]; readonly nextCursor: string; readonly hasMore: boolean; }`

**Execution sequence:**
1. Stores as `safeLimit`: Calls `Math.max(1, Math.min(limit, 200))`.
2. Sets `offset` to `0`.
3. **If** `cursor && cursor.length > 0`:
   1. Stores as `decoded`: Calls `Number(Buffer.from(cursor, "base64url").toString("utf8"))`.
   2. **If** `Number.isInteger(decoded) && decoded >= 0`:
      1. Mutates state: offset = decoded.
4. Stores as `page`: Calls `items.slice(offset, offset + safeLimit)`.
5. Sets `nextOffset` to `offset + page.length`.
6. Sets `hasMore` to `nextOffset < items.length`.
7. Sets `nextCursor` to `hasMore ? Buffer.from(String(nextOffset), "utf8").toString("base64url") : ""`.
8. Returns `{ items: page, nextCursor, hasMore }`.

<details>
<summary>Details & Provenance (`server.ts:L291-L307`, status: explained)</summary>

- Raw return type: `{ readonly items: readonly T[]; readonly nextCursor: string; readonly hasMore: boolean; }`
- Source span: `packages/vibestack/src/emulate/server.ts:291-307` (offsets `10721..11472`, hash `2c3e52589789`)

</details>

### `parseCookies` (exported function)

- **Author intent (jsdoc):** Parse a `Cookie` header into a safe key-value map.
- **Inputs:** `cookieHeader: string | undefined`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `cookies` to `{}`.
2. **If** `!cookieHeader`:
   1. Returns `cookies`.
3. **Loops (for-of)** over `const part of cookieHeader.split(";")`:
   1. Stores as `eq`: Calls `part.indexOf("=")`.
   2. **If** `eq <= 0`:
      1. **[Opaque expression]** `continue;` (`server.ts:L315`).
   3. Stores as `key`: Calls `part.slice(0, eq).trim()`.
   4. **If** `!key || FORBIDDEN_KEYS.has(key)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L317`).
   5. Stores as `rawValue`: Calls `part.slice(eq + 1).trim()`.
   6. **Runs protected scope** with failure handling:
      1. Mutates state: cookies[key] = decodeURIComponent(rawValue).
      **On failure** (`any exception`):
         1. Mutates state: cookies[key] = rawValue.
4. Returns `cookies`.

<details>
<summary>Details & Provenance (`server.ts:L310-L326`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/emulate/server.ts:310-326` (offsets `11532..12089`, hash `dee7a7cbb32f`)

</details>

### `resolveNamespace` (exported function)

- **Author intent (jsdoc):** Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys.
- **Inputs:** `headers: Readonly<Record<string, string>>`, `cookies: Readonly<Record<string, string>>`, `defaultNamespace: string`
- **Contract (declared/inferred):** Returns `{ readonly namespace: string; readonly explicit?: string; }`

**Execution sequence:**
1. Sets `safeDefault` to `sanitizeNamespace(defaultNamespace) ?? DEFAULT_NAMESPACE`.
2. Stores as `fromHeader`: Calls `sanitizeNamespace(ownGet(headers, NAMESPACE_HEADER))`.
3. **If** `fromHeader`:
   1. Returns `{ namespace: fromHeader, explicit: fromHeader }`.
4. Stores as `fromCookie`: Calls `sanitizeNamespace(ownGet(cookies, NAMESPACE_COOKIE))`.
5. **If** `fromCookie`:
   1. Returns `{ namespace: fromCookie, explicit: fromCookie }`.
6. Returns `{ namespace: safeDefault }`.

<details>
<summary>Details & Provenance (`server.ts:L329-L340`, status: explained)</summary>

- Raw return type: `{ readonly namespace: string; readonly explicit?: string; }`
- Source span: `packages/vibestack/src/emulate/server.ts:329-340` (offsets `12237..12881`, hash `00eb34d13778`)

</details>

### `sendJson` (exported function)

- **Author intent (jsdoc):** Write a JSON response with CORS headers.
- **Inputs:** `res: ServerResponse`, `status: number`, `data: unknown`, `extraHeaders?: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
2. Calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": "application/json; charset=utf…`.
3. Calls `res.end(JSON.stringify(data))`.

<details>
<summary>Details & Provenance (`server.ts:L343-L356`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:343-356` (offsets `12931..13289`, hash `cb06f2d07e32`)

</details>

### `sendHtml` (exported function)

- **Author intent (jsdoc):** Write an HTML response with CORS headers.
- **Inputs:** `res: ServerResponse`, `status: number`, `html: string`, `extraHeaders?: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
2. Calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": "text/html; charset=utf-8", ..…`.
3. Calls `res.end(html)`.

<details>
<summary>Details & Provenance (`server.ts:L359-L372`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:359-372` (offsets `13340..13674`, hash `ef24699b2933`)

</details>

### `sendRedirect` (exported function)

- **Author intent (jsdoc):** Write an HTTP redirect response (302 by default) with CORS headers.
- **Inputs:** `res: ServerResponse`, `location: string`, `extraHeaders?: Readonly<Record<string, string>>`, `status: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
2. Calls `res.writeHead(status, { ...CORS_HEADERS, location, ...extraHeaders })`.
3. Calls `res.end()`.

<details>
<summary>Details & Provenance (`server.ts:L375-L384`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:375-384` (offsets `13751..14038`, hash `29fb6232642f`)

</details>

### `sendBytes` (exported function)

- **Author intent (jsdoc):** Write raw binary bytes (e.g. PNG, WAV, protobuf) with CORS headers and exact `content-length`.
- **Inputs:** `res: ServerResponse`, `status: number`, `data: Uint8Array | Buffer`, `contentType: string`, `extraHeaders?: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
2. Sets `buf` to `Buffer.isBuffer(data) ? data : Buffer.from(data.buffer, data.byteOffset, data.byteL…`.
3. Calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": contentType, "content-length":…`.
4. Calls `res.end(buf)`.

<details>
<summary>Details & Provenance (`server.ts:L387-L403`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:387-403` (offsets `14142..14648`, hash `0a291e3639a5`)

</details>

### `formatSseFrame` (exported function)

- **Author intent (jsdoc):** Format a single SSE envelope into wire frames.
- **Inputs:** `envelope: SseEnvelope`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `frame` to `""`.
2. **If** `envelope.id !== undefined`:
   1. Mutates state: frame += `id: ${envelope.id}\n`.
3. **If** `envelope.event !== undefined`:
   1. Mutates state: frame += `event: ${envelope.event}\n`.
4. Sets `payload` to `typeof envelope.data === "string" ? envelope.data : JSON.stringify(envelope.data)`.
5. **Loops (for-of)** over `const line of payload.split(/\r?\n/)`:
   1. Mutates state: frame += `data: ${line}\n`.
6. Mutates state: frame += "\n".
7. Returns `frame`.

<details>
<summary>Details & Provenance (`server.ts:L406-L416`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/server.ts:406-416` (offsets `14704..15145`, hash `951a0ea591ed`)

</details>

### `waitOnResponse` (function)

- **Inputs:** `ms: number`, `res: ServerResponse`
- **Contract (declared/inferred):** Returns `Promise<boolean>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { if (res.writableEnded || res.destroyed) { resolve(false); retu…`.

<details>
<summary>Details & Provenance (`server.ts:L425-L442`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/emulate/server.ts:425-442` (offsets `15365..15849`, hash `c5c2947aec49`)

</details>

### `sendSseStream` (exported function)

- **Author intent (jsdoc):** Write a finite Server-Sent Events stream (`text/event-stream`) with optional inter-chunk delay and terminal sentinel.
- **Inputs:** `res: ServerResponse`, `chunks: Iterable<SseEnvelope> | AsyncIterable<SseEnvelo…`, `options?: SendSseStreamOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
2. Calls `res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/event-stream; charset=utf-8…`.
3. Calls `res.flushHeaders()`.
4. Sets `delayMs` to `options?.delayMs !== undefined && options.delayMs > 0 ? options.delayMs : 0`.
5. **Loops (for-await-of)** over `const chunk of chunks`:
   1. **If** `res.writableEnded || res.destroyed`:
      1. Returns `void`.
   2. **If** `delayMs > 0`:
      1. Stores as `alive`: Awaits `waitOnResponse(delayMs, res)`.
      2. **If** `!alive`:
         1. Returns `void`.
   3. Calls `res.write(formatSseFrame(chunk))`.
6. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
7. Sets `sentinel` to `options?.doneSentinel === true ? "[DONE]" : typeof options?.doneSentinel === "strin…`.
8. **If** `sentinel !== undefined`:
   1. Calls `res.write(formatSseFrame({ data: sentinel }))`.
9. **If** `!res.writableEnded && !res.destroyed`:
   1. Calls `res.end()`.

<details>
<summary>Details & Provenance (`server.ts:L445-L483`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/emulate/server.ts:445-483` (offsets `15976..17138`, hash `caa7d3d565ba`)

</details>

### `encodeWsFrame` (function)

- **Inputs:** `opcode: number`, `payload: Buffer`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. Sets `len` to `payload.byteLength`.
2. Sets `header` to `undefined`.
3. **If** `len < 126`:
   1. Mutates state: header = Buffer.alloc(2).
   2. Mutates state: header[0] = 0x80 | (opcode & 0x0f).
   3. Mutates state: header[1] = len.
   **Otherwise:**
      1. **If** `len < 65_536`:
         1. Mutates state: header = Buffer.alloc(4).
         2. Mutates state: header[0] = 0x80 | (opcode & 0x0f).
         3. Mutates state: header[1] = 126.
         4. Calls `header.writeUInt16BE(len, 2)`.
         **Otherwise:**
            1. Mutates state: header = Buffer.alloc(10).
            2. Mutates state: header[0] = 0x80 | (opcode & 0x0f).
            3. Mutates state: header[1] = 127.
            4. Calls `header.writeBigUInt64BE(BigInt(len), 2)`.
4. Returns result of: Calls `Buffer.concat([header, payload])`.

<details>
<summary>Details & Provenance (`server.ts:L516-L535`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/server.ts:516-535` (offsets `18584..19166`, hash `f5a685c993b4`)

</details>

### `buildWsClosePayload` (function)

- **Inputs:** `code?: number`, `reason?: string`
- **Contract (declared/inferred):** Returns `Buffer`

**Execution sequence:**
1. **If** `code === undefined`:
   1. Returns result of: Calls `Buffer.alloc(0)`.
2. Sets `reasonBuf` to `reason ? Buffer.from(reason, "utf8") : Buffer.alloc(0)`.
3. Stores as `out`: Calls `Buffer.alloc(2 + reasonBuf.byteLength)`.
4. Calls `out.writeUInt16BE(code, 0)`.
5. Calls `reasonBuf.copy(out, 2)`.
6. Returns `out`.

<details>
<summary>Details & Provenance (`server.ts:L537-L544`, status: explained)</summary>

- Raw return type: `Buffer`
- Source span: `packages/vibestack/src/emulate/server.ts:537-544` (offsets `19168..19490`, hash `1b39f4fd04d4`)

</details>

### `acceptWebSocket` (exported function)

- **Author intent (jsdoc):** Complete an RFC 6455 WebSocket server handshake and attach a zero-dep frame codec (FIN, continuation, ping/pong, close, caps).
- **Inputs:** `req: IncomingMessage`, `socket: Duplex`, `options?: AcceptWebSocketOptions`
- **Contract (declared/inferred):** Returns `EmulatorWebSocket`

**Execution sequence:**
1. Sets `rawKey` to `req.headers["sec-websocket-key"]`.
2. Sets `key` to `Array.isArray(rawKey) ? rawKey[0] : rawKey`.
3. **If** `!key || !key.trim()`:
   1. **If** `!socket.destroyed`:
      1. Calls `socket.write("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n")`.
      2. Calls `socket.destroy()`.
   2. **Throws** `new Error("Missing Sec-WebSocket-Key header")`.
4. Stores as `accept`: Calls `createHash("sha1") .update(`${key.trim()}${WS_ACCEPT_GUID}`, "ascii") .digest("base64")`.
5. Sets `lines` to `[ "HTTP/1.1 101 Switching Protocols", "Upgrade: websocket", "Connection: Upgrade", …`.
6. **If** `options?.protocol !== undefined`:
   1. **If** `CRLF_RE.test(options.protocol)`:
      1. **If** `!socket.destroyed`:
         1. Calls `socket.destroy()`.
      2. **Throws** `new Error("Invalid WebSocket protocol: CR/LF characters are not allowed")`.
   2. **If** `options.protocol`:
      1. Calls `lines.push(`Sec-WebSocket-Protocol: ${options.protocol}`)`.
7. **If** `options?.extraHeaders`:
   1. **Loops (for-of)** over `const [hKey, hVal] of Object.entries(options.extraHeaders)`:
      1. **If** `!hKey.trim() || hKey.includes(":") || CRLF_RE.test(hKey) || CRLF_RE.test(hVal)`:
         1. **If** `!socket.destroyed`:
            1. Calls `socket.destroy()`.
         2. **Throws** `new Error("Invalid WebSocket extraHeaders: CR/LF or invalid header name is not …`.
      2. Calls `lines.push(`${hKey}: ${hVal}`)`.
8. **If** `"setNoDelay" in socket && typeof (socket as { setNoDelay?: (noDelay?: boolean) …`:
   1. Calls `(socket as { setNoDelay: (noDelay?: boolean) => unknown }).setNoDelay(true)`.
9. Calls `socket.write(`${lines.join("\r\n")}\r\n\r\n`)`.
10. Stores as `maxFrameBytes`: Calls `Math.max(1, options?.maxFrameBytes ?? DEFAULT_WS_MAX_FRAME_BYTES)`.
11. Stores as `maxBufferBytes`: Calls `Math.max(maxFrameBytes, options?.maxBufferBytes ?? DEFAULT_WS_MAX_BUFFER_BYTES)`.
12. Sets `open` to `!socket.destroyed`.
13. Sets `closedNotified` to `false`.
14. Stores as `pending`: Calls `Buffer.alloc(0)`.
15. Sets `fragmentOpcode` to `null`.
16. Sets `fragmentChunks` to `[]`.
17. Sets `fragmentBytes` to `0`.
18. Sets `notifyClose` to `(code: number, reason: string): void => { open = false; if (closedNotified) return;…`.
19. Sets `writeFrame` to `(opcode: number, payload: Buffer): void => { if (!open || socket.destroyed) return;…`.
20. Sets `failClose` to `(code: number, reason: string): void => { if (open && !socket.destroyed) { try { so…`.
21. Sets `handle` to `{ get isOpen(): boolean { return open && !socket.destroyed; }, sendText(text: strin…`.
22. Sets `dispatchCallback` to `(promiseOrVoid: void | Promise<void>): void => { if (promiseOrVoid && typeof (promi…`.
23. Sets `processData` to `(chunk: Buffer): void => { if (!open || chunk.byteLength === 0) return; if (pending…`.
24. Calls `socket.on("data", (data: Buffer | string) => { const buf = Buffer.isBuffer(data) ? data…`.
25. Calls `socket.once("close", () => notifyClose(1006, ""))`.
26. Calls `socket.once("error", (error: Error) => { options?.onError?.(error); notifyClose(1006, e…`.
27. **If** `options?.head && options.head.byteLength > 0`:
   1. Stores as `initialHead`: Calls `Buffer.from(options.head)`.
   2. Calls `queueMicrotask(() => processData(initialHead))`.
28. Returns `handle`.

<details>
<summary>Details & Provenance (`server.ts:L547-L809`, status: explained)</summary>

- Raw return type: `EmulatorWebSocket`
- Source span: `packages/vibestack/src/emulate/server.ts:547-809` (offsets `19626..28571`, hash `1066df6a6633`)

</details>

### `SseHub.connect` (exported method)

- **Inputs:** `res: ServerResponse`, `options?: { readonly filter?: (envelope: SseEnvelope) => …`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
2. Sets `client` to `{ res, filter: options?.filter, meta: options?.meta }`.
3. Sets `cleanup` to `(): void => { this.#clients.delete(client); }`.
4. Calls `res.on("error", () => { cleanup(); if (!res.destroyed) res.destroy(); })`.
5. Calls `res.on("close", cleanup)`.
6. **Runs protected scope** with failure handling:
   1. Calls `res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/event-stream; charset=utf-8…`.
   2. Calls `res.flushHeaders()`.
   3. Calls `res.write(": connected\n\n")`.
   4. **If** `options?.replay`:
      1. **Loops (for-of)** over `const item of options.replay`:
         1. **If** `res.writableEnded || res.destroyed`:
            1. **[Opaque expression]** `break;` (`server.ts:L851`).
         2. **If** `!options.filter || options.filter(item)`:
            1. Calls `res.write(formatSseFrame(item))`.
   **On failure** (`any exception`):
      1. Calls `cleanup()`.
      2. **If** `!res.destroyed`:
         1. Calls `res.destroy()`.
      3. Returns `void`.
7. **If** `res.writableEnded || res.destroyed`:
   1. Returns `void`.
8. Calls `this.#clients.add(client)`.

<details>
<summary>Details & Provenance (`server.ts:L819-L865`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:819-865` (offsets `28794..30171`, hash `cd58dbea824c`)

</details>

### `SseHub.broadcast` (exported method)

- **Inputs:** `envelope: SseEnvelope`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `wire`: Calls `formatSseFrame(envelope)`. *(callee intent: Format a single SSE envelope into wire frames.)*
2. **Loops (for-of)** over `const client of [...this.#clients]`:
   1. **If** `client.res.writableEnded || client.res.destroyed`:
      1. Mutates state: Removes `client` from `this.#clients`.
      2. **[Opaque expression]** `continue;` (`server.ts:L872`).
   2. **If** `!client.filter || client.filter(envelope)`:
      1. **Runs protected scope** with failure handling:
         1. Calls `client.res.write(wire)`.
         **On failure** (`any exception`):
            1. Mutates state: Removes `client` from `this.#clients`.
            2. Calls `client.res.destroy()`.

<details>
<summary>Details & Provenance (`server.ts:L867-L883`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:867-883` (offsets `30175..30652`, hash `83967a629221`)

</details>

### `SseHub.closeWhere` (exported method)

- **Inputs:** `predicate: (meta: Readonly<Record<string, string>> | undef…`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const client of [...this.#clients]`:
   1. **If** `!predicate(client.meta)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L887`).
   2. Mutates state: Removes `client` from `this.#clients`.
   3. **If** `!client.res.writableEnded && !client.res.destroyed`:
      1. **Runs protected scope** with failure handling:
         1. Calls `client.res.end()`.
         **On failure** (`any exception`):
            1. Calls `client.res.destroy()`.

<details>
<summary>Details & Provenance (`server.ts:L885-L897`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:885-897` (offsets `30656..31062`, hash `a7927e8e22a4`)

</details>

### `SseHub.closeAll` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const client of [...this.#clients]`:
   1. **If** `!client.res.writableEnded && !client.res.destroyed`:
      1. **Runs protected scope** with failure handling:
         1. Calls `client.res.end()`.
         **On failure** (`any exception`):
            1. Calls `client.res.destroy()`.
2. Calls `this.#clients.clear()`.

<details>
<summary>Details & Provenance (`server.ts:L899-L910`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:899-910` (offsets `31066..31342`, hash `957134226596`)

</details>

### `matchesPathPrefix` (function)

- **Inputs:** `itemPath: string`, `filterPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `itemPath === filterPath`:
   1. Returns `true`.
2. Sets `prefix` to `filterPath.endsWith("/") ? filterPath : `${filterPath}/``.
3. Returns result of: Calls `itemPath.startsWith(prefix)`.

<details>
<summary>Details & Provenance (`server.ts:L913-L917`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/server.ts:913-917` (offsets `31346..31580`, hash `16e630e1271b`)

</details>

### `RequestLog.record` (exported method)

- **Inputs:** `req: ParsedRequest`
- **Contract (declared/inferred):** Returns `RecordedRequest`

**Execution sequence:**
1. Sets `entry` to `{ seq: ++this.#seq, at: Date.now(), namespace: req.namespace, method: req.method, p…`.
2. **If** `this.#items.length >= this.#capacity`:
   1. Mutates state: this.#items[this.#oldest] = entry.
   2. Mutates state: this.#oldest = (this.#oldest + 1) % this.#items.length.
   **Otherwise:**
      1. Calls `this.#items.push(entry)`.
3. Returns `entry`.

<details>
<summary>Details & Provenance (`server.ts:L934-L952`, status: explained)</summary>

- Raw return type: `RecordedRequest`
- Source span: `packages/vibestack/src/emulate/server.ts:934-952` (offsets `31944..32460`, hash `18f6d90a7bf9`)

</details>

### `RequestLog.list` (exported method)

- **Inputs:** `filter?: string | RequestLogFilter`
- **Contract (declared/inferred):** Returns `readonly RecordedRequest[]`

**Execution sequence:**
1. **If** `!filter`:
   1. Returns result of: Calls `this.#chronological()`.
2. Sets `normalized` to `typeof filter === "string" ? { path: filter } : filter`.
3. Stores as `upperMethod`: Calls `normalized.method?.toUpperCase()`.
4. Returns result of: Calls `this.#chronological((item) => { if (normalized.namespace && item.namespace !== normaliz…`.

<details>
<summary>Details & Provenance (`server.ts:L954-L964`, status: explained)</summary>

- Raw return type: `readonly RecordedRequest[]`
- Source span: `packages/vibestack/src/emulate/server.ts:954-964` (offsets `32464..33058`, hash `dd5bf08e4421`)

</details>

### `RequestLog.clear` (exported method)

- **Inputs:** `namespace?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.#items = namespace ? this.#chronological((item) => item.namespace !=….
2. Mutates state: this.#oldest = 0.

<details>
<summary>Details & Provenance (`server.ts:L966-L969`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:966-969` (offsets `33062..33217`, hash `06ff8b1faa0c`)

</details>

### `RequestLog.#chronological` (exported method)

- **Inputs:** `accept?: (item: RecordedRequest) => boolean`
- **Contract (declared/inferred):** Returns `RecordedRequest[]`

**Execution sequence:**
1. **If** `!accept && this.#oldest === 0`:
   1. Returns result of: Calls `this.#items.slice()`.
2. Sets `chronological` to `[]`.
3. Sets `index` to `this.#oldest`.
4. **Loops (for)** over `let seen = 0; seen < this.#items.length; seen++`:
   1. Sets `item` to `this.#items[index]`.
   2. **If** `!accept || accept(item)`:
      1. Calls `chronological.push(item)`.
   3. **If** `++index === this.#items.length`:
      1. Mutates state: index = 0.
5. Returns `chronological`.

<details>
<summary>Details & Provenance (`server.ts:L971-L981`, status: explained)</summary>

- Raw return type: `RecordedRequest[]`
- Source span: `packages/vibestack/src/emulate/server.ts:971-981` (offsets `33221..33697`, hash `130733b84c44`)

</details>

### `globToRegExp` (function)

- **Inputs:** `pattern: string`
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `out` to `"^"`.
2. **Loops (for)** over `let i = 0; i < pattern.length; i += 1`:
   1. Sets `ch` to `pattern[i]`.
   2. **If** `ch === "*"`:
      1. **If** `pattern[i + 1] === "*"`:
         1. **If** `pattern[i + 2] === "/"`:
            1. Mutates state: out += "(?:.*/)?".
            2. Mutates state: i += 2.
            **Otherwise:**
               1. Mutates state: out += ".*".
               2. Mutates state: i += 1.
         **Otherwise:**
            1. Mutates state: out += "[^/]*".
      **Otherwise:**
         1. **If** `ch === "?"`:
            1. Mutates state: out += "[^/]".
            **Otherwise:**
               1. **If** `/[\\^$+?.()|[\]{}]/.test(ch)`:
                  1. Mutates state: out += `\\${ch}`.
                  **Otherwise:**
                     1. Mutates state: out += ch.
3. Mutates state: out += "$".
4. Returns `new RegExp(out)`.

<details>
<summary>Details & Provenance (`server.ts:L984-L1010`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/emulate/server.ts:984-1010` (offsets `33701..34303`, hash `501a6dbbf080`)

</details>

### `compilePathGlob` (function)

- **Inputs:** `pattern: string`
- **Contract (declared/inferred):** Returns `(pathname: string) => boolean`

**Execution sequence:**
1. **If** `pattern === "*" || pattern === "**"`:
   1. Returns `() => true`.
2. **If** `!pattern.includes("*") && !pattern.includes("?")`:
   1. Returns `(pathname) => pathname === pattern`.
3. Stores as `compiled`: Calls `globToRegExp(pattern)`.
4. Returns `(pathname) => compiled.test(pathname)`.

<details>
<summary>Details & Provenance (`server.ts:L1012-L1017`, status: explained)</summary>

- Raw return type: `(pathname: string) => boolean`
- Source span: `packages/vibestack/src/emulate/server.ts:1012-1017` (offsets `34305..34632`, hash `ee137ab73970`)

</details>

### `matchesPathGlob` (exported function)

- **Author intent (jsdoc):** Match a request pathname against an exact path or glob pattern (`*` single segment, `**` multi-segment, `?` single char).
- **Inputs:** `pattern: string`, `pathname: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `compilePathGlob(pattern)(pathname)`.

<details>
<summary>Details & Provenance (`server.ts:L1020-L1022`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/server.ts:1020-1022` (offsets `34763..34887`, hash `75ca19871d23`)

</details>

### `validateFaultStatus` (function)

- **Inputs:** `status: number | undefined`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. **If** `status === undefined`:
   1. Returns `undefined`.
2. **If** `!Number.isInteger(status) || status < 100 || status > 599`:
   1. **Throws** `new InvalidFaultError(`Invalid fault HTTP status ${String(status)}: expected in…`.
3. Returns `status`.

<details>
<summary>Details & Provenance (`server.ts:L1031-L1037`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:1031-1037` (offsets `35026..35358`, hash `f8e849cdec89`)

</details>

### `sanitizeHeadersRecord` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `Record<string, string> | undefined`

**Execution sequence:**
1. Stores as `rec`: Calls `asRecord(raw)`. *(callee intent: Safe narrow to plain record.)*
2. **If** `!rec`:
   1. Returns `undefined`.
3. Sets `out` to `{}`.
4. Sets `count` to `0`.
5. **Loops (for-of)** over `const [key, value] of Object.entries(rec)`:
   1. Stores as `lower`: Calls `key.toLowerCase()`.
   2. **If** `FORBIDDEN_KEYS.has(lower)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L1046`).
   3. **If** `typeof value === "string"`:
      1. Mutates state: out[lower] = value.
      2. Mutates state: count += 1.
6. Returns `count > 0 ? out : undefined`.

<details>
<summary>Details & Provenance (`server.ts:L1039-L1053`, status: explained)</summary>

- Raw return type: `Record<string, string> | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:1039-1053` (offsets `35360..35825`, hash `6187bdf79046`)

</details>

### `FaultArmory.arm` (exported method)

- **Inputs:** `rule: FaultRuleInput`
- **Contract (declared/inferred):** Returns `FaultRule`

**Execution sequence:**
1. Sets `remaining` to `rule.remaining ?? 1`.
2. Stores as `status`: Calls `validateFaultStatus(rule.status)`.
3. Stores as `headers`: Calls `sanitizeHeadersRecord(rule.headers)`.
4. Sets `normalized` to `{ method: rule.method?.toUpperCase(), path: rule.path, namespace: rule.namespace ? …`.
5. **If** `normalized.remaining > 0`:
   1. Calls `this.#entries.push({ rule: normalized, matchPath: compilePathGlob(normalized.path) })`.
6. Returns `normalized`.

<details>
<summary>Details & Provenance (`server.ts:L1064-L1085`, status: explained)</summary>

- Raw return type: `FaultRule`
- Source span: `packages/vibestack/src/emulate/server.ts:1064-1085` (offsets `36167..37019`, hash `ed0b425bb015`)

</details>

### `FaultArmory.consume` (exported method)

- **Inputs:** `method: string`, `pathname: string`, `namespace?: string`
- **Contract (declared/inferred):** Returns `FaultRule | undefined`

**Execution sequence:**
1. Stores as `upper`: Calls `method.toUpperCase()`.
2. **Loops (for)** over `let index = 0; index < this.#entries.length; index += 1`:
   1. Sets `entry` to `this.#entries[index]`.
   2. Sets `{ rule, matchPath }` to `entry`.
   3. **If** `rule.remaining <= 0`:
      1. Calls `this.#entries.splice(index, 1)`.
      2. Mutates state: index -= 1.
      3. **[Opaque expression]** `continue;` (`server.ts:L1095`).
   4. Sets `methodOk` to `!rule.method || rule.method === upper`.
   5. Sets `namespaceOk` to `!rule.namespace || rule.namespace === namespace`.
   6. **If** `methodOk && namespaceOk && matchPath(pathname)`:
      1. Mutates state: rule.remaining -= 1.
      2. **If** `rule.remaining <= 0`:
         1. Calls `this.#entries.splice(index, 1)`.
      3. Returns `rule`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`server.ts:L1087-L1106`, status: explained)</summary>

- Raw return type: `FaultRule | undefined`
- Source span: `packages/vibestack/src/emulate/server.ts:1087-1106` (offsets `37023..37772`, hash `a20f9d6eef80`)

</details>

### `FaultArmory.list` (exported method)

- **Inputs:** `namespace?: string`
- **Contract (declared/inferred):** Returns `readonly FaultRule[]`

**Execution sequence:**
1. Sets `matching` to `namespace ? this.#entries.filter(({ rule }) => !rule.namespace || rule.namespace ==…`.
2. Returns result of: Calls `matching.map(({ rule }) => ({ ...rule, ...(rule.headers ? { headers: { ...rule.headers …`.

<details>
<summary>Details & Provenance (`server.ts:L1108-L1113`, status: explained)</summary>

- Raw return type: `readonly FaultRule[]`
- Source span: `packages/vibestack/src/emulate/server.ts:1108-1113` (offsets `37776..38087`, hash `a779003f7260`)

</details>

### `FaultArmory.clear` (exported method)

- **Inputs:** `namespace?: string`, `options?: { readonly includeUnscoped?: boolean }`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!namespace`:
   1. Mutates state: this.#entries.length = 0.
   2. Returns `void`.
2. Sets `includeUnscoped` to `options?.includeUnscoped ?? false`.
3. **Loops (for)** over `let i = this.#entries.length …; i >= 0; i -= 1`:
   1. Sets `ruleNs` to `this.#entries[i]!.rule.namespace`.
   2. **If** `ruleNs === namespace || (includeUnscoped && ruleNs === undefined)`:
      1. Calls `this.#entries.splice(i, 1)`.

<details>
<summary>Details & Provenance (`server.ts:L1115-L1127`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:1115-1127` (offsets `38091..38560`, hash `a666f0d7bd1c`)

</details>

### `normalizeHeaders` (function)

- **Inputs:** `raw: IncomingMessage["headers"]`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. **Loops (for-of)** over `const [key, value] of Object.entries(raw)`:
   1. Stores as `lower`: Calls `key.toLowerCase()`.
   2. **If** `FORBIDDEN_KEYS.has(lower)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L1134`).
   3. **If** `typeof value === "string"`:
      1. Mutates state: out[lower] = value.
      **Otherwise:**
         1. **If** `Array.isArray(value)`:
            1. Mutates state: out[lower] = value.join(", ").
3. Returns `out`.

<details>
<summary>Details & Provenance (`server.ts:L1130-L1139`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/emulate/server.ts:1130-1139` (offsets `38564..38965`, hash `f3ab1f3a4943`)

</details>

### `stripForbiddenKeys` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `Array.isArray(value)`:
   1. Returns result of: Calls `value.map((item) => stripForbiddenKeys(item))`.
2. **If** `typeof value !== "object" || value === null`:
   1. Returns `value`.
3. Sets `clean` to `{}`.
4. **Loops (for-of)** over `const [key, entry] of Object.entries(value as Record<string, unknown>)`:
   1. **If** `FORBIDDEN_KEYS.has(key)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L1146`).
   2. Mutates state: clean[key] = stripForbiddenKeys(entry).
5. Returns `clean`.

<details>
<summary>Details & Provenance (`server.ts:L1141-L1150`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/emulate/server.ts:1141-1150` (offsets `38967..39403`, hash `0aa3f0fe4c71`)

</details>

### `tryParseJsonHeuristic` (exported function)

- **Author intent (jsdoc):** Parse a JSON-like string payload heuristically, returning the original string on parse failure.
- **Inputs:** `raw: string`, `options?: { readonly forceJson?: boolean; readonly primit…`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim()`.
2. Sets `looksJson` to `Boolean(options?.forceJson) || trimmed.startsWith("{") || trimmed.startsWith("[") |…`.
3. **If** `!looksJson`:
   1. Returns `raw`.
4. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(trimmed)`.
   2. Returns `options?.stripForbidden ? stripForbiddenKeys(parsed) : parsed`.
   **On failure** (`any exception`):
      1. Returns `raw`.

<details>
<summary>Details & Provenance (`server.ts:L1153-L1170`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/emulate/server.ts:1153-1170` (offsets `39508..40135`, hash `f78ff8f3806f`)

</details>

### `parseRawBody` (function)

- **Inputs:** `rawBody: string`, `contentType: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `rawBody.trim() === ""`:
   1. Returns `undefined`.
2. Stores as `lower`: Calls `contentType.toLowerCase()`.
3. **If** `lower.includes("application/x-www-form-urlencoded")`:
   1. Sets `form` to `{}`.
   2. **Loops (for-of)** over `const [key, value] of new URLSearchParams(rawBody)`:
      1. **If** `FORBIDDEN_KEYS.has(key)`:
         1. **[Opaque expression]** `continue;` (`server.ts:L1178`).
      2. Mutates state: form[key] = value.
   3. Returns `form`.
4. Returns result of: Calls `tryParseJsonHeuristic(rawBody, { forceJson: lower.includes("application/json"), stripFo…`. *(callee intent: Parse a JSON-like string payload heuristically, returning the original string on parse failure.)*

<details>
<summary>Details & Provenance (`server.ts:L1172-L1187`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/emulate/server.ts:1172-1187` (offsets `40137..40690`, hash `2507a3ff3824`)

</details>

### `parseRequest` (exported function)

- **Author intent (jsdoc):** Read and parse an incoming Node HTTP request into query, body, namespace, cookies, and merged params.
- **Inputs:** `req: IncomingMessage`, `options?: { readonly maxBodyBytes?: number; readonly defa…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ParsedRequest>`

**Execution sequence:**
1. Sets `maxBodyBytes` to `options?.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES`.
2. Sets `defaultNamespace` to `options?.defaultNamespace ?? DEFAULT_NAMESPACE`.
3. Sets `url` to `new URL(req.url ?? "/", "http://127.0.0.1")`.
4. Sets `query` to `{}`.
5. **Loops (for-of)** over `const [key, value] of url.searchParams`:
   1. **If** `FORBIDDEN_KEYS.has(key)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L1199`).
   2. Mutates state: query[key] = value.
6. Stores as `headers`: Calls `normalizeHeaders(req.headers)`.
7. Stores as `declaredLength`: Calls `ownGet(headers, "content-length")`. *(callee intent: Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.)*
8. **If** `declaredLength !== undefined`:
   1. Stores as `parsedLength`: Calls `Number(declaredLength)`.
   2. **If** `Number.isFinite(parsedLength) && parsedLength > maxBodyBytes`:
      1. **Throws** `new PayloadTooLargeError(maxBodyBytes)`.
9. Stores as `cookies`: Calls `parseCookies(ownGet(headers, "cookie"))`. *(callee intent: Parse a `Cookie` header into a safe key-value map.)*
10. Stores as `{ namespace, explicit }`: Calls `resolveNamespace(headers, cookies, defaultNamespace)`. *(callee intent: Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys.)*
11. Sets `chunks` to `[]`.
12. Sets `totalBytes` to `0`.
13. **Loops (for-await-of)** over `const chunk of req`:
   1. Sets `buffer` to `Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), "utf8")`.
   2. Mutates state: totalBytes += buffer.byteLength.
   3. **If** `totalBytes > maxBodyBytes`:
      1. **Throws** `new PayloadTooLargeError(maxBodyBytes)`.
   4. Calls `chunks.push(buffer)`.
14. Stores as `rawBytes`: Calls `Buffer.concat(chunks)`.
15. Stores as `rawBody`: Calls `rawBytes.toString("utf8")`.
16. Stores as `body`: Calls `parseRawBody(rawBody, ownGet(headers, "content-type") ?? "")`.
17. Stores as `bodyRecord`: Calls `asRecord(body)`. *(callee intent: Safe narrow to plain record.)*
18. Sets `params` to `{ ...query }`.
19. **If** `bodyRecord !== undefined`:
   1. **Loops (for-of)** over `const [key, value] of Object.entries(bodyRecord)`:
      1. **If** `FORBIDDEN_KEYS.has(key)`:
         1. **[Opaque expression]** `continue;` (`server.ts:L1227`).
      2. Mutates state: params[key] = value.
20. Returns `{ method: (req.method ?? "GET").toUpperCase(), url, pathname: url.pathname, namespace, ex…`.

<details>
<summary>Details & Provenance (`server.ts:L1190-L1245`, status: explained)</summary>

- Raw return type: `Promise<ParsedRequest>`
- Source span: `packages/vibestack/src/emulate/server.ts:1190-1245` (offsets `40801..42814`, hash `bac617cfb62f`)

</details>

### `saveJsonAtomic` (exported function)

- **Author intent (jsdoc):** Atomically write JSON to disk using a `0o600` temp file + rename.
- **Inputs:** `filePath: string`, `data: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(filePath), { recursive: true })`.
2. Sets `temp` to ``${filePath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp``.
3. **Runs protected scope** with failure handling:
   1. Calls `fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, { encoding: "utf8", mode: …`.
   2. Calls `fs.chmodSync(temp, 0o600)`.
   3. Calls `fs.renameSync(temp, filePath)`.
   **On failure** (`error (cause)`):
      1. Calls `fs.rmSync(temp, { force: true })`.
      2. **Throws** `cause`.

<details>
<summary>Details & Provenance (`server.ts:L1248-L1259`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:1248-1259` (offsets `42889..43360`, hash `c3cf6a4f776f`)

</details>

### `isPersistedEnvelope` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `rec`: Calls `asRecord(value)`. *(callee intent: Safe narrow to plain record.)*
2. Returns `rec !== undefined && rec.__vibestackEmulatorState === 1 && asRecord(rec.namespaces) !== u…`.

<details>
<summary>Details & Provenance (`server.ts:L1266-L1269`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/server.ts:1266-1269` (offsets `43493..43718`, hash `5a524fa94825`)

</details>

### `loadNamespacesFromFile` (function)

- **Inputs:** `stateFile: string | undefined`, `defaultNamespace: string`, `config: EmulatorServerConfig<S>`
- **Contract (declared/inferred):** Returns `Map<string, S>`

**Execution sequence:**
1. Sets `map` to `new Map<string, S>()`.
2. **If** `!stateFile`:
   1. Mutates state: Stores `defaultNamespace` → `config.createInitial(defaultNamespace)` in `map`.
   2. Returns `map`.
3. **If** `fs.existsSync(stateFile)`:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(stateFile, "utf8"))`.
   2. **If** `isPersistedEnvelope(parsed)`:
      1. **Loops (for-of)** over `const [ns, raw] of Object.entries(parsed.namespaces)`:
         1. **If** `FORBIDDEN_KEYS.has(ns)`:
            1. **[Opaque expression]** `continue;` (`server.ts:L1285`).
         2. Mutates state: Stores `ns` → `config.deserializeState ? config.deserializeSta…` in `map`.
      2. **If** `!map.has(defaultNamespace)`:
         1. Mutates state: Stores `defaultNamespace` → `config.createInitial(defaultNamespace)` in `map`.
      3. Returns `map`.
   3. **If** `asRecord(parsed) === undefined`:
      1. **Throws** `new Error(`Invalid emulator state file: ${stateFile}`)`.
   4. Mutates state: Stores `defaultNamespace` → `config.deserializeState ? config.deserializeSta…` in `map`.
   5. Returns `map`.
4. Mutates state: Stores `defaultNamespace` → `config.createInitial(defaultNamespace)` in `map`.
5. Calls `saveNamespacesToFile(stateFile, map, config.serializeState)`.
6. Returns `map`.

<details>
<summary>Details & Provenance (`server.ts:L1271-L1303`, status: explained)</summary>

- Raw return type: `Map<string, S>`
- Source span: `packages/vibestack/src/emulate/server.ts:1271-1303` (offsets `43720..44942`, hash `30fb9d59c9b8`)

</details>

### `saveNamespacesToFile` (function)

- **Inputs:** `stateFile: string | undefined`, `states: ReadonlyMap<string, S>`, `serializeState?: (state: S) => unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!stateFile`:
   1. Returns `void`.
2. Stores as `namespaces`: Calls `Object.create(null)`.
3. **Loops (for-of)** over `const [ns, value] of states`:
   1. **If** `FORBIDDEN_KEYS.has(ns)`:
      1. **[Opaque expression]** `continue;` (`server.ts:L1313`).
   2. Mutates state: namespaces[ns] = serializeState ? serializeState(value) : value.
4. Sets `envelope` to `{ __vibestackEmulatorState: 1, namespaces, }`.
5. Calls `saveJsonAtomic(stateFile, envelope)`. *(callee intent: Atomically write JSON to disk using a `0o600` temp file + rename.)*

<details>
<summary>Details & Provenance (`server.ts:L1305-L1321`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:1305-1321` (offsets `44944..45514`, hash `c04ff3480283`)

</details>

### `armFaultsFromParams` (function)

- **Inputs:** `params: Readonly<Record<string, unknown>>`, `faults: FaultArmory`, `explicitNamespace?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `asBoolean(params.clear) === true`:
   1. Calls `faults.clear(sanitizeNamespace(asString(params.namespace)) ?? explicitNamespace)`.
   2. Returns `void`.
2. Sets `rulesRaw` to `Array.isArray(params.rules) ? params.rules : [params]`.
3. **Loops (for-of)** over `const item of rulesRaw`:
   1. Stores as `rec`: Calls `asRecord(item)`. *(callee intent: Safe narrow to plain record.)*
   2. **If** `!rec`:
      1. **[Opaque expression]** `continue;` (`server.ts:L1335`).
   3. Sets `faultPath` to `asString(rec.path) ?? "*"`.
   4. Stores as `delayMs`: Calls `asNumber(rec.delayMs ?? rec.delay_ms)`. *(callee intent: Safe narrow to finite number (parsing numeric strings from query/form payloads).)*
   5. Stores as `stall`: Calls `asBoolean(rec.stall)`. *(callee intent: Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).)*
   6. Stores as `dropConnection`: Calls `asBoolean(rec.dropConnection ?? rec.drop_connection)`. *(callee intent: Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).)*
   7. Sets `rawStatus` to `undefined`.
   8. **If** `rec.status !== undefined`:
      1. Stores as `parsedStatus`: Calls `asNumber(rec.status)`. *(callee intent: Safe narrow to finite number (parsing numeric strings from query/form payloads).)*
      2. **If** `parsedStatus === undefined`:
         1. **Throws** `new InvalidFaultError(`Invalid fault HTTP status ${String(rec.status)}: expecte…`.
      3. Mutates state: rawStatus = validateFaultStatus(parsedStatus).
   9. Sets `status` to `rawStatus ?? (delayMs === undefined && !stall && !dropConnection ? 503 : undefined)`.
   10. Stores as `headers`: Calls `sanitizeHeadersRecord(rec.headers)`.
   11. Calls `faults.arm({ method: asString(rec.method), path: faultPath, namespace: sanitizeNamespac…`.

<details>
<summary>Details & Provenance (`server.ts:L1323-L1364`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/emulate/server.ts:1323-1364` (offsets `45516..47126`, hash `50561b480144`)

</details>

### `handleSharedControl` (function)

- **Inputs:** `parsed: ParsedRequest`, `res: ServerResponse`, `config: EmulatorServerConfig<S>`, `ctx: EmulatorContext<S>`, `peekState: (ns?: string) => S`, `resetNamespaceNoSave: (ns?: string) => void`, `resetAllNoSave: () => void`, `snapshotAll: () => Record<string, unknown>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `parsed.pathname === "/__control/reset" && parsed.method === "POST"`:
   1. Sets `targetNs` to `sanitizeNamespace(asString(parsed.params.namespace)) ?? parsed.explicitNamespace`.
   2. **If** `asBoolean(parsed.params.all) === true`:
      1. Calls `resetAllNoSave()`.
      **Otherwise:**
         1. Sets `scopeNs` to `targetNs ?? ctx.namespace`.
         2. Calls `resetNamespaceNoSave(scopeNs)`.
   3. Awaits `config.onReset?.(parsed.params, ctx)`.
   4. Calls `ctx.save()`.
   5. Calls `sendJson(res, 200, { ok: true, reset: true, namespace: asBoolean(parsed.params.all) ? "…`. *(callee intent: Write a JSON response with CORS headers.)*
   6. Returns `true`.
2. **If** `parsed.pathname === "/__control/requests" && parsed.method === "GET"`:
   1. Sets `queryNs` to `parsed.query.namespace`.
   2. Sets `namespaceFilter` to `queryNs === "*" ? undefined : (sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
   3. Stores as `requests`: Calls `ctx.requests.list({ path: parsed.query.path, method: parsed.query.method, namespace: na…`.
   4. Calls `sendJson(res, 200, { ok: true, requests })`. *(callee intent: Write a JSON response with CORS headers.)*
   5. Returns `true`.
3. **If** `parsed.pathname === "/__control/state" && parsed.method === "GET"`:
   1. **If** `asBoolean(parsed.query.all) === true`:
      1. Calls `sendJson(res, 200, { ok: true, namespaces: snapshotAll() })`. *(callee intent: Write a JSON response with CORS headers.)*
      2. Returns `true`.
   2. Sets `targetNs` to `sanitizeNamespace(parsed.query.namespace) ?? ctx.namespace`.
   3. Stores as `state`: Calls `peekState(targetNs)`.
   4. Sets `snapshot` to `config.serializeState ? config.serializeState(state) : state`.
   5. Calls `sendJson(res, 200, { ok: true, namespace: targetNs, state: snapshot })`. *(callee intent: Write a JSON response with CORS headers.)*
   6. Returns `true`.
4. **If** `parsed.pathname === "/__control/fault" && parsed.method === "GET"`:
   1. Sets `queryNs` to `parsed.query.namespace`.
   2. Sets `targetNs` to `queryNs === "*" ? undefined : (sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
   3. Calls `sendJson(res, 200, { ok: true, armed: ctx.faults.list(targetNs) })`. *(callee intent: Write a JSON response with CORS headers.)*
   4. Returns `true`.
5. **If** `parsed.pathname === "/__control/fault" && parsed.method === "POST"`:
   1. **Runs protected scope** with failure handling:
      1. Calls `armFaultsFromParams(parsed.params, ctx.faults, parsed.explicitNamespace)`.
      **On failure** (`error (error)`):
         1. **If** `error instanceof InvalidFaultError`:
            1. Calls `sendJson(res, 400, { ok: false, error: "invalid_fault", detail: error.message })`. *(callee intent: Write a JSON response with CORS headers.)*
            2. Returns `true`.
         2. **Throws** `error`.
   2. Stores as `paramNs`: Calls `asString(parsed.params.namespace)`. *(callee intent: Safe narrow to string.)*
   3. Sets `targetNs` to `paramNs === "*" ? undefined : (sanitizeNamespace(paramNs) ?? parsed.explicitNamespa…`.
   4. Calls `sendJson(res, 200, { ok: true, armed: ctx.faults.list(targetNs) })`. *(callee intent: Write a JSON response with CORS headers.)*
   5. Returns `true`.
6. **If** `parsed.pathname === "/__control/fault" && parsed.method === "DELETE"`:
   1. Sets `queryNs` to `parsed.query.namespace ?? asString(parsed.params.namespace)`.
   2. Sets `targetNs` to `queryNs === "*" ? undefined : (sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
   3. Calls `ctx.faults.clear(targetNs)`.
   4. Calls `sendJson(res, 200, { ok: true, cleared: true, armed: ctx.faults.list(targetNs) })`. *(callee intent: Write a JSON response with CORS headers.)*
   5. Returns `true`.
7. **If** `config.onControl`:
   1. Returns result of: Awaits `config.onControl(parsed, res, ctx)`.
8. Returns `false`.

<details>
<summary>Details & Provenance (`server.ts:L1366-L1459`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/emulate/server.ts:1366-1459` (offsets `47128..50573`, hash `3f32c33d7857`)

</details>

### `buildRequestCorsHeaders` (function)

- **Inputs:** `incoming: IncomingMessage`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `reqOrigin` to `incoming.headers.origin`.
2. **If** `typeof reqOrigin === "string" && reqOrigin.trim() !== "" && !CRLF_RE.test(reqOr…`:
   1. Returns `{ "access-control-allow-origin": reqOrigin, "access-control-allow-credentials": "true", v…`.
3. Returns `{}`.

<details>
<summary>Details & Provenance (`server.ts:L1461-L1471`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/emulate/server.ts:1461-1471` (offsets `50575..50958`, hash `5d0cd23408f9`)

</details>

### `buildPreflightHeaders` (function)

- **Inputs:** `incoming: IncomingMessage`, `config: EmulatorServerConfig<S>`
- **Contract (declared/inferred):** Returns `Readonly<Record<string, string>>`

**Execution sequence:**
1. Sets `pathname` to `new URL(incoming.url ?? "/", "http://127.0.0.1").pathname`.
2. Stores as `customAllowed`: Calls `config.preflightHeaders?.(pathname)`.
3. Sets `requested` to `incoming.headers["access-control-request-headers"]`.
4. Sets `allowHeaders` to `typeof customAllowed === "string" && customAllowed.trim() !== "" ? customAllowed : …`.
5. Sets `headers` to `{ ...CORS_HEADERS, ...buildRequestCorsHeaders(incoming), }`.
6. **If** `allowHeaders`:
   1. Mutates state: headers["access-control-allow-headers"] = allowHeaders.
7. Returns `headers`.

<details>
<summary>Details & Provenance (`server.ts:L1473-L1494`, status: explained)</summary>

- Raw return type: `Readonly<Record<string, string>>`
- Source span: `packages/vibestack/src/emulate/server.ts:1473-1494` (offsets `50960..51745`, hash `59fc5db83d31`)

</details>

### `createEmulatorServer` (exported function)

- **Author intent (jsdoc):** Create and start a zero-dep stateful loopback HTTP+SSE emulator server with namespace isolation, fault injection, request log, and `/__control/*` plane.
- **Inputs:** `config: EmulatorServerConfig<S>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<RunningEmulator<S>>`

**Execution sequence:**
1. Stores as `defaultNamespace`: Calls `safeNamespaceOrDefault(config.options?.defaultNamespace, DEFAULT_NAMESPACE)`.
2. Sets `stateFile` to `config.options?.stateFile`.
3. Sets `maxBodyBytes` to `config.options?.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES`.
4. Stores as `maxNamespaces`: Calls `Math.max(1, Math.floor(config.options?.maxNamespaces ?? DEFAULT_MAX_NAMESPACES))`.
5. Stores as `states`: Calls `loadNamespacesFromFile(stateFile, defaultNamespace, config)`.
6. Sets `sse` to `new SseHub()`.
7. Sets `faults` to `new FaultArmory()`.
8. Sets `requests` to `new RequestLog(config.options?.maxRequestLog ?? DEFAULT_MAX_REQUEST_LOG)`.
9. Sets `pendingTimers` to `new Set<() => void>()`.
10. Sets `stopped` to `false`.
11. Sets `sleepCancellable` to `(ms: number, res: ServerResponse): Promise<boolean> => new Promise((resolve) => { i…`.
12. Sets `putState` to `(safeNs: string, value: S): void => { if (states.has(safeNs)) { states.delete(safeN…`.
13. Sets `peekState` to `(ns?: string): S => { const safeNs = safeNamespaceOrDefault(ns, defaultNamespace); …`.
14. Sets `getState` to `(ns?: string): S => { const safeNs = safeNamespaceOrDefault(ns, defaultNamespace); …`.
15. Sets `setState` to `(next: S, ns?: string): void => { const safeNs = safeNamespaceOrDefault(ns, default…`.
16. Sets `save` to `(): void => { saveNamespacesToFile(stateFile, states, config.serializeState); }`.
17. Sets `resetNamespaceNoSave` to `(ns?: string): void => { const safeNs = safeNamespaceOrDefault(ns, defaultNamespace…`.
18. Sets `reset` to `(ns?: string): void => { resetNamespaceNoSave(ns); save(); }`.
19. Sets `resetAllNoSave` to `(): void => { states.clear(); states.set(defaultNamespace, config.createInitial(def…`.
20. Sets `listNamespaces` to `(): readonly string[] => [...states.keys()].sort()`.
21. Sets `snapshotAll` to `(): Record<string, unknown> => { const out: Record<string, unknown> = Object.create…`.
22. Sets `makeContext` to `(namespace: string): EmulatorContext<S> => ({ namespace, getState: (ns = namespace)…`.
23. Sets `upgradeSockets` to `new Set<Duplex>()`.
24. Stores as `server`: Calls `http.createServer((incoming, outgoing) => { void (async () => { const scope = config.sc…`.
25. **If** `config.onUpgrade`:
   1. Sets `handleUpgrade` to `config.onUpgrade`.
   2. Calls `server.on("upgrade", (incoming, socket, head) => { if (stopped || socket.destroyed) { s…`.
26. Sets `requestedPort` to `config.options?.port ?? 0`.
27. Sets `host` to `config.options?.host ?? "127.0.0.1"`.
28. **[Opaque expression]** `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…` (`server.ts:L1719-L1725`).
29. Sets `port` to `(server.address() as AddressInfo).port`.
30. Sets `origin` to ``http://${host}:${port}``.
31. **Implements service methods:**
   **Method** `stop()`:
      1. Mutates state: stopped = true.
      2. **Loops (for-of)** over `const cancel of [...pendingTimers]`:
         1. Calls `cancel()`.
      3. Calls `pendingTimers.clear()`.
      4. Calls `sse.closeAll()`.
      5. **Loops (for-of)** over `const socket of [...upgradeSockets]`:
         1. **If** `!socket.destroyed`:
            1. Calls `socket.destroy()`.
      6. Calls `upgradeSockets.clear()`.
      7. **[Opaque expression]** `new Promise<void>((resolve) => { server.close(() => resolve()); server.closeAllConn…` (`server.ts:L1748-L1751`).

<details>
<summary>Details & Provenance (`server.ts:L1497-L1754`, status: partial)</summary>

- Raw return type: `Promise<RunningEmulator<S>>`
- Source span: `packages/vibestack/src/emulate/server.ts:1497-1754` (offsets `51907..60729`, hash `55085197d6a0`)

</details>

### `createEmulatorControlClient` (exported function)

- **Author intent (jsdoc):** Create a typed client for `/__control/{reset,requests,state,fault}` on a running emulator server.
- **Inputs:** `origin: string`, `defaultNamespace?: string`, `fetchImpl: typeof fetch`
- **Contract (declared/inferred):** Returns `EmulatorControlClient`

**Execution sequence:**
1. Stores as `baseOrigin`: Calls `origin.replace(/\/+$/, "")`.
2. Sets `callControl` to `async ( method: "GET" | "POST" | "DELETE", pathname: string, options?: { readonly b…`.
3. **Implements service methods:**
   **Method** `reset(options)`:
      1. Sets `body` to `{}`.
      2. **If** `options?.all`:
         1. Mutates state: body.all = true.
      3. Sets `targetNs` to `options?.namespace ?? defaultNamespace`.
      4. **If** `!options?.all && targetNs`:
         1. Mutates state: body.namespace = targetNs.
      5. Awaits `callControl("POST", "/__control/reset", { body, namespace: targetNs })`.
   **Method** `requests(filter)`:
      1. Sets `params` to `new URLSearchParams()`.
      2. **If** `filter?.path`:
         1. Mutates state: Stores `"path"` → `filter.path` in `params`.
      3. **If** `filter?.method`:
         1. Mutates state: Stores `"method"` → `filter.method` in `params`.
      4. Sets `ns` to `filter?.namespace !== undefined ? filter.namespace : defaultNamespace`.
      5. **If** `ns`:
         1. Mutates state: Stores `"namespace"` → `ns` in `params`.
      6. Stores as `qs`: Calls `params.toString()`.
      7. Stores as `data`: Awaits `callControl("GET", `/__control/requests${qs ? `?${qs}` : ""}`, { namespace: ns })`.
      8. **If** `!Array.isArray(data.requests)`:
         1. **Throws** `new Error("Emulator control GET /__control/requests returned invalid payload")`.
      9. Returns `data.requests`.
   **Method** `state(options)`:
      1. Sets `params` to `new URLSearchParams()`.
      2. **If** `options?.all`:
         1. Mutates state: Stores `"all"` → `"true"` in `params`.
         2. Stores as `data`: Awaits `callControl("GET", `/__control/state?${params.toString()}`)`.
         3. Returns `data.namespaces`.
      3. Sets `ns` to `options?.namespace ?? defaultNamespace`.
      4. **If** `ns`:
         1. Mutates state: Stores `"namespace"` → `ns` in `params`.
      5. Stores as `qs`: Calls `params.toString()`.
      6. Stores as `data`: Awaits `callControl("GET", `/__control/state${qs ? `?${qs}` : ""}`, { namespace: ns })`.
      7. Returns `data.state`.
   **Method** `armFault(rule)`:
      1. Sets `body` to `Array.isArray(rule) ? { rules: rule } : rule`.
      2. Sets `singleNs` to `!Array.isArray(rule) ? (rule as FaultRuleInput).namespace : undefined`.
      3. Stores as `data`: Awaits `callControl("POST", "/__control/fault", { body, namespace: singleNs ?? defaultNamespace…`.
      4. Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.
   **Method** `clearFaults(namespace)`:
      1. Sets `ns` to `namespace !== undefined ? namespace : defaultNamespace`.
      2. Sets `qs` to `ns ? `?namespace=${encodeURIComponent(ns)}` : ""`.
      3. Stores as `data`: Awaits `callControl("DELETE", `/__control/fault${qs}`, { namespace: ns })`.
      4. Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.
   **Method** `listFaults(namespace)`:
      1. Sets `ns` to `namespace !== undefined ? namespace : defaultNamespace`.
      2. Sets `qs` to `ns ? `?namespace=${encodeURIComponent(ns)}` : ""`.
      3. Stores as `data`: Awaits `callControl("GET", `/__control/fault${qs}`, { namespace: ns })`.
      4. Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.

<details>
<summary>Details & Provenance (`server.ts:L1767-L1871`, status: explained)</summary>

- Raw return type: `EmulatorControlClient`
- Source span: `packages/vibestack/src/emulate/server.ts:1767-1871` (offsets `61437..66006`, hash `2b30c6a381e2`)

</details>
