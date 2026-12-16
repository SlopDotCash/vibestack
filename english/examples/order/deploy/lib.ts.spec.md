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

Sets the maximum body bytes (`MAX_BODY_BYTES`) to `16_384`.

*Source: [lib.ts:10](../../../../examples/order/deploy/lib.ts#L10)*

### `SAFE_ID`

*Returns `RegExp`.*

Sets the safe ID (`SAFE_ID`) to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:11](../../../../examples/order/deploy/lib.ts#L11)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [lib.ts:20–21](../../../../examples/order/deploy/lib.ts#L20-L21)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()`, then returns whether the normalized is "application/json" or the normalized starts with "application/json;".

*Source: [lib.ts:23–26](../../../../examples/order/deploy/lib.ts#L23-L26)*

### `sha256(text)`

*Takes `text` (`string`); asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:30–31](../../../../examples/order/deploy/lib.ts#L30-L31)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns `boolean`.*

- Returns false if the a's byte length is not the b's byte length.
- Sets the diff to 0.
- For let i = 0; i < a.byteLength; i += 1:
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns whether the diff is 0.

*Source: [lib.ts:33–40](../../../../examples/order/deploy/lib.ts#L33-L40)*

### `authenticateOrderSender(rawTokens, authHeader)`

*Takes `rawTokens` (`string | undefined`) and `authHeader` (`string | null`); asynchronously returns `Promise<{ readonly ok: true; readonly role: Role; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`.*

- Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }` if the raw tokens is not a string.
- Sets the table to the cached tokens when the cached tokens' raw is the raw tokens, otherwise nothing (`undefined`).
- When the table is missing:
  - Sets the parsed to nothing (`undefined`).
  - Tries to updates the parsed to `JSON.parse(rawTokens)`; if that fails, returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not valid JSON" }`.
  - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS must be a JSON object" }` if `!isRecord(parsed)`.
  - Sets the entries to an empty list.
  - For each `[token, name]` in `Object.entries(parsed)`:
    - Calls `parseSender(name)`.
    - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS contains an invalid entry" }` if the role is missing or the token is empty.
    - Appends `{ digest: await sha256(token), role }` to the entries.
  - Updates the table to `{ raw: rawTokens, entries }`.
  - Updates the cached tokens to the table.
- Sets the token to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns whether `{ ok: false, status: 401, error: "sign in: send Authorization: Bearer <token>" }` if the token is missing.
- Awaits `sha256(token)`.
- Sets the matched to nothing (`undefined`).
- Walks through each entry in the table's entries:
  - If `equalDigest(entry.digest, candidate)`, updates the matched to its role.
- Returns whether `{ ok: false, status: 401, error: "sign in: send Authorization: Bearer <token>" }` when the matched is missing, otherwise returns `{ ok: true, role: matched }`.

*Source: [lib.ts:49–93](../../../../examples/order/deploy/lib.ts#L49-L93)*

### `parseStoredOrderLogStrict(raw)`

*Takes `raw`; returns `Sent[]`.*

- Throws an error ("persisted legacy order log is not an array") if `!Array.isArray(raw)`.
- Sets the valid to an empty list.
- Walks through each item in the raw:
  - Throws an error ("persisted legacy order entry is not an object") if `!isRecord(item)`.
  - Calls `parseEvent(item.event)`.
  - Calls `parseSender(item.by)`.
  - Throws an error ("persisted legacy order entry failed validation") if the event is missing or the by is missing.
  - Appends `event` and `by` to the valid.
- Returns the valid.

*Source: [lib.ts:95–112](../../../../examples/order/deploy/lib.ts#L95-L112)*

### `parseOrderEventRowsStrict(rows)`

*Takes `rows` (`readonly { readonly event: string; readonly by_role: string…`); returns `Sent[]`.*

- Sets the log to an empty list.
- Walks through each row in the rows:
  - Sets the raw event to nothing (`undefined`).
  - Tries to updates the raw event to `JSON.parse(row.event)`; if that fails, throws an error ("persisted order_events row contains invalid JSON").
  - Calls `parseEvent(rawEvent)`.
  - Calls `parseSender(row.by_role)`.
  - Throws an error ("persisted order_events row failed validation") if the event is missing or the by is missing.
  - Appends `event` and `by` to the log.
- Returns the log.

*Source: [lib.ts:114–133](../../../../examples/order/deploy/lib.ts#L114-L133)*

### `parseOrderPath(method, pathname)`

*Takes `method` (`string`) and `pathname` (`string`); returns `OrderRoute`.*

- Sets the allowed to an empty list.
- Walks through each endpoint in the instances' endpoint:
  - Calls `endpoint.path.split(":id")`.
  - When the parts' length is 2:
    - Sets `[before, after]` to the parts.
    - When the pathname starts with before or the pathname does not end with after or the pathname's length is at most `before.length + after.length`:
      - Calls `pathname.slice(before.length, pathname.length - after.length)`.
      - When `!(raw.includes("/"))`:
        - Sets the ID to nothing (`undefined`).
        - Tries to updates the ID to `decodeURIComponent(raw)`; if that fails, returns `{ kind: "invalid" }`.
        - Returns `{ kind: "invalid" }` if `!SAFE_ID.test(id)`.
        - Calls `endpoint.method.toUpperCase()`.
        - Returns `{ kind: "ok", id, endpoint }` if the upper is the method.
        - If `!allowed.includes(upper)`, appends the upper to the allowed.
- Returns whether the allowed's length exceeds `0 ? { kind: "other method", allowed } : { kind: "none" }`.

*Source: [lib.ts:143–164](../../../../examples/order/deploy/lib.ts#L143-L164)*
