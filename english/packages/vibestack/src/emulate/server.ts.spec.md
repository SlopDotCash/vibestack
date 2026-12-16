# server.ts

*Source: [packages/vibestack/src/emulate/server.ts](../../../../../packages/vibestack/src/emulate/server.ts) · TypeScript · rev `453ee756af87`*

## Data Shapes & Contracts

### `EmulatorOptions` *(Data Shape)* · [server.ts:18–26](../../../../../packages/vibestack/src/emulate/server.ts#L18-L26)

Startup configuration shared by stateful loopback HTTP+SSE emulator servers.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **port** | number | optional, read-only |
| **host** | text | optional, read-only |
| **stateFile** | text | optional, read-only |
| **defaultNamespace** | text | optional, read-only |
| **maxBodyBytes** | number | optional, read-only |
| **maxRequestLog** | number | optional, read-only |
| **maxNamespaces** | number | optional, read-only |

### `RunningEmulator` *(Data Shape)* · [server.ts:29–41](../../../../../packages/vibestack/src/emulate/server.ts#L29-L41)

Running loopback HTTP+SSE emulator server handle with namespace-aware state access.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **origin** | text | required, read-only |
| **port** | number | required, read-only |
| **defaultNamespace** | text | required, read-only |
| **getState** | `S` | required |
| **setState** | nothing | required |
| **reset** | nothing | required |
| **listNamespaces** | list of text | required |
| **sse** | `SseHub` | required, read-only |
| **faults** | `FaultArmory` | required, read-only |
| **requests** | `RequestLog` | required, read-only |
| **stop** | async completion | required |

### `FaultRule` *(Data Shape)* · [server.ts:44–56](../../../../../packages/vibestack/src/emulate/server.ts#L44-L56)

Armed fault rule returned by `/__control/fault` and matched against non-control requests.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **method** | text | optional, read-only |
| **path** | text | required, read-only |
| **namespace** | text | optional, read-only |
| **status** | number | optional, read-only |
| **retryAfter** | number | optional, read-only |
| **headers** | `Readonly<Record<string, string>>` | optional, read-only |
| **body** | any value | optional, read-only |
| **remaining** | number | required |
| **delayMs** | number | optional, read-only |
| **stall** | yes/no flag | optional, read-only |
| **dropConnection** | yes/no flag | optional, read-only |

### `RecordedRequest` *(Data Shape)* · [server.ts:62–71](../../../../../packages/vibestack/src/emulate/server.ts#L62-L71)

Recorded wire request held in the emulator's ring buffer for `/__control/requests`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **seq** | number | required, read-only |
| **at** | number | required, read-only |
| **namespace** | text | required, read-only |
| **method** | text | required, read-only |
| **path** | text | required, read-only |
| **query** | `Readonly<Record<string, string>>` | required, read-only |
| **headers** | `Readonly<Record<string, string>>` | required, read-only |
| **body** | any value | required, read-only |

### `RequestLogFilter` *(Data Shape)* · [server.ts:74–78](../../../../../packages/vibestack/src/emulate/server.ts#L74-L78)

Filter accepted by {@link RequestLog.list}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | optional, read-only |
| **method** | text | optional, read-only |
| **namespace** | text | optional, read-only |

### `ParsedRequest` *(Data Shape)* · [server.ts:81–94](../../../../../packages/vibestack/src/emulate/server.ts#L81-L94)

Parsed incoming HTTP request with unified query + body parameter map.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **method** | text | required, read-only |
| **url** | `URL` | required, read-only |
| **pathname** | text | required, read-only |
| **namespace** | text | required, read-only |
| **explicitNamespace** | text | optional, read-only |
| **cookies** | `Readonly<Record<string, string>>` | required, read-only |
| **query** | `Readonly<Record<string, string>>` | required, read-only |
| **headers** | `Readonly<Record<string, string>>` | required, read-only |
| **rawBytes** | `Buffer` | required, read-only |
| **rawBody** | text | required, read-only |
| **body** | any value | required, read-only |
| **params** | `Readonly<Record<string, unknown>>` | required, read-only |

### `SseEnvelope` *(Data Shape)* · [server.ts:97–103](../../../../../packages/vibestack/src/emulate/server.ts#L97-L103)

Single Server-Sent Event frame dispatched through {@link SseHub}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | optional, read-only |
| **event** | text | optional, read-only |
| **data** | any value | required, read-only |
| **channel** | text | optional, read-only |
| **namespace** | text | optional, read-only |

### `SseClient` *(Data Shape)* · [server.ts:105–109](../../../../../packages/vibestack/src/emulate/server.ts#L105-L109)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **res** | `ServerResponse` | required, read-only |
| **filter** | function returning yes/no flag | optional, read-only |
| **meta** | `Readonly<Record<string, string>>` | optional, read-only |

### `EmulatorContext` *(Data Shape)* · [server.ts:112–122](../../../../../packages/vibestack/src/emulate/server.ts#L112-L122)

Shared context passed into emulator route and control handlers.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **namespace** | text | required, read-only |
| **getState** | `S` | required |
| **setState** | nothing | required |
| **reset** | nothing | required |
| **listNamespaces** | list of text | required |
| **save** | nothing | required |
| **sse** | `SseHub` | required, read-only |
| **faults** | `FaultArmory` | required, read-only |
| **requests** | `RequestLog` | required, read-only |

### `EmulatorServerConfig` *(Data Shape)* · [server.ts:125–156](../../../../../packages/vibestack/src/emulate/server.ts#L125-L156)

Emulator server specification consumed by {@link createEmulatorServer}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **options** | `EmulatorOptions` | optional, read-only |
| **scopeRequest** | function returning `false \| { readonly names…` | optional, read-only |
| **createInitial** | function returning `S` | required, read-only |
| **serializeState** | function returning any value | optional, read-only |
| **deserializeState** | function returning `S` | optional, read-only |
| **defaultFaultBody** | function returning any value | optional, read-only |
| **preflightHeaders** | optional function returning text | optional, read-only |
| **onReset** | `( params: Readonly<Record<string, unknown>>, ctx: EmulatorContext<S>, )…` | optional, read-only |
| **onControl** | `( req: ParsedRequest, res: ServerResponse, ctx: EmulatorContext<S>, ) =…` | optional, read-only |
| **onRequest** | `( req: ParsedRequest, res: ServerResponse, ctx: EmulatorContext<S>, ) =…` | required, read-only |
| **onUpgrade** | `( req: IncomingMessage, socket: Duplex, head: Buffer, ctx: EmulatorCont…` | optional, read-only |

### `SendSseStreamOptions` *(Data Shape)* · [server.ts:419–423](../../../../../packages/vibestack/src/emulate/server.ts#L419-L423)

Options for {@link sendSseStream}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **delayMs** | number | optional, read-only |
| **doneSentinel** | text or yes/no flag | optional, read-only |
| **extraHeaders** | `Readonly<Record<string, string>>` | optional, read-only |

### `AcceptWebSocketOptions` *(Data Shape)* · [server.ts:490–505](../../../../../packages/vibestack/src/emulate/server.ts#L490-L505)

Options for {@link acceptWebSocket}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **maxFrameBytes** | number | optional, read-only |
| **maxBufferBytes** | number | optional, read-only |
| **head** | `Buffer` | optional, read-only |
| **protocol** | text | optional, read-only |
| **extraHeaders** | `Readonly<Record<string, string>>` | optional, read-only |
| **onText** | function returning nothing or async completion | optional, read-only |
| **onBinary** | function returning nothing or async completion | optional, read-only |
| **onClose** | function returning nothing | optional, read-only |
| **onError** | function returning nothing | optional, read-only |

### `EmulatorWebSocket` *(Data Shape)* · [server.ts:508–514](../../../../../packages/vibestack/src/emulate/server.ts#L508-L514)

Server-side RFC 6455 WebSocket handle returned by {@link acceptWebSocket}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sendText** | nothing | required |
| **sendBinary** | nothing | required |
| **ping** | nothing | required |
| **close** | nothing | required |
| **isOpen** | yes/no flag | required, read-only |

### `SseHub` *(Class)* · [server.ts:812–911](../../../../../packages/vibestack/src/emulate/server.ts#L812-L911)

Fan-out Server-Sent Events hub with optional per-client filters and reconnect replay.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **#clients** | set of `SseClient` | required, read-only |

### `RequestLog` *(Class)* · [server.ts:920–982](../../../../../packages/vibestack/src/emulate/server.ts#L920-L982)

Fixed-capacity ring buffer capturing non-control wire requests.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **#seq** | number | required |
| **#items** | list of `RecordedRequest` | required |
| **#oldest** | number | required |
| **#capacity** | number | required, read-only |

### `CompiledFaultEntry` *(Data Shape)* · [server.ts:1055–1058](../../../../../packages/vibestack/src/emulate/server.ts#L1055-L1058)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rule** | `FaultRule` | required, read-only |
| **matchPath** | function returning yes/no flag | required, read-only |

### `FaultArmory` *(Class)* · [server.ts:1061–1128](../../../../../packages/vibestack/src/emulate/server.ts#L1061-L1128)

Armed HTTP fault rule registry supporting `429 Retry-After`, `503`, custom headers/bodies, latency `delayMs`, stalls, and connection drops.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **#entries** | list of `CompiledFaultEntry` | required, read-only |

### `PersistedNamespacesEnvelope` *(Data Shape)* · [server.ts:1261–1264](../../../../../packages/vibestack/src/emulate/server.ts#L1261-L1264)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **__vibestackEmulatorState** | `1` | required, read-only |
| **namespaces** | map from text to any value | required, read-only |

### `EmulatorControlClient` *(Data Shape)* · [server.ts:1757–1764](../../../../../packages/vibestack/src/emulate/server.ts#L1757-L1764)

