# Module Specification: `lib.ts`

- **Source:** `examples/order/deploy/lib.ts` (TypeScript, rev `8ad9248fb011`)
- **Coverage:** 16 explained · 1 partial · 0 opaque (17 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export class | `CorruptStateError` | extends Error | `lib.ts:L13-L18` |
| interface | `ParsedTokenTable` | readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly role: Role }[]` | `lib.ts:L42-L45` |
| export type | `Endpoint` | (typeof instances.Endpoint)[number] | `lib.ts:L135` |
| export type | `OrderRoute` | \| { readonly kind: "ok"; readonly id: string; readonly endpoint: Endpoint } \| { readonly kind: "invalid" } \| { readonly… | `lib.ts:L137-L141` |

## Behaviors

### `MAX_BODY_BYTES` (exported value)

- **Contract (declared/inferred):** Returns `16384`

**Execution sequence:**
1. Sets `MAX_BODY_BYTES` to `16_384`.

<details>
<summary>Details & Provenance (`lib.ts:L10`, status: explained)</summary>

- Raw return type: `16384`
- Source span: `examples/order/deploy/lib.ts:10-10` (offsets `151..188`, hash `e1bd1178e54e`)

</details>

### `SAFE_ID` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `SAFE_ID` to `/^[a-zA-Z0-9._-]{1,64}$/`.

<details>
<summary>Details & Provenance (`lib.ts:L11`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `examples/order/deploy/lib.ts:11-11` (offsets `189..237`, hash `84f8bf921f5b`)

</details>

### `isRecord` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`lib.ts:L20-L21`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/order/deploy/lib.ts:20-21` (offsets `383..532`, hash `6aca91f7bce7`)

</details>

### `isJsonContentType` (exported function)

- **Inputs:** `header: string | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `(header ?? "").trim().toLowerCase()`.
2. Returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

<details>
<summary>Details & Provenance (`lib.ts:L23-L26`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/order/deploy/lib.ts:23-26` (offsets `534..755`, hash `8120e5250984`)

</details>

### `sha256` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`

**Execution sequence:**
1. Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

<details>
<summary>Details & Provenance (`lib.ts:L30-L31`, status: explained)</summary>

- Raw return type: `Promise<Uint8Array<ArrayBufferLike>>`
- Source span: `examples/order/deploy/lib.ts:30-31` (offsets `793..931`, hash `bb440f8a8d48`)

</details>

### `equalDigest` (function)

- **Inputs:** `a: Uint8Array`, `b: Uint8Array`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `a.byteLength !== b.byteLength`:
   1. Returns `false`.
2. Sets `diff` to `0`.
3. **Loops (for)** over `let i = 0; i < a.byteLength; i += 1`:
   1. Mutates state: diff |= a[i]! ^ b[i]!.
4. Returns `diff === 0`.

