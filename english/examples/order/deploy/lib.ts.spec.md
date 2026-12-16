# lib.ts

*Source: [examples/order/deploy/lib.ts](../../../../examples/order/deploy/lib.ts) · TypeScript · rev `8ad9248fb011`*

## Types & Contracts

- **`CorruptStateError`** *(class)* — extends Error · [lib.ts:13–18](../../../../examples/order/deploy/lib.ts#L13-L18)
- **`ParsedTokenTable`** *(interface)* — readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly role: Role }[]` · [lib.ts:42–45](../../../../examples/order/deploy/lib.ts#L42-L45)
- **`Endpoint`** *(type)* — (typeof instances.Endpoint)[number] · [lib.ts:135](../../../../examples/order/deploy/lib.ts#L135)
- **`OrderRoute`** *(type)* — { readonly kind: "ok"; readonly id: string; readonly endpoint: Endpoint } | { readonly kind: "invalid" } | { readonly kind: "other method"; readonly allowed: readonly string[] } | { readonly kind: "none" } · [lib.ts:137–141](../../../../examples/order/deploy/lib.ts#L137-L141)

## Behavior

### `MAX_BODY_BYTES`

*Returns `16384`.*

Sets `MAX_BODY_BYTES` to `16_384`.

*Source: [lib.ts:10](../../../../examples/order/deploy/lib.ts#L10)*

### `SAFE_ID`

*Returns `RegExp`.*

Sets `SAFE_ID` to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:11](../../../../examples/order/deploy/lib.ts#L11)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [lib.ts:20–21](../../../../examples/order/deploy/lib.ts#L20-L21)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()` (as `normalized`), then returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

*Source: [lib.ts:23–26](../../../../examples/order/deploy/lib.ts#L23-L26)*

### `sha256(text)`

*Takes `text` (`string`); asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:30–31](../../../../examples/order/deploy/lib.ts#L30-L31)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns `boolean`.*

- Returns `false` if `a.byteLength` is not `b.byteLength`.
- Sets `diff` to `0`.
- **For let i = 0; i < a.byteLength; i += 1:**
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns `diff === 0`.

*Source: [lib.ts:33–40](../../../../examples/order/deploy/lib.ts#L33-L40)*

### `authenticateOrderSender(rawTokens, authHeader)`

*Takes `rawTokens` (`string | undefined`) and `authHeader` (`string | null`); asynchronously returns `Promise<{ readonly ok: true; readonly role: Role; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`.*

- Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }` if `rawTokens` is not a string.
- Sets `table` to `cachedTokens` when `cachedTokens?.raw` is `rawTokens`, otherwise `undefined`.
- **If** `table` is missing or false:
  - Sets `parsed` to `undefined`.
  - Tries to updates `parsed = JSON.parse(rawTokens)`; if that fails, returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not valid JSON" }`.
  - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS must be a JSON object" }` if `!isRecord(parsed)`.
  - Sets `entries` to `[]`.
  - **For each `[token, name]` in `Object.entries(parsed)`:**
    - Calls `parseSender(name)` (as `role`).
    - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS contains an invalid entry" }` if `role` is missing or `token` is empty.
    - Appends `{ digest: await sha256(token), role }` to `entries`.
  - Updates `table = { raw: rawTokens, entries }`.
  - Updates `cachedTokens = table`.
- Sets `token` to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns `{ ok: false, status: 401, error: "sign in: send Authorization: Bearer <token>" }` if `token` is missing.
- Awaits `sha256(token)` (as `candidate`).
- Sets `matched` to `undefined`.
- **For each `entry` in `table.entries`:**
  - If `equalDigest(entry.digest, candidate)`, updates `matched = entry.role`.
- Returns `{ ok: false, status: 401, error: "sign in: send Authorization: Bearer <token>" }` if `matched` is missing.
- Returns `{ ok: true, role: matched }`.

*Source: [lib.ts:49–93](../../../../examples/order/deploy/lib.ts#L49-L93)*

### `parseStoredOrderLogStrict(raw)`

*Takes `raw`; returns `Sent[]`.*

- Throws `CorruptStateError` ("persisted legacy order log is not an array") if `!Array.isArray(raw)`.
- Sets `valid` to `[]`.
- **For each `item` in `raw`:**
  - Throws `CorruptStateError` ("persisted legacy order entry is not an object") if `!isRecord(item)`.
  - Calls `parseEvent(item.event)` (as `event`).
  - Calls `parseSender(item.by)` (as `by`).
  - Throws `CorruptStateError` ("persisted legacy order entry failed validation") if `event` is missing or `by` is missing.
  - Appends `{ event, by }` to `valid`.
- Returns `valid`.

*Source: [lib.ts:95–112](../../../../examples/order/deploy/lib.ts#L95-L112)*

### `parseOrderEventRowsStrict(rows)`

*Takes `rows` (`readonly { readonly event: string; readonly by_role: string…`); returns `Sent[]`.*

- Sets `log` to `[]`.
- **For each `row` in `rows`:**
  - Sets `rawEvent` to `undefined`.
  - Tries to updates `rawEvent = JSON.parse(row.event)`; if that fails, throws `CorruptStateError` ("persisted order_events row contains invalid JSON").
  - Calls `parseEvent(rawEvent)` (as `event`).
  - Calls `parseSender(row.by_role)` (as `by`).
  - Throws `CorruptStateError` ("persisted order_events row failed validation") if `event` is missing or `by` is missing.
  - Appends `{ event, by }` to `log`.
- Returns `log`.

*Source: [lib.ts:114–133](../../../../examples/order/deploy/lib.ts#L114-L133)*

### `parseOrderPath(method, pathname)`

*Takes `method` (`string`) and `pathname` (`string`); returns `OrderRoute`.*

- Sets `allowed` to `[]`.
- **For each `endpoint` in `instances.Endpoint`:**
  - Calls `endpoint.path.split(":id")` (as `parts`).
  - If `parts.length` is not `2`, skips to the next iteration.
  - Sets `[before, after]` to `parts`.
  - If `pathname` does not start with `before` or `pathname` does not end with `after` or `pathname.length` is at most `before.length + after.length`, skips to the next iteration.
  - Calls `pathname.slice(before.length, pathname.length - after.length)` (as `raw`).
  - If `raw.includes("/")`, skips to the next iteration.
  - Sets `id` to `undefined`.
  - Tries to updates `id = decodeURIComponent(raw)`; if that fails, returns `{ kind: "invalid" }`.
  - Returns `{ kind: "invalid" }` if `!SAFE_ID.test(id)`.
  - Calls `endpoint.method.toUpperCase()` (as `upper`).
  - Returns `{ kind: "ok", id, endpoint }` if `upper` is `method`.
  - If `!allowed.includes(upper)`, appends `upper` to `allowed`.
- Returns `allowed.length > 0 ? { kind: "other method", allowed } : { kind: "none" }`.

*Source: [lib.ts:143–164](../../../../examples/order/deploy/lib.ts#L143-L164)*