Typed HTTP client for an emulator's `/__control/*` plane.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **reset** | async completion | required |
| **requests** | async list of `RecordedRequest` | required |
| **state** | async `T` | required |
| **armFault** | async list of `FaultRule` | required |
| **clearFaults** | async list of `FaultRule` | required |
| **listFaults** | async list of `FaultRule` | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`FaultRuleInput`** | type | Input accepted by {@link FaultArmory.arm}. (`Omit<FaultRule, "remaining"> & { readonly remaining?: number }`) | [server.ts:59](../../../../../packages/vibestack/src/emulate/server.ts#L59) |
| **`PayloadTooLargeError`** | class | Error raised when an incoming HTTP body exceeds the emulator size limit. (`extends Error`) | [server.ts:185–190](../../../../../packages/vibestack/src/emulate/server.ts#L185-L190) |
| **`InvalidFaultError`** | class | `extends Error` | [server.ts:1024–1029](../../../../../packages/vibestack/src/emulate/server.ts#L1024-L1029) |

## Behavior

### `NAMESPACE_HEADER`

Header checked first for request-scoped namespace isolation.

*Returns `"x-vibestack-namespace"`.*

Sets the namespace header (`NAMESPACE_HEADER`) to "x-vibestack-namespace".

*Source: [server.ts:9](../../../../../packages/vibestack/src/emulate/server.ts#L9)*

### `NAMESPACE_COOKIE`

Cookie checked as fallback for request-scoped namespace isolation.

*Returns `"vibestack-ns"`.*

Sets the namespace cookie (`NAMESPACE_COOKIE`) to "vibestack-ns".

*Source: [server.ts:12](../../../../../packages/vibestack/src/emulate/server.ts#L12)*

### `DEFAULT_NAMESPACE`

Default namespace used when neither header nor cookie is present.

*Returns `"default"`.*

Sets the default namespace (`DEFAULT_NAMESPACE`) to "default".

*Source: [server.ts:15](../../../../../packages/vibestack/src/emulate/server.ts#L15)*

### `CORS_HEADERS`

Permissive CORS headers allowing browser/Playwright/workerd clients to reach loopback emulators directly.

| Key | Value |
| :--- | :--- |
| `access-control-allow-origin` | "*" |
| `access-control-allow-methods` | "GET, POST, PUT, PATCH, DELETE, OPTIONS" |
| `access-control-allow-headers` | "Authorization, Content-Type, Idempotency-Key, If-Match, X-Vibestac… |
| `access-control-expose-headers` | "Retry-After, Content-Type, ETag, X-Vibestack-Namespace" |

*Source: [server.ts:159–165](../../../../../packages/vibestack/src/emulate/server.ts#L159-L165)*

### `sanitizeNamespace(candidate)`

*Takes `candidate` (optional text); returns optional text.*

Returns nothing (`undefined`) if the candidate is missing, trims whitespace from `candidate`, and returns nothing (`undefined`) when the trimmed is missing or the forbidden keys (`FORBIDDEN_KEYS`) already contains the trimmed, otherwise returns the trimmed.

*Source: [server.ts:173–178](../../../../../packages/vibestack/src/emulate/server.ts#L173-L178)*

### `safeNamespaceOrDefault(candidate, defaultNamespace)`

*Takes `candidate` (optional text) and `defaultNamespace` (text); returns text.*

Returns `sanitizeNamespace(candidate)` (falling back to the default namespace).

*Source: [server.ts:180–182](../../../../../packages/vibestack/src/emulate/server.ts#L180-L182)*

### `ownGet(record, key)`

Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.

*Takes `record` (optional `Readonly<Record<string, T>>`) and `key` (optional text); returns optional `T`.*

Returns nothing (`undefined`) when the record is missing or the key is missing, otherwise returns `Object.hasOwn(record, key) ? record[key] : undefined`.

*Source: [server.ts:193–196](../../../../../packages/vibestack/src/emulate/server.ts#L193-L196)*

### `pruneRecordCap(record, max)`

Evict the oldest keys from a mutable record once its size exceeds `max`.

*Takes `record` (map from text to any value) and `max` (number).*

- Lists the keys of `record`.
- Returns if the keys' length is at most the maximum.
- Walks through each key in `keys.slice(0, keys.length - max)`:
  - Reads `delete record[key]`.

*Source: [server.ts:199–205](../../../../../packages/vibestack/src/emulate/server.ts#L199-L205)*

### `asRecord(value)`

Safe narrow to plain record.

*Takes `value`; returns optional map from text to any value.*

Returns nothing (`undefined`) when the value is not an object or the value is not set or the value is an array, otherwise returns the value.

*Source: [server.ts:208–211](../../../../../packages/vibestack/src/emulate/server.ts#L208-L211)*

### `asString(value)`

Safe narrow to string.

*Takes `value`; returns optional text.*

Returns whether `typeof value` is `"string" ? value : undefined`.

*Source: [server.ts:214–216](../../../../../packages/vibestack/src/emulate/server.ts#L214-L216)*

### `asNumber(value)`

Safe narrow to finite number (parsing numeric strings from query/form payloads).

*Takes `value`; returns optional number.*

```mermaid
flowchart TD
    s1(["asNumber"])
    s2{"the value is a number and the value is fini…?"}
    s1 --> s2
    s3["Return value"]
    s2 -- "Yes" --> s3
    s4{"the value is a string and value.trim() is n…?"}
    s2 --> s4
    s5["Number(value)"]
    s4 -- "Yes" --> s5
    s6(["Return undefined"])
    s4 --> s6
```

- Returns the value if the value is a number and the value is finite.
- When the value is a string and `value.trim()` is not "":
  - Parses the value as a number.
  - Returns the parsed if the parsed is finite.
- Returns nothing (`undefined`).

*Source: [server.ts:219–226](../../../../../packages/vibestack/src/emulate/server.ts#L219-L226)*

### `asBoolean(value)`

Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).

*Takes `value`; returns optional yes/no flag.*

```mermaid
flowchart TD
    s1(["asBoolean"])
    s2{"the value is a boolean?"}
    s1 --> s2
    s3["Return value"]
    s2 -- "Yes" --> s3
    s4{"the value is true or the value is 1?"}
    s2 --> s4
    s5["Return true"]
    s4 -- "Yes" --> s5
    s6{"the value is false or the value is 0?"}
    s4 --> s6
    s7["Return false"]
    s6 -- "Yes" --> s7
    s8(["Return undefined"])
    s6 --> s8
```

Returns the value if the value is a boolean, returns true if the value is "true" or the value is "1", and returns false when the value is "false" or the value is "0", otherwise returns nothing (`undefined`).

*Source: [server.ts:229–234](../../../../../packages/vibestack/src/emulate/server.ts#L229-L234)*

### `asStringArray(value)`

Safe narrow to string array.

*Takes `value`; returns optional list of text.*

```mermaid
flowchart TD
    s1(["asStringArray"])
    s2{"the value is not an array?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set out"]
    s2 --> s4
    s5["For each item in value"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Returns nothing (`undefined`) if the value is not an array.
- Sets the out to an empty list.
- Walks through each item in the value:
  - If the item is a string, appends the item to the out.
- Returns the out.

*Source: [server.ts:237–244](../../../../../packages/vibestack/src/emulate/server.ts#L237-L244)*

### `asNumberArray(value)`

Safe narrow to finite number array (also accepting a single number).

*Takes `value`; returns optional list of number.*

```mermaid
flowchart TD
    s1(["asNumberArray"])
    s2["asNumber(value)"]
    s1 --> s2
    s3{"the single is present?"}
    s2 --> s3
    s4["Return [single]"]
    s3 -- "Yes" --> s4
    s5{"the value is not an array?"}
    s3 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set out"]
    s5 --> s7
    s8["For each item in value"]
    s7 --> s8
    s9(["Return out"])
    s8 --> s9
```

- Calls `asNumber(value)` (Safe narrow to finite number (parsing numeric strings from query/form payloads).).
- Returns `[single]` if the single is present.
- Returns nothing (`undefined`) if the value is not an array.
- Sets the out to an empty list.
- Walks through each item in the value:
  - Calls `asNumber(item)` (Safe narrow to finite number (parsing numeric strings from query/form payloads).).
  - If the number is present, appends the number to the out.
- Returns the out.

*Source: [server.ts:247–257](../../../../../packages/vibestack/src/emulate/server.ts#L247-L257)*

### `randomToken(prefix, bytes?)`

Generate a URL-safe random token with a caller-specified prefix.

*Takes `prefix` (text) and optional `bytes` (number); returns text.*

Returns ``${prefix}${randomBytes(bytes).toString("base64url")}``.

*Source: [server.ts:260–262](../../../../../packages/vibestack/src/emulate/server.ts#L260-L262)*

### `bearerToken(headers)`

Extract a Bearer token from normalized request headers.

*Takes `headers` (`Readonly<Record<string, string>>`); returns optional text.*

Calls `ownGet(headers, "authorization")` (Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.), returns nothing (`undefined`) if the authentication is missing, calls `/^Bearer\s+(\S+)$/i.exec(auth.trim())`, and returns `match?.[1]`.

*Source: [server.ts:265–270](../../../../../packages/vibestack/src/emulate/server.ts#L265-L270)*

### `verifyPkceS256(verifier, challenge)`

Verify an OAuth2 PKCE S256 verifier against its base64url challenge using timing-safe comparison.

*Takes `verifier` (text) and `challenge` (text); returns yes/no flag.*

Calls `Buffer.from(createHash("sha256").update(verifier, "ascii").digest("base64url"), "utf8")`, calls `Buffer.from(challenge, "utf8")`, returns false if the digest's byte length is not the expected's byte length, and delegates to `timingSafeEqual(digest, expected)`.

*Source: [server.ts:273–278](../../../../../packages/vibestack/src/emulate/server.ts#L273-L278)*

### `escapeHtml(text)`

Escape special HTML characters for safe rendering in OAuth consent or status pages.

*Takes `text` (text); returns text.*

Delegates to `text .replaceAll("&", "&amp;") .replaceAll("<", "&lt;") .replaceAll(">", "&gt;") .repla…`.

*Source: [server.ts:281–288](../../../../../packages/vibestack/src/emulate/server.ts#L281-L288)*

### `paginateSlice(items, cursor, limit)`

Paginate an array using an opaque base64url offset cursor.

*Takes `items` (list of `T`), `cursor` (optional text), and `limit` (number); returns `{ readonly items: readonly T[]; readonly nextCursor: string; readonly hasMore: boolean; }`.*

- Takes the larger of `1` and `Math.min(limit, 200)`.
- Sets the offset to 0.
- When the cursor exists and the cursor is non-empty:
  - Parses `Buffer.from(cursor, "base64url").toString("utf8")` as a number.
  - If the decoded is an integer and the decoded is at least 0, updates the offset to the decoded.
- Calls `items.slice(offset, offset + safeLimit)`.
- Sets the next offset to `offset + page.length`.
- Sets the has more to whether the next offset is below the items' length.
- Sets the next cursor to `Buffer.from(String(nextOffset), "utf8").toString("base64url")` when the has more exists, otherwise "".
- Returns `{ items: page, nextCursor, hasMore }`.

*Source: [server.ts:291–307](../../../../../packages/vibestack/src/emulate/server.ts#L291-L307)*

### `parseCookies(cookieHeader)`

Parse a `Cookie` header into a safe key-value map.

*Takes `cookieHeader` (optional text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["parseCookies"])
    s2["Set cookies"]
    s1 --> s2
    s3{"the cookie header is missing?"}
    s2 --> s3
    s4["Return cookies"]
    s3 -- "Yes" --> s4
    s5["For each part in cookieHeader.split(;)"]
    s3 --> s5
    s6(["Return cookies"])
    s5 --> s6
```

- Sets the cookies to an empty object.
- Returns the cookies if the cookie header is missing.
- Walks through each part in `cookieHeader.split(";")`:
  - Calls `part.indexOf("=")`.
  - When `!(eq <= 0)`:
    - Trims whitespace from `part.slice(0, eq)`.
    - When the key exists or the forbidden keys (`FORBIDDEN_KEYS`) already contains the key:
      - Trims whitespace from `part.slice(eq + 1)`.
      - Tries to updates `cookies[key] = decodeURIComponent(rawValue)`; if that fails, updates `cookies[key] = rawValue`.
- Returns the cookies.

*Source: [server.ts:310–326](../../../../../packages/vibestack/src/emulate/server.ts#L310-L326)*

### `resolveNamespace(headers, cookies, defaultNamespace?)`

Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys.

*Takes `headers` (`Readonly<Record<string, string>>`), `cookies` (`Readonly<Record<string, string>>`), and optional `defaultNamespace` (text); returns `{ readonly namespace: string; readonly explicit?: string; }`.*

- Sets the safe default to `sanitizeNamespace(defaultNamespace)` (falling back to the default namespace (`DEFAULT_NAMESPACE`)).
- Calls `sanitizeNamespace(ownGet(headers, NAMESPACE_HEADER))`.
- Returns `{ namespace: fromHeader, explicit: fromHeader }` if the from header exists.
- Calls `sanitizeNamespace(ownGet(cookies, NAMESPACE_COOKIE))`.
- Returns `{ namespace: fromCookie, explicit: fromCookie }` when the from cookie exists, otherwise returns `{ namespace: safeDefault }`.

*Source: [server.ts:329–340](../../../../../packages/vibestack/src/emulate/server.ts#L329-L340)*

### `sendJson(res, status, data, extraHeaders?)`

Write a JSON response with CORS headers.

*Takes `res` (`ServerResponse`), `status` (number), `data`, and optional `extraHeaders` (`Readonly<Record<string, string>>`).*

Returns if `res.writableEnded` or `res.destroyed`, calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": "application/json; charset=utf…`, and calls `res.end(JSON.stringify(data))`.

*Source: [server.ts:343–356](../../../../../packages/vibestack/src/emulate/server.ts#L343-L356)*

### `sendHtml(res, status, html, extraHeaders?)`

Write an HTML response with CORS headers.

*Takes `res` (`ServerResponse`), `status` (number), `html` (text), and optional `extraHeaders` (`Readonly<Record<string, string>>`).*

Returns if `res.writableEnded` or `res.destroyed`, calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": "text/html; charset=utf-8", ..…`, and calls `res.end(html)`.

*Source: [server.ts:359–372](../../../../../packages/vibestack/src/emulate/server.ts#L359-L372)*

### `sendRedirect(res, location, extraHeaders?, status?)`

Write an HTTP redirect response (302 by default) with CORS headers.

*Takes `res` (`ServerResponse`), `location` (text), optional `extraHeaders` (`Readonly<Record<string, string>>`), and optional `status` (number).*

Returns if `res.writableEnded` or `res.destroyed`, calls `res.writeHead(status, { ...CORS_HEADERS, location, ...extraHeaders })`, and calls `res.end()`.

*Source: [server.ts:375–384](../../../../../packages/vibestack/src/emulate/server.ts#L375-L384)*

### `sendBytes(res, status, data, contentType, extraHeaders?)`

Write raw binary bytes (e.g. PNG, WAV, protobuf) with CORS headers and exact `content-length`.

*Takes `res` (`ServerResponse`), `status` (number), `data` (`Uint8Array` or `Buffer`), `contentType` (text), and optional `extraHeaders` (`Readonly<Record<string, string>>`).*

Returns if `res.writableEnded` or `res.destroyed`, sets the buf to the data when the data is a buffer, otherwise `Buffer.from(data.buffer, data.byteOffset, data.byteL…`, calls `res.writeHead(status, { ...CORS_HEADERS, "content-type": contentType, "content-length":…`, and calls `res.end(buf)`.

*Source: [server.ts:387–403](../../../../../packages/vibestack/src/emulate/server.ts#L387-L403)*

### `formatSseFrame(envelope)`

Format a single SSE envelope into wire frames.

*Takes `envelope` (`SseEnvelope`); returns text.*

```mermaid
flowchart TD
    s1(["formatSseFrame"])
    s2["Set frame"]
    s1 --> s2
    s3{"the envelope's ID is present?"}
    s2 --> s3
    s4["frame += id: ${envelope.id}\n"]
    s3 -- "Yes" --> s4
    s5{"the envelope's event is present?"}
    s3 --> s5
    s6["frame += event: ${envelope.event}\n"]
    s5 -- "Yes" --> s6
    s7["Set payload"]
    s5 --> s7
    s8["For each line in payload.split(/\r?\n/)"]
    s7 --> s8
    s9["frame += \n"]
    s8 --> s9
    s10(["Return frame"])
    s9 --> s10
```

- Sets the frame to "".
- If the envelope's ID is present, updates `frame += `id: ${envelope.id}\n``.
- If the envelope's event is present, updates `frame += `event: ${envelope.event}\n``.
- Sets the payload to the envelope's data when the envelope's data is a string, otherwise `JSON.stringify(envelope.data)`.
- Walks through each line in `payload.split(/\r?\n/)`:
  - Updates `frame += `data: ${line}\n``.
- Updates `frame += "\n"`.
- Returns the frame.

*Source: [server.ts:406–416](../../../../../packages/vibestack/src/emulate/server.ts#L406-L416)*

### `waitOnResponse(ms, res)`

*Takes `ms` (number) and `res` (`ServerResponse`); asynchronously returns yes/no flag.*

Returns `new Promise((resolve) => { if (res.writableEnded || res.destroyed) { resolve(false); retu…`.

*Source: [server.ts:425–442](../../../../../packages/vibestack/src/emulate/server.ts#L425-L442)*

### `sendSseStream(res, chunks, options?)`

Write a finite Server-Sent Events stream (`text/event-stream`) with optional inter-chunk delay and terminal sentinel.

*Takes `res` (`ServerResponse`), `chunks` (`Iterable<SseEnvelope>` or `AsyncIterable<SseEnvelope>`), and optional `options` (`SendSseStreamOptions`).*

```mermaid
flowchart TD
    s1(["sendSseStream"])
    s2{"res.writableEnded or res.destroyed?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["res.writeHead(200, { ...CORS_HEADERS, content…"]
    s2 --> s4
    s5["res.flushHeaders()"]
    s4 --> s5
    s6["Set delay milliseconds"]
    s5 --> s6
    s7["For each chunk in chunks"]
    s6 --> s7
    s8{"res.writableEnded or res.destroyed?"}
    s7 --> s8
    s9["Return void"]
    s8 -- "Yes" --> s9
    s10["Set sentinel"]
    s8 --> s10
    s11{"the sentinel is present?"}
    s10 --> s11
    s12["res.write(formatSseFrame({ data: sentinel }…"]
    s11 -- "Yes" --> s12
    s13{"the response's writable ended is missing an…?"}
    s11 --> s13
    s14["res.end()"]
    s13 -- "Yes" --> s14
```

- Returns if `res.writableEnded` or `res.destroyed`.
- Calls `res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/event-stream; charset=utf-8…`.
- Calls `res.flushHeaders()`.
- Sets the delay milliseconds to the options' delay milliseconds when the options' delay milliseconds is not undefined and the options' delay milliseconds exceeds 0, otherwise 0.
- Walks through each chunk in the chunks:
  - Returns if `res.writableEnded` or `res.destroyed`.
  - When the delay milliseconds exceeds 0:
    - Awaits `waitOnResponse(delayMs, res)`.
    - Returns if the alive is missing.
  - Calls `res.write(formatSseFrame(chunk))`.
- Returns if `res.writableEnded` or `res.destroyed`.
- Sets the sentinel to "[DONE]" when the options' done sentinel is true, otherwise whether `typeof options?.doneSentinel` is `"strin…`.
- If the sentinel is present, calls `res.write(formatSseFrame({ data: sentinel }))`.
- If the response's writable ended is missing and the response's destroyed is missing, calls `res.end()`.

*Source: [server.ts:445–483](../../../../../packages/vibestack/src/emulate/server.ts#L445-L483)*

### `encodeWsFrame(opcode, payload)`

*Takes `opcode` (number) and `payload` (`Buffer`); returns `Buffer`.*

- Sets the length to the payload's byte length.
- Sets the header to nothing (`undefined`).
- When the length is below 126:
  - Updates the header to `Buffer.alloc(2)`.
  - Updates `header[0] = 0x80 | (opcode & 0x0f)`.
  - Updates `header[1] = len`.
- Otherwise:
  - When the length is below `65_536`:
    - Updates the header to `Buffer.alloc(4)`.
    - Updates `header[0] = 0x80 | (opcode & 0x0f)`.
    - Updates `header[1] = 126`.
    - Calls `header.writeUInt16BE(len, 2)`.
  - Otherwise:
    - Updates the header to `Buffer.alloc(10)`.
    - Updates `header[0] = 0x80 | (opcode & 0x0f)`.
    - Updates `header[1] = 127`.
    - Calls `header.writeBigUInt64BE(BigInt(len), 2)`.
- Delegates to `Buffer.concat([header, payload])`.

*Source: [server.ts:516–535](../../../../../packages/vibestack/src/emulate/server.ts#L516-L535)*

### `buildWsClosePayload(code?, reason?)`

*Takes optional `code` (number) and optional `reason` (text); returns `Buffer`.*

- If the code is missing, delegates to `Buffer.alloc(0)`.
- Sets the reason buf to `Buffer.from(reason, "utf8")` when the reason exists, otherwise `Buffer.alloc(0)`.
- Calls `Buffer.alloc(2 + reasonBuf.byteLength)`.
- Calls `out.writeUInt16BE(code, 0)`.
- Calls `reasonBuf.copy(out, 2)`.
- Returns the out.

*Source: [server.ts:537–544](../../../../../packages/vibestack/src/emulate/server.ts#L537-L544)*

### `acceptWebSocket(req, socket, options?)`

Complete an RFC 6455 WebSocket server handshake and attach a zero-dep frame codec (FIN, continuation, ping/pong, close, caps).

*Takes `req` (`IncomingMessage`), `socket` (`Duplex`), and optional `options` (`AcceptWebSocketOptions`); returns `EmulatorWebSocket`.*

- Sets the raw key to `req.headers["sec-websocket-key"]`.
- Sets the key to the first item in the raw key when the raw key is an array, otherwise the raw key.
- When the key is missing or `!key.trim()`:
  - When the socket's destroyed is missing:
    - Calls `socket.write("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n")`.
    - Calls `socket.destroy()`.
  - Throws an error ("Missing Sec-WebSocket-Key header").
- Calls `createHash("sha1") .update(`${key.trim()}${WS_ACCEPT_GUID}`, "ascii") .digest("base64")`.
- Sets the lines to `[ "HTTP/1.1 101 Switching Protocols", "Upgrade: websocket", "Connection: Upgrade", …`.
- When the options' protocol is not undefined:
  - When `CRLF_RE.test(options.protocol)`:
    - If the socket's destroyed is missing, calls `socket.destroy()`.
    - Throws an error ("Invalid WebSocket protocol: CR/LF characters are not allowed").
  - If `options.protocol`, appends ``Sec-WebSocket-Protocol: ${options.protocol}`` to the lines.
- When `options?.extraHeaders`:
  - Walks through each entry (`hKey` and `hVal`) in `Object.entries(options.extraHeaders)`:
    - When `!hKey.trim()` or `hKey.includes(":")` or `CRLF_RE.test(hKey)` or `CRLF_RE.test(hVal)`:
      - If the socket's destroyed is missing, calls `socket.destroy()`.
      - Throws an error.
    - Appends ``${hKey}: ${hVal}`` to the lines.
- If `"setNoDelay" in socket` and `typeof (socket as { setNoDelay?: (noDelay?: boolean) => unknown }).setNoDelay === "function"`, calls `(socket as { setNoDelay: (noDelay?: boolean) => unknown }).setNoDelay(true)`.
- Calls `socket.write(`${lines.join("\r\n")}\r\n\r\n`)`.
- Takes the larger of `1` and `options?.maxFrameBytes ?? DEFAULT_WS_MAX_FRAME_…`.
- Takes the larger of `maxFrameBytes` and `options?.maxBufferBytes ?? DEFAULT_WS_MAX_BUFFE…`.
- Sets the open to `!socket.destroyed`.
- Sets the closed notified to false.
- Calls `Buffer.alloc(0)`.
- Sets the fragment opcode to nothing (`null`).
- Sets the fragment chunks to an empty list.
- Sets the fragment bytes to 0.
- Helper **`notifyClose(code, reason)`:**
  - Updates the open to false.
  - Returns if the closed notified exists.
  - Updates the closed notified to true.
  - Calls `options?.onClose?.(code, reason)`.
- Helper **`writeFrame(opcode, payload)`:**
  - Returns if the open is missing or `socket.destroyed`.
  - Tries the following:
    - Calls `socket.write(encodeWsFrame(opcode, payload))`.
    If `error (error)` occurs:
      - Calls `options?.onError?.(error instanceof Error ? error : new Error(String(error)))`.
      - Calls `notifyClose(1006, "")`.
      - If the socket's destroyed is missing, calls `socket.destroy()`.
- Helper **`failClose(code, reason)`:**
  - When the open exists and the socket's destroyed is missing:
    - Tries to call `socket.write(encodeWsFrame(0x8, buildWsClosePayload(code, reason)))`; if that fails, handles it with ``.
    - Calls `socket.end()`.
  - Calls `notifyClose(code, reason)`.
- Sets the handle to `{ get isOpen(): boolean { return open && !socket.destroyed; }, sendText(text: strin…`.
- Helper **`dispatchCallback(promiseOrVoid)`** — If the promise or void exists and `typeof (promiseOrVoid as Promise<void>).then === "function"`, reads `void (promiseOrVoid as Promise<void>).catch((error: unknown) => { options?.onError?…`.
- Helper **`processData(chunk)`:**
  - Returns if the open is missing or the chunk's byte length is 0.
  - When `pending.byteLength + chunk.byteLength` exceeds the maximum buffer bytes:
    - Calls `failClose(1009, "buffer_limit_exceeded")`.
    - Returns.
  - Updates the pending to whether the pending's byte length is `0 ? chunk : Buffer.concat([pending, …`.
  - While the open exists and the pending's byte length is at least 2:
    - Sets the first to the first item in the pending.
    - Sets the second to `pending[1]`.
    - Sets the fin to whether `(first & 0x80)` is not 0.
    - When `(first & 0x70)` is not 0:
      - Calls `failClose(1002, "rsv_bits_unsupported")`.
      - Returns.
    - Sets the opcode to `first & 0x0f`.
    - Sets the masked to whether `(second & 0x80)` is not 0.
    - When the masked is missing:
      - Calls `failClose(1002, "unmasked_client_frame")`.
      - Returns.
    - Sets the length code to `second & 0x7f`.
    - Sets the offset to 2.
    - Sets the payload length to the length code.
    - When the length code is 126:
      - Returns if the pending's byte length is below 4.
      - Updates the payload length to `pending.readUInt16BE(2)`.
      - Updates the offset to 4.
    - Otherwise:
      - When the length code is 127:
        - Returns if the pending's byte length is below 10.
        - Calls `pending.readBigUInt64BE(2)`.
        - When the big length exceeds `BigInt(maxFrameBytes)`:
          - Calls `failClose(1009, "frame_too_large")`.
          - Returns.
        - Updates the payload length to `Number(bigLen)`.
        - Updates the offset to 10.
    - When the payload length exceeds the maximum frame bytes:
      - Calls `failClose(1009, "frame_too_large")`.
      - Returns.
    - When the opcode is at least `0x8` and the fin is missing or the payload length exceeds 125:
      - Calls `failClose(1002, "invalid_control_frame")`.
      - Returns.
    - Sets the mask bytes to 4 when the masked exists, otherwise 0.
    - Sets the data start to `offset + maskBytes`.
    - Sets the frame end to `dataStart + payloadLen`.
    - Returns if the pending's byte length is below the frame end.
    - Calls `Buffer.allocUnsafe(payloadLen)`.
    - Calls `pending.copy(payload, 0, dataStart, frameEnd)`.
    - When the masked exists:
      - Sets the m0 to the entry for the offset in pending.
      - Sets the m1 to the next entry in the pending.
      - Sets the m2 to `pending[offset + 2]`.
      - Sets the m3 to `pending[offset + 3]`.
      - For let i = 0; i < payloadLen; i += 1:
        - Sets the mask byte to the m0 when `i % 4` is 0, otherwise whether `i % 4 === 1 ? m1 : i % 4 === 2 ? m2 : m3`.
        - Updates `payload[i] = payload[i]! ^ maskByte`.
    - Updates the pending to whether the frame end is `pending.byteLength ? Buffer.alloc(0) : pending…`.
    - When the opcode is `0x8`:
      - Sets the close code to `payload.readUInt16BE(0)` when the payload's byte length is at least 2, otherwise 1005.
      - Sets the close reason to `payload.subarray(2).toString("utf8")` when the payload's byte length exceeds 2, otherwise "".
      - Calls `failClose(closeCode === 1005 ? 1000 : closeCode, closeReason)`.
      - Returns.
    - When the opcode is `0x9`:
      - Calls `writeFrame(0xa, payload)`.
      - Skips to the next iteration.
    - When the opcode is not `0xa`:
      - When the opcode is `0x1` or the opcode is `0x2`:
        - When the fragment opcode is set:
          - Calls `failClose(1002, "unexpected_data_frame")`.
          - Returns.
        - When the fin exists:
          - When the opcode is `0x1`:
            - Calls `dispatchCallback(options?.onText?.(payload.toString("utf8"), handle))`.
          - Otherwise:
            - Calls `dispatchCallback(options?.onBinary?.(payload, handle))`.
        - Otherwise:
          - When the payload's byte length exceeds the maximum buffer bytes:
            - Calls `failClose(1009, "message_too_large")`.
            - Returns.
          - Updates the fragment opcode to the opcode.
          - Updates the fragment chunks to `[payload]`.
          - Updates the fragment bytes to the payload's byte length.
        - Skips to the next iteration.
      - When the opcode is `0x0`:
        - When the fragment opcode is not set:
          - Calls `failClose(1002, "unexpected_continuation")`.
          - Returns.
        - When `fragmentBytes + payload.byteLength` exceeds the maximum buffer bytes:
          - Calls `failClose(1009, "message_too_large")`.
          - Returns.
        - Appends the payload to the fragment chunks.
        - Updates `fragmentBytes += payload.byteLength`.
        - When the fin exists:
          - Calls `Buffer.concat(fragmentChunks)`.
          - Sets the resolved opcode to the fragment opcode.
          - Clears the fragment opcode.
          - Updates the fragment chunks to an empty list.
          - Updates the fragment bytes to 0.
          - When the resolved opcode is `0x1`:
            - Calls `dispatchCallback(options?.onText?.(full.toString("utf8"), handle))`.
          - Otherwise:
            - Calls `dispatchCallback(options?.onBinary?.(full, handle))`.
        - Skips to the next iteration.
      - Calls `failClose(1002, "unsupported_opcode")`.
      - Returns.
- Helper **`socket.on("data")`** — Sets the buf to the data when the data is a buffer, otherwise `Buffer.from(data, "utf8")`, then calls `processData(buf)`.
- Calls `socket.once("close", () => notifyClose(1006, ""))`.
- Helper **`socket.once("error")`** — Calls `options?.onError?.(error)`, then calls `notifyClose(1006, error.message)`.
- When `options?.head` and the options's head byte length exceeds 0:
  - Calls `Buffer.from(options.head)`.
  - Calls `queueMicrotask(() => processData(initialHead))`.
- Returns the handle.

*Source: [server.ts:547–809](../../../../../packages/vibestack/src/emulate/server.ts#L547-L809)*

### `SseHub.connect(res, options?)`

*Takes `res` (`ServerResponse`) and optional `options` (`{ readonly filter?: (envelope: SseEnvelope) => boolean; rea…`).*

```mermaid
flowchart TD
    s1(["SseHub.connect"])
    s2{"res.writableEnded or res.destroyed?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set client"]
    s2 --> s4
    s5["Set cleanup()"]
    s4 --> s5
    s6["Set res.on(error)"]
    s5 --> s6
    s7["res.on(close, cleanup)"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9{"res.writableEnded or res.destroyed?"}
    s8 --> s9
    s10["Return void"]
    s9 -- "Yes" --> s10
    s11["this.#clients.add(client)"]
    s9 --> s11
```

- Returns if `res.writableEnded` or `res.destroyed`.
- Sets the client to an object containing `res` and `meta`.
- Helper **`cleanup()`** — Removes the client from `this.#clients`.
- Helper **`res.on("error")`** — Calls `cleanup()`, then if the response's destroyed is missing, calls `res.destroy()`.
- Calls `res.on("close", cleanup)`.
- Tries the following:
  - Calls `res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/event-stream; charset=utf-8…`.
  - Calls `res.flushHeaders()`.
  - Calls `res.write(": connected\n\n")`.
  - When `options?.replay`:
    - Walks through each item in the options' replay:
      - If `res.writableEnded` or `res.destroyed`, exits the loop.
      - If the options' filter is missing or `options.filter(item)`, calls `res.write(formatSseFrame(item))`.
  On failure:
    - Calls `cleanup()`.
    - If the response's destroyed is missing, calls `res.destroy()`.
    - Returns.
- Returns if `res.writableEnded` or `res.destroyed`.
- Calls `this.#clients.add(client)`.

*Source: [server.ts:819–865](../../../../../packages/vibestack/src/emulate/server.ts#L819-L865)*

### `SseHub.broadcast(envelope)`

*Takes `envelope` (`SseEnvelope`).*

- Calls `formatSseFrame(envelope)` (Format a single SSE envelope into wire frames.).
- Walks through each client in `[...this.#clients]`:
  - When `client.res.writableEnded` or `client.res.destroyed`:
    - Removes the client from `this.#clients`.
    - Skips to the next iteration.
  - When its filter is missing or `client.filter(envelope)`:
    - Tries the following:
      - Calls `client.res.write(wire)`.
      On failure:
        - Removes the client from `this.#clients`.
        - Calls `client.res.destroy()`.

*Source: [server.ts:867–883](../../../../../packages/vibestack/src/emulate/server.ts#L867-L883)*

### `SseHub.closeWhere(predicate)`

*Takes `predicate` (function returning `boo…`).*

- Walks through each client in `[...this.#clients]`:
  - When `predicate(client.meta)`:
    - Removes the client from `this.#clients`.
    - When its response writable ended is missing and its response destroyed is missing:
      - Tries to call `client.res.end()`; if that fails, calls `client.res.destroy()`.

*Source: [server.ts:885–897](../../../../../packages/vibestack/src/emulate/server.ts#L885-L897)*

### `SseHub.closeAll()`

- Walks through each client in `[...this.#clients]`:
  - When its response writable ended is missing and its response destroyed is missing:
    - Tries to call `client.res.end()`; if that fails, calls `client.res.destroy()`.
- Calls `this.#clients.clear()`.

*Source: [server.ts:899–910](../../../../../packages/vibestack/src/emulate/server.ts#L899-L910)*

### `matchesPathPrefix(itemPath, filterPath)`

*Takes `itemPath` (text) and `filterPath` (text); returns yes/no flag.*

Returns true if the item path is the filter path, sets the prefix to the filter path when the filter path ends with "/", otherwise ``${filterPath}/``, and delegates to `itemPath.startsWith(prefix)`.

*Source: [server.ts:913–917](../../../../../packages/vibestack/src/emulate/server.ts#L913-L917)*

### `RequestLog.record(req)`

*Takes `req` (`ParsedRequest`); returns `RecordedRequest`.*

- Sets the entry to an object containing `seq`, `at`, `namespace`, and `method`.
- When `this.#items.length` is at least `this.#capacity`:
  - Updates `this.#items[this.#oldest] = entry`.
  - Updates `this.#oldest = (this.#oldest + 1) % this.#items.length`.
- Otherwise:
  - Appends the entry to `this.#items`.
- Returns the entry.

*Source: [server.ts:934–952](../../../../../packages/vibestack/src/emulate/server.ts#L934-L952)*

### `RequestLog.list(filter?)`

*Takes optional `filter` (text or `RequestLogFilter`); returns list of `RecordedRequest`.*

If the filter is missing, delegates to `this.#chronological()`, sets the normalized to `{ path: filter }` when the filter is a string, otherwise the filter, calls `normalized.method?.toUpperCase()`, and delegates to `this.#chronological((item) => { if (normalized.namespace && item.namespace !== normaliz…`.

*Source: [server.ts:954–964](../../../../../packages/vibestack/src/emulate/server.ts#L954-L964)*

### `RequestLog.clear(namespace?)`

*Takes optional `namespace` (text).*

Updates `this.#items = namespace ? this.#chronological((item) => item.namespace !=…`, then updates `this.#oldest = 0`.

*Source: [server.ts:966–969](../../../../../packages/vibestack/src/emulate/server.ts#L966-L969)*

### `RequestLog.#chronological(accept?)`

*Takes optional `accept` (function returning yes/no flag); returns list of `RecordedRequest`.*

```mermaid
flowchart TD
    s1(["RequestLog.#chronological"])
    s2{"the accept is missing and this.#oldest is 0?"}
    s1 --> s2
    s3["this.#items.slice()"]
    s2 -- "Yes" --> s3
    s4["Set chronological"]
    s2 --> s4
    s5["Set index"]
    s4 --> s5
    s6["For let seen = 0; seen this.#items.length; se…"]
    s5 --> s6
    s7(["Return chronological"])
    s6 --> s7
```

- If the accept is missing and `this.#oldest` is 0, delegates to `this.#items.slice()`.
- Sets the chronological to an empty list.
- Sets the index to `this.#oldest`.
- For let seen = 0; seen < this.#items.length; seen++:
  - Sets the item to `this.#items[index]`.
  - If the accept is missing or `accept(item)`, appends the item to the chronological.
  - If `++index` is `this.#items.length`, updates the index to 0.
- Returns the chronological.

*Source: [server.ts:971–981](../../../../../packages/vibestack/src/emulate/server.ts#L971-L981)*

### `globToRegExp(pattern)`

*Takes `pattern` (text); returns `RegExp`.*

```mermaid
flowchart TD
    s1(["globToRegExp"])
    s2["Set out"]
    s1 --> s2
    s3["For let i = 0; i pattern.length; i += 1"]
    s2 --> s3
    s4["out += $"]
    s3 --> s4
    s5(["Return new RegExp(out)"])
    s4 --> s5
```

- Sets the out to "^".
- For let i = 0; i < pattern.length; i += 1:
  - Sets the ch to the entry for `i` in pattern.
  - When the ch is "*":
    - When the next entry in the pattern is "*":
      - When `pattern[i + 2]` is "/":
        - Updates `out += "(?:.*/)?"`.
        - Updates `i += 2`.
      - Otherwise:
        - Updates `out += ".*"`.
        - Updates `i += 1`.
    - Otherwise:
      - Updates `out += "[^/]*"`.
  - Otherwise:
    - When the ch is "?":
      - Updates `out += "[^/]"`.
    - Otherwise:
      - When `/[\\^$+?.()|[\]{}]/.test(ch)`:
        - Updates `out += `\\${ch}``.
      - Otherwise:
        - Updates `out += ch`.
- Updates `out += "$"`.
- Returns `new RegExp(out)`.

*Source: [server.ts:984–1010](../../../../../packages/vibestack/src/emulate/server.ts#L984-L1010)*

### `compilePathGlob(pattern)`

*Takes `pattern` (text); returns function returning yes/no flag.*

Returns `() => true` if the pattern is "*" or the pattern is "**", returns `(pathname) => pathname === pattern` if `!pattern.includes("*")` and `!pattern.includes("?")`, calls `globToRegExp(pattern)`, and returns `(pathname) => compiled.test(pathname)`.

*Source: [server.ts:1012–1017](../../../../../packages/vibestack/src/emulate/server.ts#L1012-L1017)*

### `matchesPathGlob(pattern, pathname)`

Match a request pathname against an exact path or glob pattern (`*` single segment, `**` multi-segment, `?` single char).

*Takes `pattern` (text) and `pathname` (text); returns yes/no flag.*

Delegates to `compilePathGlob(pattern)(pathname)`.

*Source: [server.ts:1020–1022](../../../../../packages/vibestack/src/emulate/server.ts#L1020-L1022)*

### `validateFaultStatus(status)`

*Takes `status` (optional number); returns optional number.*

Returns nothing (`undefined`) if the status is missing, throws `InvalidFaultError` if the status is not an integer or the status is below 100 or the status exceeds 599, and returns the status.

*Source: [server.ts:1031–1037](../../../../../packages/vibestack/src/emulate/server.ts#L1031-L1037)*

### `sanitizeHeadersRecord(raw)`

*Takes `raw`; returns optional map from text to text.*

```mermaid
flowchart TD
    s1(["sanitizeHeadersRecord"])
    s2["asRecord(raw)"]
    s1 --> s2
    s3{"the rec is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set out"]
    s3 --> s5
    s6["Set count"]
    s5 --> s6
    s7["For each [key, value] in Object.entries(rec)"]
    s6 --> s7
    s8(["Return count 0 ? out : undefined"])
    s7 --> s8
```

- Calls `asRecord(raw)` (Safe narrow to plain record.).
- Returns nothing (`undefined`) if the rec is missing.
- Sets the out to an empty object.
- Sets the count to 0.
- Walks through each entry (`key` and `value`) in `Object.entries(rec)`:
  - Calls `key.toLowerCase()`.
  - When `!(FORBIDDEN_KEYS.has(lower))`:
    - When the value is a string:
      - Updates `out[lower] = value`.
      - Updates `count += 1`.
- Returns whether the count exceeds `0 ? out : undefined`.

*Source: [server.ts:1039–1053](../../../../../packages/vibestack/src/emulate/server.ts#L1039-L1053)*

### `FaultArmory.arm(rule)`

*Takes `rule` (`FaultRuleInput`); returns `FaultRule`.*

- Sets the remaining to the rule's remaining (falling back to 1).
- Calls `validateFaultStatus(rule.status)`.
- Calls `sanitizeHeadersRecord(rule.headers)`.
- Sets the normalized to an object containing `method`, `path`, and `namespace`.
- If the normalized's remaining exceeds 0, appends an object containing `rule` and `matchPath` to `this.#entries`.
- Returns the normalized.

*Source: [server.ts:1064–1085](../../../../../packages/vibestack/src/emulate/server.ts#L1064-L1085)*

### `FaultArmory.consume(method, pathname, namespace?)`

*Takes `method` (text), `pathname` (text), and optional `namespace` (text); returns optional `FaultRule`.*

```mermaid
flowchart TD
    s1(["FaultArmory.consume"])
    s2["method.toUpperCase()"]
    s1 --> s2
    s3["For let index = 0; index this.#entries.length…"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Calls `method.toUpperCase()`.
- For let index = 0; index < this.#entries.length; index += 1:
  - Sets the entry to `this.#entries[index]`.
  - Sets `{ rule, matchPath }` to the entry.
  - When the rule's remaining is at most 0:
    - Calls `this.#entries.splice(index, 1)`.
    - Updates `index -= 1`.
    - Skips to the next iteration.
  - Sets the method ok to whether the rule's method is missing or the rule's method is the upper.
  - Sets the namespace ok to whether the rule's namespace is missing or the rule's namespace is the namespace.
  - When the method ok exists and the namespace ok exists and `matchPath(pathname)`:
    - Updates `rule.remaining -= 1`.
    - If the rule's remaining is at most 0, calls `this.#entries.splice(index, 1)`.
    - Returns the rule.
- Returns nothing (`undefined`).

*Source: [server.ts:1087–1106](../../../../../packages/vibestack/src/emulate/server.ts#L1087-L1106)*

### `FaultArmory.list(namespace?)`

*Takes optional `namespace` (text); returns list of `FaultRule`.*

Sets the matching to `namespace ? this.#entries.filter(({ rule }) => !rule.namespace || rule.namespace ==…`, then transforms each item of the matching.

*Source: [server.ts:1108–1113](../../../../../packages/vibestack/src/emulate/server.ts#L1108-L1113)*

### `FaultArmory.clear(namespace?, options?)`

*Takes optional `namespace` (text) and optional `options` (`{ readonly includeUnscoped?: boolean }`).*

```mermaid
flowchart TD
    s1(["FaultArmory.clear"])
    s2{"the namespace is missing?"}
    s1 --> s2
    s3["this.#entries.length = 0"]
    s2 -- "Yes" --> s3
    s4["Set include unscoped"]
    s2 --> s4
    s5["For let i = this.#entries.length …; i = 0; i …"]
    s4 --> s5
```

- When the namespace is missing:
  - Updates `this.#entries.length = 0`.
  - Returns.
- Sets the include unscoped to `options?.includeUnscoped` (falling back to false).
- For let i = this.#entries.length …; i >= 0; i -= 1:
  - Sets the rule ns to `this.#entries[i]!.rule.namespace`.
  - If the rule ns is the namespace or the include unscoped exists and the rule ns is missing, calls `this.#entries.splice(i, 1)`.

*Source: [server.ts:1115–1127](../../../../../packages/vibestack/src/emulate/server.ts#L1115-L1127)*

### `normalizeHeaders(raw)`

*Takes `raw` (`IncomingMessage["headers"]`); returns map from text to text.*

```mermaid
flowchart TD
    s1(["normalizeHeaders"])
    s2["Set out"]
    s1 --> s2
    s3["For each [key, value] in Object.entries(raw)"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty object.
- Walks through each entry (`key` and `value`) in `Object.entries(raw)`:
  - Calls `key.toLowerCase()`.
  - When `!(FORBIDDEN_KEYS.has(lower))`:
    - When the value is a string:
      - Updates `out[lower] = value`.
    - Otherwise:
      - If the value is an array, updates `out[lower] = value.join(", ")`.
- Returns the out.

*Source: [server.ts:1130–1139](../../../../../packages/vibestack/src/emulate/server.ts#L1130-L1139)*

### `stripForbiddenKeys(value)`

*Takes `value`.*

```mermaid
flowchart TD
    s1(["stripForbiddenKeys"])
    s2{"the value is an array?"}
    s1 --> s2
    s3["Maps each item of value ((item) = stripForb…"]
    s2 -- "Yes" --> s3
    s4{"the value is not an object or the value is …?"}
    s2 --> s4
    s5["Return value"]
    s4 -- "Yes" --> s5
    s6["Set clean"]
    s4 --> s6
    s7["For each [key, entry] in Object.entries(value…"]
    s6 --> s7
    s8(["Return clean"])
    s7 --> s8
```

- If the value is an array, transforms each item of the value.
- Returns the value if the value is not an object or the value is not set.
- Sets the clean to an empty object.
- Walks through each entry (`key` and `entry`) in `Object.entries(value as Record<string, unknown>)`:
  - If `!(FORBIDDEN_KEYS.has(key))`, updates `clean[key] = stripForbiddenKeys(entry)`.
- Returns the clean.

*Source: [server.ts:1141–1150](../../../../../packages/vibestack/src/emulate/server.ts#L1141-L1150)*

### `tryParseJsonHeuristic(raw, options?)`

Parse a JSON-like string payload heuristically, returning the original string on parse failure.

*Takes `raw` (text) and optional `options` (`{ readonly forceJson?: boolean; readonly primitives?: boole…`).*

- Trims whitespace from `raw`.
- Sets the looks JSON to whether `Boolean(options?.forceJson)` or the trimmed starts with "{" or `trimmed.startsWith("[") |…`.
- Returns the raw if the looks JSON is missing.
- Tries the following:
  - Parses `trimmed` as JSON.
  - Returns `options?.stripForbidden ? stripForbiddenKeys(parsed) : parsed`.
  On failure:
    - Returns the raw.

*Source: [server.ts:1153–1170](../../../../../packages/vibestack/src/emulate/server.ts#L1153-L1170)*

### `parseRawBody(rawBody, contentType)`

*Takes `rawBody` (text) and `contentType` (text).*

```mermaid
flowchart TD
    s1(["parseRawBody"])
    s2{"rawBody.trim() is?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["contentType.toLowerCase()"]
    s2 --> s4
    s5{"lower.includes(application/x-www-form-urlen…?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["tryParseJsonHeuristic(rawBody, { forceJson: l…"]
    s5 --> s7
```

- Returns nothing (`undefined`) if `rawBody.trim()` is "".
- Calls `contentType.toLowerCase()`.
- When `lower.includes("application/x-www-form-urlencoded")`:
  - Sets the form to an empty object.
  - Walks through each entry (`key` and `value`) in `new URLSearchParams(rawBody)`:
    - If `!(FORBIDDEN_KEYS.has(key))`, updates `form[key] = value`.
  - Returns the form.
- Delegates to `tryParseJsonHeuristic(rawBody, { forceJson: lower.includes("application/json"), stripFo…` (Parse a JSON-like string payload heuristically, returning the original string on parse failure.).

*Source: [server.ts:1172–1187](../../../../../packages/vibestack/src/emulate/server.ts#L1172-L1187)*

### `parseRequest(req, options?)`

Read and parse an incoming Node HTTP request into query, body, namespace, cookies, and merged params.

*Takes `req` (`IncomingMessage`) and optional `options` (`{ readonly maxBodyBytes?: number; readonly defaultNamespace…`); asynchronously returns `ParsedRequest`.*

```mermaid
flowchart TD
    s1(["parseRequest"])
    s2["Set maximum body bytes"]
    s1 --> s2
    s3["Set default namespace"]
    s2 --> s3
    s4["Set URL"]
    s3 --> s4
    s5["Set query"]
    s4 --> s5
    s6["For each [key, value] in url.searchParams"]
    s5 --> s6
    s7["normalizeHeaders(req.headers)"]
    s6 --> s7
    s8["ownGet(headers, content-length)"]
    s7 --> s8
    s9{"the declared length is present?"}
    s8 --> s9
    s10["Number(declaredLength)"]
    s9 -- "Yes" --> s10
    s11["parseCookies(ownGet(headers, cookie))"]
    s9 --> s11
    s12["resolveNamespace(headers, cookies, defaultNam…"]
    s11 --> s12
    s13["Set chunks"]
    s12 --> s13
    s14["Set total bytes"]
    s13 --> s14
    s15["For each chunk in req"]
    s14 --> s15
    s16["Buffer.concat(chunks)"]
    s15 --> s16
    s17["rawBytes.toString(utf8)"]
    s16 --> s17
    s18["parseRawBody(rawBody, ownGet(headers, content…"]
    s17 --> s18
    s19["asRecord(body)"]
    s18 --> s19
    s20["Set parameters"]
    s19 --> s20
    s21{"the body record is present?"}
    s20 --> s21
    s22["Handle branch"]
    s21 -- "Yes" --> s22
    s23(["Return { method: (req.method ?? GET).toUpp…"])
    s21 --> s23
```

- Sets the maximum body bytes to `options?.maxBodyBytes` (falling back to the default maximum body bytes (`DEFAULT_MAX_BODY_BYTES`)).
- Sets the default namespace to `options?.defaultNamespace` (falling back to the default namespace (`DEFAULT_NAMESPACE`)).
- Sets the URL to `new URL(req.url ?? "/", "http://127.0.0.1")`.
- Sets the query to an empty object.
- Walks through each entry (`key` and `value`) in the URL's search parameters:
  - If `!(FORBIDDEN_KEYS.has(key))`, updates `query[key] = value`.
- Calls `normalizeHeaders(req.headers)`.
- Calls `ownGet(headers, "content-length")` (Safe own-property lookup on plain object dictionaries, preventing prototype chain reads.).
- When the declared length is present:
  - Parses the declared length as a number.
  - Throws `PayloadTooLargeError` (`maxBodyBytes`) if the parsed length is a valid number exceeding the maximum body bytes.
- Calls `parseCookies(ownGet(headers, "cookie"))` (Parse a `Cookie` header into a safe key-value map.).
- Calls `resolveNamespace(headers, cookies, defaultNamespace)` (Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys.).
- Sets the chunks to an empty list.
- Sets the total bytes to 0.
- Walks through each chunk in the request:
  - Sets the buffer to the chunk when the chunk is a buffer, otherwise `Buffer.from(String(chunk), "utf8")`.
  - Updates `totalBytes += buffer.byteLength`.
  - Throws `PayloadTooLargeError` (`maxBodyBytes`) if the total bytes exceeds the maximum body bytes.
  - Appends the buffer to the chunks.
- Calls `Buffer.concat(chunks)`.
- Calls `rawBytes.toString("utf8")`.
- Calls `parseRawBody(rawBody, ownGet(headers, "content-type") ?? "")`.
- Calls `asRecord(body)` (Safe narrow to plain record.).
- Sets the parameters to `{ ...query }`.
- When the body record is present:
  - Walks through each entry (`key` and `value`) in `Object.entries(bodyRecord)`:
    - If `!(FORBIDDEN_KEYS.has(key))`, updates `params[key] = value`.
- Returns an object containing `method`, `url`, and `namespace`.

*Source: [server.ts:1190–1245](../../../../../packages/vibestack/src/emulate/server.ts#L1190-L1245)*

### `saveJsonAtomic(filePath, data)`

Atomically write JSON to disk using a `0o600` temp file + rename.

*Takes `filePath` (text) and `data`.*

- Creates directory `path.dirname(filePath)`.
- Sets the temp to ``${filePath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp``.
- Tries the following:
  - Writes file `temp`.
  - Calls `fs.chmodSync(temp, 0o600)`.
  - Calls `fs.renameSync(temp, filePath)`.
  If `error (cause)` occurs:
    - Calls `fs.rmSync(temp, { force: true })`.
    - Throws `cause`.

*Source: [server.ts:1248–1259](../../../../../packages/vibestack/src/emulate/server.ts#L1248-L1259)*

### `isPersistedEnvelope(value)`

*Takes `value`; returns yes/no flag.*

Calls `asRecord(value)` (Safe narrow to plain record.), then returns whether the rec is present and the rec's vibestack emulator state is 1 and `asRecord(rec.namespaces)` is not `u…`.

*Source: [server.ts:1266–1269](../../../../../packages/vibestack/src/emulate/server.ts#L1266-L1269)*

### `loadNamespacesFromFile(stateFile, defaultNamespace, config)`

*Takes `stateFile` (optional text), `defaultNamespace` (text), and `config` (`EmulatorServerConfig<S>`); returns map from text to `S`.*

```mermaid
flowchart TD
    s1(["loadNamespacesFromFile"])
    s2["Set map"]
    s1 --> s2
    s3{"the state file is missing?"}
    s2 --> s3
    s4["Stores defaultNamespace → config.createInit…"]
    s3 -- "Yes" --> s4
    s5{"fs.existsSync(stateFile)?"}
    s3 --> s5
    s6["Parses fs.readFileSync(stateFile, utf8) as …"]
    s5 -- "Yes" --> s6
    s7["Stores defaultNamespace → config.createInitia…"]
    s5 --> s7
    s8["saveNamespacesToFile(stateFile, map, config.s…"]
    s7 --> s8
    s9(["Return map"])
    s8 --> s9
```

- Sets the map to `new Map<string, S>()`.
- When the state file is missing:
  - Saves the default namespace in the map.
  - Returns the map.
- When `fs.existsSync(stateFile)`:
  - Parses `fs.readFileSync(stateFile, "utf8")` as JSON.
  - When the parsed is persisted envelope:
    - Walks through each entry (`ns` and `raw`) in `Object.entries(parsed.namespaces)`:
      - If `!(FORBIDDEN_KEYS.has(ns))`, saves the ns in the map.
    - If the map does not contain the default namespace, saves the default namespace in the map.
    - Returns the map.
  - Throws an error (`Invalid emulator state file: ${stateFile}`) if `asRecord(parsed)` is undefined.
  - Saves the default namespace in the map.
  - Returns the map.
- Saves the default namespace in the map.
- Calls `saveNamespacesToFile(stateFile, map, config.serializeState)`.
- Returns the map.

*Source: [server.ts:1271–1303](../../../../../packages/vibestack/src/emulate/server.ts#L1271-L1303)*

### `saveNamespacesToFile(stateFile, states, serializeState?)`

*Takes `stateFile` (optional text), `states` (`ReadonlyMap<string, S>`), and optional `serializeState` (function returning any value).*

```mermaid
flowchart TD
    s1(["saveNamespacesToFile"])
    s2{"the state file is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Object.create(null)"]
    s2 --> s4
    s5["For each [ns, value] in states"]
    s4 --> s5
    s6["Set envelope"]
    s5 --> s6
    s7["saveJsonAtomic(stateFile, envelope)"]
    s6 --> s7
```

- Returns if the state file is missing.
- Calls `Object.create(null)`.
- Walks through each entry (`ns` and `value`) in the states:
  - If `!(FORBIDDEN_KEYS.has(ns))`, updates `namespaces[ns] = serializeState ? serializeState(value) : value`.
- Sets the envelope to `{ __vibestackEmulatorState: 1, namespaces, }`.
- Calls `saveJsonAtomic(stateFile, envelope)` (Atomically write JSON to disk using a `0o600` temp file + rename.).

*Source: [server.ts:1305–1321](../../../../../packages/vibestack/src/emulate/server.ts#L1305-L1321)*

### `armFaultsFromParams(params, faults, explicitNamespace?)`

*Takes `params` (`Readonly<Record<string, unknown>>`), `faults` (`FaultArmory`), and optional `explicitNamespace` (text).*

```mermaid
flowchart TD
    s1(["armFaultsFromParams"])
    s2{"asBoolean(params.clear) is true?"}
    s1 --> s2
    s3["faults.clear(sanitizeNamespace(asString(par…"]
    s2 -- "Yes" --> s3
    s4["Set rules raw"]
    s2 --> s4
    s5["For each item in rulesRaw"]
    s4 --> s5
```

- When `asBoolean(params.clear)` is true:
  - Calls `faults.clear(sanitizeNamespace(asString(params.namespace)) ?? explicitNamespace)`.
  - Returns.
- Sets the rules raw to the parameters' rules when the parameters' rules is an array, otherwise `[params]`.
- Walks through each item in the rules raw:
  - Calls `asRecord(item)` (Safe narrow to plain record.).
  - When the rec exists:
    - Sets the fault path to asString(rec.path) ?? "*.
    - Calls `asNumber(rec.delayMs ?? rec.delay_ms)` (Safe narrow to finite number (parsing numeric strings from query/form payloads).).
    - Calls `asBoolean(rec.stall)` (Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).).
    - Calls `asBoolean(rec.dropConnection ?? rec.drop_connection)` (Safe narrow to boolean (parsing `"true"`/`"false"`/`"1"`/`"0"` from query/form payloads).).
    - Sets the raw status to nothing (`undefined`).
    - When the rec's status is present:
      - Calls `asNumber(rec.status)` (Safe narrow to finite number (parsing numeric strings from query/form payloads).).
      - Throws `InvalidFaultError` if the parsed status is missing.
      - Updates the raw status to `validateFaultStatus(parsedStatus)`.
    - Sets the status to the raw status (falling back to whether the delay milliseconds is missing and the stall is missing and `!dropConnection ? 503 : undefined`).
    - Calls `sanitizeHeadersRecord(rec.headers)`.
    - Calls `faults.arm({ method: asString(rec.method), path: faultPath, namespace: sanitizeNamespac…`.

*Source: [server.ts:1323–1364](../../../../../packages/vibestack/src/emulate/server.ts#L1323-L1364)*

### `handleSharedControl(parsed, res, config, ctx, peekState, resetNamespaceNoSave, resetAllNoSave, snapshotAll)`

*Takes `parsed` (`ParsedRequest`), `res` (`ServerResponse`), `config` (`EmulatorServerConfig<S>`), `ctx` (`EmulatorContext<S>`), `peekState` (function returning `S`), `resetNamespaceNoSave` (function returning nothing), `resetAllNoSave` (function returning nothing), and `snapshotAll` (function returning map from text to any value); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["handleSharedControl"])
    s2{"the parsed's pathname is /__control/reset a…?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the parsed's pathname is /__control/request…?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the parsed's pathname is /__control/state a…?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"the parsed's pathname is /__control/fault a…?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10{"the parsed's pathname is /__control/fault a…?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12{"the parsed's pathname is /__control/fault a…?"}
    s10 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14{"config.onControl?"}
    s12 --> s14
    s15["config.onControl(parsed, res, ctx)"]
    s14 -- "Yes" --> s15
    s16(["Return false"])
    s14 --> s16
```

- When the parsed's pathname is "/__control/reset" and the parsed's method is "POST":
  - Sets the target ns to `sanitizeNamespace(asString(parsed.params.namespace))` (falling back to the parsed's explicit namespace).
  - When `asBoolean(parsed.params.all)` is true:
    - Calls `resetAllNoSave()`.
  - Otherwise:
    - Sets the scope ns to the target ns (falling back to the ctx's namespace).
    - Calls `resetNamespaceNoSave(scopeNs)`.
  - Awaits `config.onReset?.(parsed.params, ctx)`.
  - Calls `ctx.save()`.
  - Calls `sendJson(res, 200, { ok: true, reset: true, namespace: asBoolean(parsed.params.all) ? "…` (Write a JSON response with CORS headers.).
  - Returns true.
- When the parsed's pathname is "/__control/requests" and the parsed's method is "GET":
  - Sets the query ns to the parsed's query namespace.
  - Sets the namespace filter to nothing (`undefined`) when the query ns is "*", otherwise `(sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
  - Calls `ctx.requests.list({ path: parsed.query.path, method: parsed.query.method, namespace: na…`.
  - Calls `sendJson(res, 200, { ok: true, requests })` (Write a JSON response with CORS headers.).
  - Returns true.
- When the parsed's pathname is "/__control/state" and the parsed's method is "GET":
  - When `asBoolean(parsed.query.all)` is true:
    - Calls `sendJson(res, 200, { ok: true, namespaces: snapshotAll() })` (Write a JSON response with CORS headers.).
    - Returns true.
  - Sets the target ns to `sanitizeNamespace(parsed.query.namespace)` (falling back to the ctx's namespace).
  - Calls `peekState(targetNs)`.
  - Sets the snapshot to `config.serializeState(state)` when `config.serializeState`, otherwise the state.
  - Calls `sendJson(res, 200, { ok: true, namespace: targetNs, state: snapshot })` (Write a JSON response with CORS headers.).
  - Returns true.
- When the parsed's pathname is "/__control/fault" and the parsed's method is "GET":
  - Sets the query ns to the parsed's query namespace.
  - Sets the target ns to nothing (`undefined`) when the query ns is "*", otherwise `(sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
  - Calls `sendJson(res, 200, { ok: true, armed: ctx.faults.list(targetNs) })` (Write a JSON response with CORS headers.).
  - Returns true.
- When the parsed's pathname is "/__control/fault" and the parsed's method is "POST":
  - Tries the following:
    - Calls `armFaultsFromParams(parsed.params, ctx.faults, parsed.explicitNamespace)`.
    If `error (error)` occurs:
      - When `error instanceof InvalidFaultError`:
        - Calls `sendJson(res, 400, { ok: false, error: "invalid_fault", detail: error.message })` (Write a JSON response with CORS headers.).
        - Returns true.
      - Throws `error`.
  - Calls `asString(parsed.params.namespace)` (Safe narrow to string.).
  - Sets the target ns to nothing (`undefined`) when the parameter ns is "*", otherwise `(sanitizeNamespace(paramNs) ?? parsed.explicitNamespa…`.
  - Calls `sendJson(res, 200, { ok: true, armed: ctx.faults.list(targetNs) })` (Write a JSON response with CORS headers.).
  - Returns true.
- When the parsed's pathname is "/__control/fault" and the parsed's method is "DELETE":
  - Sets the query ns to the parsed's query namespace (falling back to `asString(parsed.params.namespace)`).
  - Sets the target ns to nothing (`undefined`) when the query ns is "*", otherwise `(sanitizeNamespace(queryNs) ?? parsed.explicitNamespa…`.
  - Calls `ctx.faults.clear(targetNs)`.
  - Calls `sendJson(res, 200, { ok: true, cleared: true, armed: ctx.faults.list(targetNs) })` (Write a JSON response with CORS headers.).
  - Returns true.
- If `config.onControl`, delegates to `config.onControl(parsed, res, ctx)`.
- Returns false.

*Source: [server.ts:1366–1459](../../../../../packages/vibestack/src/emulate/server.ts#L1366-L1459)*

### `buildRequestCorsHeaders(incoming)`

*Takes `incoming` (`IncomingMessage`); returns map from text to text.*

Sets the request origin to the `origin` header, then returns `{ "access-control-allow-origin": reqOrigin, "access-control-allow-credentials": "true", v…` when the request origin is a string and `reqOrigin.trim()` is not "" and `!CRLF_RE.test(reqOrigin)`, otherwise returns an empty object.

*Source: [server.ts:1461–1471](../../../../../packages/vibestack/src/emulate/server.ts#L1461-L1471)*

### `buildPreflightHeaders(incoming, config)`

*Takes `incoming` (`IncomingMessage`) and `config` (`EmulatorServerConfig<S>`); returns `Readonly<Record<string, string>>`.*

- Sets the pathname to `new URL(incoming.url ?? "/", "http://127.0.0.1").pathname`.
- Calls `config.preflightHeaders?.(pathname)`.
- Sets the requested to `incoming.headers["access-control-request-headers"]`.
- Sets the allow headers to the custom allowed when the custom allowed is a string and `customAllowed.trim()` is not "", otherwise `…`.
- Sets the headers to `{ ...CORS_HEADERS, ...buildRequestCorsHeaders(incoming), }`.
- If the allow headers exists, updates `headers["access-control-allow-headers"] = allowHeaders`.
- Returns the headers.

*Source: [server.ts:1473–1494](../../../../../packages/vibestack/src/emulate/server.ts#L1473-L1494)*

### `createEmulatorServer(config)`

Create and start a zero-dep stateful loopback HTTP+SSE emulator server with namespace isolation, fault injection, request log, and `/__control/*` plane.

*Takes `config` (`EmulatorServerConfig<S>`); asynchronously returns `RunningEmulator<S>`.*

```mermaid
flowchart TD
    s1(["createEmulatorServer"])
    s2["safeNamespaceOrDefault(config.options?.defaul…"]
    s1 --> s2
    s3["Set state file"]
    s2 --> s3
    s4["Set maximum body bytes"]
    s3 --> s4
    s5["takes the larger of 1 and Math.floor(config.o…"]
    s4 --> s5
    s6["loadNamespacesFromFile(stateFile, defaultName…"]
    s5 --> s6
    s7["Set sse"]
    s6 --> s7
    s8["Set faults"]
    s7 --> s8
    s9["Set requests"]
    s8 --> s9
    s10["Set pending timers"]
    s9 --> s10
    s11["Set stopped"]
    s10 --> s11
    s12["Set sleepCancellable(ms, res)"]
    s11 --> s12
    s13["Set putState(safeNs, value)"]
    s12 --> s13
    s14["Set peekState(ns)"]
    s13 --> s14
    s15["Set getState(ns)"]
    s14 --> s15
    s16["Set setState(next, ns)"]
    s15 --> s16
    s17["Set save()"]
    s16 --> s17
    s18["Set resetNamespaceNoSave(ns)"]
    s17 --> s18
    s19["Set reset(ns)"]
    s18 --> s19
    s20["Set resetAllNoSave()"]
    s19 --> s20
    s21["Set listNamespaces()"]
    s20 --> s21
    s22["Set snapshotAll()"]
    s21 --> s22
    s23["Set makeContext(namespace)"]
    s22 --> s23
    s24["Set upgrade sockets"]
    s23 --> s24
    s25["http.createServer((incoming, outgoing) = { vo…"]
    s24 --> s25
```

- Calls `safeNamespaceOrDefault(config.options?.defaultNamespace, DEFAULT_NAMESPACE)`.
- Sets the state file to `config.options?.stateFile`.
- Sets the maximum body bytes to `config.options?.maxBodyBytes` (falling back to the default maximum body bytes (`DEFAULT_MAX_BODY_BYTES`)).
- Takes the larger of `1` and `Math.floor(config.options?.maxNamespaces ?? DEF…`.
- Calls `loadNamespacesFromFile(stateFile, defaultNamespace, config)`.
- Sets the sse to `new SseHub()`.
- Sets the faults to `new FaultArmory()`.
- Sets the requests to `new RequestLog(config.options?.maxRequestLog ?? DEFAULT_MAX_REQUEST_LOG)`.
- Sets the pending timers to `new Set<() => void>()`.
- Sets the stopped to false.
- Helper **`sleepCancellable(ms, res)`** — Returns `new Promise((resolve) => { if (stopped || res.destroyed || res.writableEnded) { resolve(f…`.
- Helper **`putState(safeNs, value)`:**
  - When the states already contains the safe ns:
    - Removes the safe ns from the states.
    - Saves the safe ns in the states.
    - Returns.
  - While the states' size is at least the maximum namespaces:
    - Sets the victim to nothing (`undefined`).
    - Walks through each key in `states.keys()`:
      - When the key is not the default namespace:
        - Updates the victim to the key.
        - Exits the loop.
    - If the victim is missing, exits the loop.
    - Removes the victim from the states.
  - Saves the safe ns in the states.
- Helper **`peekState(ns)`:**
  - Calls `safeNamespaceOrDefault(ns, defaultNamespace)`.
  - Looks up the safe ns in the states.
  - Returns the existing if the existing is present.
  - Delegates to `config.createInitial(safeNs)`.
- Helper **`getState(ns)`:**
  - Calls `safeNamespaceOrDefault(ns, defaultNamespace)`.
  - Looks up the safe ns in the states.
  - Returns the existing if the existing is present.
  - Calls `config.createInitial(safeNs)`.
  - Calls `putState(safeNs, fresh)`.
  - Returns the fresh.
- Helper **`setState(next, ns)`** — Calls `safeNamespaceOrDefault(ns, defaultNamespace)`, then calls `putState(safeNs, next)`.
- Helper **`save()`** — Calls `saveNamespacesToFile(stateFile, states, config.serializeState)`.
- Helper **`resetNamespaceNoSave(ns)`:**
  - Calls `safeNamespaceOrDefault(ns, defaultNamespace)`.
  - Calls `putState(safeNs, config.createInitial(safeNs))`.
  - Calls `faults.clear(safeNs, { includeUnscoped: true })`.
  - Calls `requests.clear(safeNs)`.
- Helper **`reset(ns)`** — Calls `resetNamespaceNoSave(ns)`, then calls `save()`.
- Helper **`resetAllNoSave()`:**
  - Calls `states.clear()`.
  - Saves the default namespace in the states.
  - Calls `faults.clear()`.
  - Calls `requests.clear()`.
- Helper **`listNamespaces()`** — Sorts `[...states.keys()]`.
- Helper **`snapshotAll()`:**
  - Calls `Object.create(null)`.
  - Walks through each entry (`ns` and `value`) in the states:
    - If `!(FORBIDDEN_KEYS.has(ns))`, updates `out[ns] = config.serializeState ? config.serializeState(value) : value`.
  - Returns the out.
- Helper **`makeContext(namespace)`** — Returns an object containing `namespace` and `setState`.
- Sets the upgrade sockets to `new Set<Duplex>()`.
- Calls `http.createServer((incoming, outgoing) => { void (async () => { const scope = config.sc…`.
- When `config.onUpgrade`:
  - Sets the handle upgrade to the config's on upgrade.
  - Helper **`server.on("upgrade")`:**
    - When the stopped exists or `socket.destroyed`:
      - Calls `socket.destroy()`.
      - Returns.
    - Adds the socket to the upgrade sockets.
    - Helper **`cleanup()`** — Removes the socket from the upgrade sockets.
    - Calls `socket.once("close", cleanup)`.
    - Calls `socket.once("error", cleanup)`.
    - Calls `normalizeHeaders(incoming.headers)`.
    - Calls `parseCookies(ownGet(headers, "cookie"))` (Parse a `Cookie` header into a safe key-value map.).
    - Calls `resolveNamespace(headers, cookies, defaultNamespace)` (Resolve request namespace from `x-vibestack-namespace` header, then `vibestack-ns` cookie, else default. Rejects prototype-polluting keys.).
    - Calls `makeContext(namespace)`.
    - Reads `void Promise.resolve() .then(() => handleUpgrade(incoming, socket, head, ctx)) .cat…`.
- Sets the requested port to `config.options?.port` (falling back to 0).
- Sets the host to config.options?.host ?? "127.0.0.1.
- Reads `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…`.
- Sets the port to `(server.address() as AddressInfo).port`.
- Sets the origin to ``http://${host}:${port}``.
- **`stop()`:**
  - Updates the stopped to true.
  - Walks through each cancel in `[...pendingTimers]`:
    - Calls `cancel()`.
  - Calls `pendingTimers.clear()`.
  - Calls `sse.closeAll()`.
  - Walks through each socket in `[...upgradeSockets]`:
    - If its destroyed is missing, calls `socket.destroy()`.
  - Calls `upgradeSockets.clear()`.
  - Reads `new Promise<void>((resolve) => { server.close(() => resolve()); server.closeAllConn…`.

*Source: [server.ts:1497–1754](../../../../../packages/vibestack/src/emulate/server.ts#L1497-L1754)*

### `createEmulatorControlClient(origin, defaultNamespace?, fetchImpl?)`

Create a typed client for `/__control/{reset,requests,state,fault}` on a running emulator server.

*Takes `origin` (text), optional `defaultNamespace` (text), and optional `fetchImpl` (same type as `fetch`); returns `EmulatorControlClient`.*

```mermaid
flowchart TD
    s1(["createEmulatorControlClient"])
    s2["origin.replace(/\/+$/, )"]
    s1 --> s2
    s3["Set callControl(method, pathname, options)"]
    s2 --> s3
    s4["service_impl"]
    s3 --> s4
```

- Strips trailing slashes from the origin.
- Helper **`callControl(method, pathname, options)`:**
  - Sets the headers to an empty object.
  - Sets the ns header to `options?.namespace` (falling back to the default namespace).
  - If the ns header exists and the ns header is not "*", updates `headers[NAMESPACE_HEADER] = nsHeader`.
  - If the options' body is not undefined, updates `headers["content-type"] = "application/json"`.
  - Awaits `fetchImpl(`${baseOrigin}${pathname}`, { method, headers, ...(options?.body !== undefine…`.
  - Awaits `res.text()`.
  - Sets the parsed to nothing (`undefined`).
  - When `text.trim()` is not "":
    - Tries to updates the parsed to `asRecord(JSON.parse(text) as unknown)`; if that fails, updates the parsed to nothing (`undefined`).
  - When the response's ok is missing:
    - Sets the detail to `asString(parsed?.detail) ?? asString(parsed?.error) ?? text.slice(0, 200)`.
    - Throws an error.
  - Throws an error (`Emulator control ${method} ${pathname} returned non-JSON payload`) if the parsed is missing.
  - Returns the parsed.
- **`reset(options)`:**
  - Sets the body to an empty object.
  - If `options?.all`, updates `body.all = true`.
  - Sets the target ns to `options?.namespace` (falling back to the default namespace).
  - If `!options?.all` and the target ns exists, updates `body.namespace = targetNs`.
  - Awaits `callControl("POST", "/__control/reset", { body, namespace: targetNs })`.
- **`requests(filter)`:**
  - Sets the parameters to `new URLSearchParams()`.
  - If `filter?.path`, saves "path" in the parameters.
  - If `filter?.method`, saves "method" in the parameters.
  - Sets the ns to the filter's namespace when the filter's namespace is not undefined, otherwise the default namespace.
  - If the ns exists, saves "namespace" in the parameters.
  - Calls `params.toString()`.
  - Awaits `callControl("GET", `/__control/requests${qs ? `?${qs}` : ""}`, { namespace: ns })`.
  - Throws an error ("Emulator control GET /__control/requests returned invalid payload") if the data's requests is not an array.
  - Returns the data's requests.
- **`state(options)`:**
  - Sets the parameters to `new URLSearchParams()`.
  - When `options?.all`:
    - Saves "all" in the parameters.
    - Awaits `callControl("GET", `/__control/state?${params.toString()}`)`.
    - Returns the data's namespaces.
  - Sets the ns to `options?.namespace` (falling back to the default namespace).
  - If the ns exists, saves "namespace" in the parameters.
  - Calls `params.toString()`.
  - Awaits `callControl("GET", `/__control/state${qs ? `?${qs}` : ""}`, { namespace: ns })`.
  - Returns the data's state.
- **`armFault(rule)`:**
  - Sets the body to `{ rules: rule }` when the rule is an array, otherwise the rule.
  - Sets the single ns to `(rule as FaultRuleInput).namespace` when the rule is not an array, otherwise nothing (`undefined`).
  - Awaits `callControl("POST", "/__control/fault", { body, namespace: singleNs ?? defaultNamespace…`.
  - Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.
- **`clearFaults(namespace)`:**
  - Sets the ns to the namespace when the namespace is present, otherwise the default namespace.
  - Sets the qs to ``?namespace=${encodeURIComponent(ns)}`` when the ns exists, otherwise "".
  - Awaits `callControl("DELETE", `/__control/fault${qs}`, { namespace: ns })`.
  - Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.
- **`listFaults(namespace)`:**
  - Sets the ns to the namespace when the namespace is present, otherwise the default namespace.
  - Sets the qs to ``?namespace=${encodeURIComponent(ns)}`` when the ns exists, otherwise "".
  - Awaits `callControl("GET", `/__control/fault${qs}`, { namespace: ns })`.
  - Returns `Array.isArray(data.armed) ? (data.armed as readonly FaultRule[]) : []`.

*Source: [server.ts:1767–1871](../../../../../packages/vibestack/src/emulate/server.ts#L1767-L1871)*