<details>
<summary>Details & Provenance (`lib.ts:L33-L40`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/order/deploy/lib.ts:33-40` (offsets `933..1165`, hash `911ec2313c4f`)

</details>

### `authenticateOrderSender` (exported function)

- **Inputs:** `rawTokens: string | undefined`, `authHeader: string | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: true; readonly role: Role; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`

**Execution sequence:**
1. **If** `typeof rawTokens !== "string"`:
   1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }`.
2. Sets `table` to `cachedTokens?.raw === rawTokens ? cachedTokens : undefined`.
3. **If** `!table`:
   1. Sets `parsed` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: parsed = JSON.parse(rawTokens).
      **On failure** (`any exception`):
         1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not valid JSON" }`.
   3. **If** `!isRecord(parsed)`:
      1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS must be a JSON object" }`.
   4. Sets `entries` to `[]`.
   5. **Loops (for-of)** over `const [token, name] of Object.entries(parsed)`:
      1. Stores as `role`: Calls `parseSender(name)`.
      2. **If** `role === undefined || token.length === 0`:
         1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS contains an invalid entry" }`.
      3. Calls `entries.push({ digest: await sha256(token), role })`.
   6. Mutates state: table = { raw: rawTokens, entries }.
   7. Mutates state: cachedTokens = table.
4. Sets `token` to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
5. **If** `token === undefined`:
   1. Returns `{ ok: false, status: 401, error: "sign in: send Authorization: Bearer <token>" }`.
6. Stores as `candidate`: Awaits `sha256(token)`.
7. Sets `matched` to `undefined`.
8. **Loops (for-of)** over `const entry of table.entries`:
   1. **If** `equalDigest(entry.digest, candidate)`:
      1. Mutates state: matched = entry.role.
9. **If** `matched === undefined`:
   1. Returns `{ ok: false, status: 401, error: "sign in: send Authorization: Bearer <token>" }`.
10. Returns `{ ok: true, role: matched }`.

<details>
<summary>Details & Provenance (`lib.ts:L49-L93`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: true; readonly role: Role; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`
- Source span: `examples/order/deploy/lib.ts:49-93` (offsets `1357..3138`, hash `b58cdae9b5e3`)

</details>

### `parseStoredOrderLogStrict` (exported function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `Sent[]`

**Execution sequence:**
1. **If** `!Array.isArray(raw)`:
   1. **Throws** `new CorruptStateError("persisted legacy order log is not an array")`.
2. Sets `valid` to `[]`.
3. **Loops (for-of)** over `const item of raw`:
   1. **If** `!isRecord(item)`:
      1. **Throws** `new CorruptStateError("persisted legacy order entry is not an object")`.
   2. Stores as `event`: Calls `parseEvent(item.event)`.
   3. Stores as `by`: Calls `parseSender(item.by)`.
   4. **If** `event === undefined || by === undefined`:
      1. **Throws** `new CorruptStateError("persisted legacy order entry failed validation")`.
   5. Calls `valid.push({ event, by })`.
4. Returns `valid`.

<details>
<summary>Details & Provenance (`lib.ts:L95-L112`, status: explained)</summary>

- Raw return type: `Sent[]`
- Source span: `examples/order/deploy/lib.ts:95-112` (offsets `3140..3768`, hash `2811ab510c02`)

</details>

### `parseOrderEventRowsStrict` (exported function)

- **Inputs:** `rows: readonly { readonly event: string; readonly by_…`
- **Contract (declared/inferred):** Returns `Sent[]`

**Execution sequence:**
1. Sets `log` to `[]`.
2. **Loops (for-of)** over `const row of rows`:
   1. Sets `rawEvent` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: rawEvent = JSON.parse(row.event).
      **On failure** (`any exception`):
         1. **Throws** `new CorruptStateError("persisted order_events row contains invalid JSON")`.
   3. Stores as `event`: Calls `parseEvent(rawEvent)`.
   4. Stores as `by`: Calls `parseSender(row.by_role)`.
   5. **If** `event === undefined || by === undefined`:
      1. **Throws** `new CorruptStateError("persisted order_events row failed validation")`.
   6. Calls `log.push({ event, by })`.
3. Returns `log`.

<details>
<summary>Details & Provenance (`lib.ts:L114-L133`, status: explained)</summary>

- Raw return type: `Sent[]`
- Source span: `examples/order/deploy/lib.ts:114-133` (offsets `3770..4409`, hash `5a39bad6569d`)

</details>

### `parseOrderPath` (exported function)

- **Inputs:** `method: string`, `pathname: string`
- **Contract (declared/inferred):** Returns `OrderRoute`

**Execution sequence:**
1. Sets `allowed` to `[]`.
2. **Loops (for-of)** over `const endpoint of instances.Endpoint`:
   1. Stores as `parts`: Calls `endpoint.path.split(":id")`.
   2. **If** `parts.length !== 2`:
      1. **[Opaque expression]** `continue;` (`lib.ts:L147`).
   3. Sets `[before, after]` to `parts`.
   4. **If** `!pathname.startsWith(before) || !pathname.endsWith(after) || pathname.length <=…`:
      1. **[Opaque expression]** `continue;` (`lib.ts:L149`).
   5. Stores as `raw`: Calls `pathname.slice(before.length, pathname.length - after.length)`.
   6. **If** `raw.includes("/")`:
      1. **[Opaque expression]** `continue;` (`lib.ts:L151`).
   7. Sets `id` to `undefined`.
   8. **Runs protected scope** with failure handling:
      1. Mutates state: id = decodeURIComponent(raw).
      **On failure** (`any exception`):
         1. Returns `{ kind: "invalid" }`.
   9. **If** `!SAFE_ID.test(id)`:
      1. Returns `{ kind: "invalid" }`.
   10. Stores as `upper`: Calls `endpoint.method.toUpperCase()`.
   11. **If** `upper === method`:
      1. Returns `{ kind: "ok", id, endpoint }`.
   12. **If** `!allowed.includes(upper)`:
      1. Calls `allowed.push(upper)`.
3. Returns `allowed.length > 0 ? { kind: "other method", allowed } : { kind: "none" }`.

<details>
<summary>Details & Provenance (`lib.ts:L143-L164`, status: explained)</summary>

- Raw return type: `OrderRoute`
- Source span: `examples/order/deploy/lib.ts:143-164` (offsets `4715..5691`, hash `da442c9454c6`)

</details>
