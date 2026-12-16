# Module Specification: `redact.ts`

- **Source:** `packages/vibestack/src/redact.ts` (TypeScript, rev `d3997de2b726`)
- **Coverage:** 52 explained · 0 partial · 0 opaque (52 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `SecretPattern` | readonly `name: string`, readonly `regex: RegExp` | `redact.ts:L82-L85` |
| export interface | `SecretMatch` | readonly `path: string`, readonly `reason: string` — *Intent: Detected unredacted secret finding produced by {@link findSecrets}.* | `redact.ts:L135-L138` |
| export class | `SecretLeakError` | extends Error — *Intent: Error raised by {@link assertNoSecrets} whenever an unredacted secret is detected.* | `redact.ts:L141-L150` |

## Behaviors

### `REDACTED` (exported value)

- **Author intent (jsdoc):** Canonical placeholder replacing redacted secrets.
- **Contract (declared/inferred):** Returns `"[REDACTED]"`

**Execution sequence:**
1. Sets `REDACTED` to `"[REDACTED]"`.

<details>
<summary>Details & Provenance (`redact.ts:L2`, status: explained)</summary>

- Raw return type: `"[REDACTED]"`
- Source span: `packages/vibestack/src/redact.ts:2-2` (offsets `57..94`, hash `7bb9cc2f78f5`)

</details>

### `hasOnlyKeys` (function)

- **Inputs:** `rec: Record<string, unknown>`, `allowed: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `keys`: Calls `Object.keys(rec)`.
2. Returns result of: Calls `keys.every((k) => allowed.includes(k))`.

<details>
<summary>Details & Provenance (`redact.ts:L152-L155`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:152-155` (offsets `4980..5153`, hash `89942dcd2514`)

</details>

### `isShapeNodeLike` (exported function)

- **Author intent (jsdoc):** Structural runtime check for `ShapeNode` descriptors (holds only type tags, never raw secret values).
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `typeof value !== "object" || value === null || Array.isArray(value)`:
   1. Returns `false`.
2. Sets `rec` to `value`.
3. Sets `kind` to `rec.kind`.
4. **If** `typeof kind !== "string"`:
   1. Returns `false`.
5. **Matches** `kind`:
   **When** `"null"`:
   **When** `"boolean"`:
   **When** `"unknown"`:
      1. Returns result of: Calls `hasOnlyKeys(rec, ["kind"])`.
   **When** `"number"`:
      1. Returns `hasOnlyKeys(rec, ["kind", "volatile"]) && (rec.volatile === undefined || rec.volatile ===…`.
   **When** `"string"`:
      1. Returns `hasOnlyKeys(rec, ["kind", "volatile"]) && (rec.volatile === undefined || (typeof rec.vola…`.
   **When** `"array"`:
      1. Returns `hasOnlyKeys(rec, ["kind", "item", "empty"]) && isShapeNodeLike(rec.item) && (rec.empty ==…`.
   **When** `"object"`:
      1. **If** `!hasOnlyKeys(rec, ["kind", "fields"])`:
         1. Returns `false`.
      2. **If** `typeof rec.fields !== "object" || rec.fields === null || Array.isArray(rec.fiel…`:
         1. Returns `false`.
      3. Returns result of: Calls `Object.values(rec.fields as Record<string, unknown>).every((v) => isShapeNodeLike(v))`.
   **When** `"union"`:
      1. Returns `hasOnlyKeys(rec, ["kind", "variants"]) && Array.isArray(rec.variants) && rec.variants.eve…`.
   **When** `default`:
      1. Returns `false`.

<details>
<summary>Details & Provenance (`redact.ts:L158-L199`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:158-199` (offsets `5264..6748`, hash `d500ebb98fbd`)

</details>

### `isResponseShapeLike` (exported function)

- **Author intent (jsdoc):** Structural runtime check for `ResponseShape` descriptors.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `typeof value !== "object" || value === null || Array.isArray(value)`:
   1. Returns `false`.
2. Sets `rec` to `value`.
3. Returns `hasOnlyKeys(rec, ["status", "contentType", "body"]) && typeof rec.status === "number" && …`.

<details>
<summary>Details & Provenance (`redact.ts:L202-L211`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:202-211` (offsets `6815..7202`, hash `c97d4eb4e853`)

</details>

### `splitIdentifierWords` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `key .replace(/([a-z0-9])([A-Z])/g, "$1_$2") .toLowerCase() .split(/[^a-z0-9]+/) .filter…`.

<details>
<summary>Details & Provenance (`redact.ts:L213-L219`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/redact.ts:213-219` (offsets `7204..7383`, hash `9a177503b61e`)

</details>

### `isSecretKeyName` (exported function)

- **Author intent (jsdoc):** Determine whether a JSON/object key name denotes a sensitive credential field (singular or plural).
- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `lower`: Calls `key.toLowerCase()`.
2. **If** `SAFE_TELEMETRY_KEYS.has(lower)`:
   1. Returns `false`.
3. Stores as `words`: Calls `splitIdentifierWords(key)`.
4. **If** `words.length === 0`:
   1. Returns `false`.
5. Stores as `normalized`: Calls `words.join("_")`.
6. **If** `SAFE_TELEMETRY_KEYS.has(normalized)`:
   1. Returns `false`.
7. **Loops (for-of)** over `const word of words`:
   1. **If** `word === "secret" || word === "secrets" || word === "password" || word === "pas…`:
      1. Returns `true`.
8. Stores as `last`: Calls `words.at(-1)`.
9. **If** `last === "key" || last === "keys" || last === "token" || last === "tokens" || l…`:
   1. Returns `true`.
10. **If** `words[0] === "auth" || words[0] === "oauth"`:
   1. Returns `true`.
11. Returns `false`.

<details>
<summary>Details & Provenance (`redact.ts:L222-L270`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:222-270` (offsets `7492..8748`, hash `5376a618c4e2`)

</details>

### `isSecretHeaderName` (exported function)

- **Author intent (jsdoc):** Determine whether an HTTP header name is sensitive and must be redacted.
- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `lower`: Calls `name.toLowerCase()`.
2. Returns `SECRET_HEADER_EXACT.has(lower) || SECRET_HEADER_FRAGMENT.test(lower)`.

<details>
<summary>Details & Provenance (`redact.ts:L273-L276`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:273-276` (offsets `8830..9006`, hash `6964341e7cc9`)

</details>

### `isSecretParamName` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `lower`: Calls `name.toLowerCase()`.
2. Returns `SECRET_QUERY_EXACT.has(lower) || isSecretKeyName(name)`.

<details>
<summary>Details & Provenance (`redact.ts:L278-L281`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:278-281` (offsets `9008..9162`, hash `cccd6f94b1c6`)

</details>

### `isRedactedToken` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `value === REDACTED || value === ""`:
   1. Returns `true`.
2. **Runs protected scope** with failure handling:
   1. Returns `decodeURIComponent(value) === REDACTED`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`redact.ts:L283-L290`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:283-290` (offsets `9164..9364`, hash `3f4582c0238f`)

</details>

### `redactPatternMatches` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `text`.
2. **Loops (for-of)** over `const pattern of SECRET_VALUE_PATTERNS`:
   1. Mutates state: pattern.regex.lastIndex = 0.
   2. Mutates state: out = out.replace(pattern.regex, REDACTED).
3. Returns `out`.

<details>
<summary>Details & Provenance (`redact.ts:L292-L299`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/redact.ts:292-299` (offsets `9366..9587`, hash `800fa9e12f07`)

</details>

### `redactParamString` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!raw`:
   1. Returns `raw`.
2. **If** `!raw.includes("=")`:
   1. Returns result of: Calls `redactPatternMatches(raw)`.
3. Sets `next` to `new URLSearchParams()`.
4. **Loops (for-of)** over `const [k, v] of new URLSearchParams(raw)`:
   1. **If** `isSecretParamName(k)`:
      1. Calls `next.append(k, v === "" ? "" : REDACTED)`.
      **Otherwise:**
         1. Calls `next.append(k, redactPatternMatches(v))`.
5. Returns result of: Calls `next.toString().replaceAll("%5BREDACTED%5D", REDACTED)`.

<details>
<summary>Details & Provenance (`redact.ts:L301-L313`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/redact.ts:301-313` (offsets `9589..10028`, hash `dcf2104bbd75`)

</details>

### `isRelativeUrlString` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `value.startsWith("/") && (value.includes("?") || value.includes("#"))`.

<details>
<summary>Details & Provenance (`redact.ts:L315-L317`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:315-317` (offsets `10030..10166`, hash `cf8d63600729`)

</details>

### `isUrlHeaderName` (function)

- **Inputs:** `lowerKey: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `lowerKey === "location" || lowerKey === "referer" || lowerKey === "referrer" || URL_LIKE_…`.

<details>
<summary>Details & Provenance (`redact.ts:L319-L321`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:319-321` (offsets `10168..10341`, hash `167523b85cc1`)

</details>

### `isSolanaKeypairBytes` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Array.isArray(value) && value.length === 64 && value.every((n) => typeof n === "number" &…`.

<details>
<summary>Details & Provenance (`redact.ts:L323-L329`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:323-329` (offsets `10343..10563`, hash `b4d173aab1cb`)

</details>

### `hasEvmKeyContext` (function)

- **Inputs:** `currentKey?: string`, `inheritedSecretKey?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Boolean( (currentKey && EVM_PRIVATE_KEY_CONTEXT_RE.test(currentKey)) || (inheritedSecre…`.

<details>
<summary>Details & Provenance (`redact.ts:L331-L336`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:331-336` (offsets `10565..10824`, hash `0db98c8e1908`)

</details>

### `hasSolanaKeypairContext` (function)

- **Inputs:** `currentKey?: string`, `inheritedSecretKey?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Boolean( (currentKey && SOLANA_KEYPAIR_CONTEXT_RE.test(currentKey)) || (inheritedSecret…`.

<details>
<summary>Details & Provenance (`redact.ts:L338-L343`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:338-343` (offsets `10826..11090`, hash `886090c27c36`)

</details>

### `redactContextualEvmPrivateKeys` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Mutates state: EVM_PRIVATE_KEY_RE.lastIndex = 0.
2. Returns result of: Calls `text.replace(EVM_PRIVATE_KEY_RE, REDACTED)`.

<details>
<summary>Details & Provenance (`redact.ts:L345-L348`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/redact.ts:345-348` (offsets `11092..11246`, hash `45120b8fe974`)

</details>

### `containsEvmPrivateKey` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Mutates state: EVM_PRIVATE_KEY_RE.lastIndex = 0.
2. Returns result of: Calls `EVM_PRIVATE_KEY_RE.test(text)`.

<details>
<summary>Details & Provenance (`redact.ts:L350-L353`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:350-353` (offsets `11248..11381`, hash `addaf1737366`)

</details>

### `redactInlineParamsAndPatterns` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Mutates state: INLINE_SECRET_PARAM_RE.lastIndex = 0.
2. Stores as `scrubbed`: Calls `text.replace(INLINE_SECRET_PARAM_RE, (full, sep: string, param: string, val: string) =>…`.
3. Returns result of: Calls `redactPatternMatches(scrubbed)`.

<details>
<summary>Details & Provenance (`redact.ts:L355-L361`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/redact.ts:355-361` (offsets `11383..11704`, hash `bdc938490a81`)

</details>

### `redactParsedUrl` (function)

- **Inputs:** `rawUrl: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `isAbsolute`: Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)`.
2. Sets `isRelative` to `!isAbsolute && (rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
3. **If** `!isAbsolute && !isRelative`:
   1. Returns `undefined`.
4. **Runs protected scope** with failure handling:
   1. Sets `parsed` to `isAbsolute ? new URL(rawUrl) : new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
   2. **If** `parsed.username`:
      1. Mutates state: parsed.username = REDACTED.
   3. **If** `parsed.password`:
      1. Mutates state: parsed.password = REDACTED.
   4. **If** `parsed.search`:
      1. Sets `nextParams` to `new URLSearchParams()`.
      2. **Loops (for-of)** over `const [key, value] of parsed.searchParams`:
         1. **If** `isSecretParamName(key)`:
            1. Calls `nextParams.append(key, value === "" ? "" : REDACTED)`.
            **Otherwise:**
               1. Calls `nextParams.append(key, redactPatternMatches(value))`.
      3. Stores as `serialized`: Calls `nextParams.toString().replaceAll("%5BREDACTED%5D", REDACTED)`.
      4. Mutates state: parsed.search = serialized ? `?${serialized}` : "".
   5. **If** `parsed.hash && parsed.hash.length > 1`:
      1. Stores as `frag`: Calls `parsed.hash.slice(1)`.
      2. Mutates state: parsed.hash = `#${redactParamString(frag)}`.
   6. Stores as `pathname`: Calls `redactPatternMatches(parsed.pathname)`.
   7. **If** `isAbsolute && RPC_PATH_HOST_RE.test(parsed.hostname)`:
      1. Mutates state: pathname = pathname.replace(RPC_PATH_KEY_RE, `$1${REDACTED}$3`).
   8. Mutates state: parsed.pathname = pathname.
   9. Stores as `full`: Calls `parsed.toString()`.
   10. **If** `!isAbsolute && full.startsWith(RELATIVE_URL_SENTINEL_ORIGIN)`:
      1. Stores as `stripped`: Calls `full.slice(RELATIVE_URL_SENTINEL_ORIGIN.length)`.
      2. **If** `rawUrl.startsWith("?") || rawUrl.startsWith("#")`:
         1. Returns result of: Calls `stripped.replace(/^\//, "")`.
      3. Returns `stripped`.
   11. Returns `full`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`redact.ts:L363-L404`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/redact.ts:363-404` (offsets `11706..13450`, hash `f6be14b3c1b9`)

</details>

### `redactUrl` (exported function)

- **Author intent (jsdoc):** Redact userinfo, secret query parameters, secret `#fragment` parameters, and inline secret patterns from absolute or relative URLs.
- **Inputs:** `rawUrl: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `parsed`: Calls `redactParsedUrl(rawUrl)`.
2. **If** `parsed !== undefined`:
   1. Returns `parsed`.
3. Returns result of: Calls `redactStringSecrets(rawUrl)`. *(callee intent: Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.)*

<details>
<summary>Details & Provenance (`redact.ts:L407-L411`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/redact.ts:407-411` (offsets `13591..13767`, hash `c02bddf43c27`)

</details>

### `redactStringSecrets` (exported function)

- **Author intent (jsdoc):** Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!text || text === REDACTED`:
   1. Returns `text`.
2. **If** `isRelativeUrlString(text)`:
   1. Stores as `parsed`: Calls `redactParsedUrl(text)`.
   2. **If** `parsed !== undefined`:
      1. Returns result of: Calls `redactInlineParamsAndPatterns(parsed)`.
3. Mutates state: INLINE_ABSOLUTE_URL_RE.lastIndex = 0.
4. Stores as `out`: Calls `text.replace(INLINE_ABSOLUTE_URL_RE, (matchedUrl) => redactParsedUrl(matchedUrl) ?? red…`.
5. Returns result of: Calls `redactInlineParamsAndPatterns(out)`.

<details>
<summary>Details & Provenance (`redact.ts:L414-L423`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/redact.ts:414-423` (offsets `13910..14402`, hash `6514fc19ea35`)

</details>

### `redactHeaders` (exported function)

- **Author intent (jsdoc):** Redact sensitive HTTP headers (auth, cookies, API keys, signatures), URL headers (`location`), and inline secret tokens.
- **Inputs:** `headers: Readonly<Record<string, string | readonly strin…`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. **Loops (for-of)** over `const [rawKey, rawValue] of Object.entries(headers)`:
   1. **If** `rawValue === undefined`:
      1. **[Opaque expression]** `continue;` (`redact.ts:L431`).
   2. Stores as `key`: Calls `rawKey.toLowerCase()`.
   3. **If** `FORBIDDEN_KEYS.has(key)`:
      1. **[Opaque expression]** `continue;` (`redact.ts:L433`).
   4. Sets `joined` to `typeof rawValue === "string" ? rawValue : rawValue.join(", ")`.
   5. **If** `isSecretHeaderName(key)`:
      1. Mutates state: out[key] = joined === "" ? "" : REDACTED.
      **Otherwise:**
         1. **If** `isUrlHeaderName(key)`:
            1. Mutates state: out[key] = redactUrl(joined).
            **Otherwise:**
               1. Mutates state: out[key] = redactStringSecrets(joined).
3. Returns `out`.

<details>
<summary>Details & Provenance (`redact.ts:L426-L444`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/redact.ts:426-444` (offsets `14532..15219`, hash `070f8a1d327c`)

</details>

### `redactHeadersObject` (function)

- **Inputs:** `headersObj: Record<string, unknown>`, `seen: WeakSet<object>`
- **Contract (declared/inferred):** Returns `Record<string, unknown>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. **Loops (for-of)** over `const [rawKey, entry] of Object.entries(headersObj)`:
   1. **If** `FORBIDDEN_KEYS.has(rawKey)`:
      1. **[Opaque expression]** `continue;` (`redact.ts:L452`).
   2. Stores as `lower`: Calls `rawKey.toLowerCase()`.
   3. **If** `isSecretHeaderName(lower)`:
      1. **If** `typeof entry === "string"`:
         1. Mutates state: out[rawKey] = entry.length === 0 ? "" : REDACTED.
         **Otherwise:**
            1. **If** `entry !== null && typeof entry === "object"`:
               1. Mutates state: out[rawKey] = redactValueInner(entry, seen, rawKey, rawKey).
               **Otherwise:**
                  1. Mutates state: out[rawKey] = entry.
      **Otherwise:**
         1. **If** `isUrlHeaderName(lower)`:
            1. **If** `typeof entry === "string"`:
               1. Mutates state: out[rawKey] = redactUrl(entry).
               **Otherwise:**
                  1. Mutates state: out[rawKey] = redactValueInner(entry, seen, undefined, rawKey).
            **Otherwise:**
               1. Mutates state: out[rawKey] = redactValueInner(entry, seen, undefined, rawKey).
3. Returns `out`.

<details>
<summary>Details & Provenance (`redact.ts:L446-L473`, status: explained)</summary>

- Raw return type: `Record<string, unknown>`
- Source span: `packages/vibestack/src/redact.ts:446-473` (offsets `15221..16177`, hash `47b0407f98d4`)

</details>

### `redactValueInner` (function)

- **Inputs:** `value: unknown`, `seen: WeakSet<object>`, `inheritedSecretKey?: string`, `currentKey?: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. **If** `typeof value === "string"`:
   1. **If** `inheritedSecretKey !== undefined`:
      1. Returns `value.length === 0 ? "" : REDACTED`.
   2. Sets `scrubbed` to `currentKey && URL_LIKE_KEY.test(currentKey) ? redactUrl(value) : redactStringSecret…`.
   3. Returns `hasEvmKeyContext(currentKey, inheritedSecretKey) ? redactContextualEvmPrivateKeys(scrubbe…`.
2. **If** `value === null || typeof value !== "object"`:
   1. Returns `value`.
3. **If** `seen.has(value)`:
   1. Returns `"[Circular]"`.
4. Calls `seen.add(value)`.
5. **Ensures cleanup afterwards** around:
   1. **If** `Array.isArray(value)`:
      1. **If** `hasSolanaKeypairContext(currentKey, inheritedSecretKey) && isSolanaKeypairBytes…`:
         1. Returns `REDACTED`.
      2. Returns result of: Calls `value.map((item) => redactValueInner(item, seen, inheritedSecretKey, currentKey))`.
   2. Sets `out` to `{}`.
   3. **Loops (for-of)** over `const [key, entry] of Object.entries(value as Record<string, unknown>)`:
      1. **If** `FORBIDDEN_KEYS.has(key)`:
         1. **[Opaque expression]** `continue;` (`redact.ts:L501`).
      2. **If** `inheritedSecretKey === undefined && key === "headers" && entry !== null && type…`:
         1. Mutates state: out[key] = redactHeadersObject(entry as Record<string, unknown>, seen).
         2. **[Opaque expression]** `continue;` (`redact.ts:L510`).
      3. Sets `secretKey` to `isSecretKeyName(key) ? key : inheritedSecretKey`.
      4. **If** `secretKey !== undefined`:
         1. **If** `typeof entry === "string"`:
            1. Mutates state: out[key] = entry.length === 0 ? "" : REDACTED.
            **Otherwise:**
               1. **If** `entry !== null && typeof entry === "object"`:
                  1. Mutates state: out[key] = redactValueInner(entry, seen, secretKey, key).
                  **Otherwise:**
                     1. Mutates state: out[key] = entry.
         **Otherwise:**
            1. Mutates state: out[key] = redactValueInner(entry, seen, undefined, key).
   4. Returns `out`.
   **Always afterwards (finally):**
      1. Mutates state: Removes `value` from `seen`.

<details>
<summary>Details & Provenance (`redact.ts:L475-L529`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/vibestack/src/redact.ts:475-529` (offsets `16179..18104`, hash `241f52889348`)

</details>

### `redactPayload` (exported function)

- **Author intent (jsdoc):** Deep-clone and strictly redact any secret keys, secret arrays/objects, URLs, headers, or secret token patterns in a JSON payload.
- **Inputs:** `value: T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns result of: Calls `redactValueInner(value, new WeakSet<object>())`.

<details>
<summary>Details & Provenance (`redact.ts:L532-L534`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/redact.ts:532-534` (offsets `18243..18354`, hash `894522c2aee2`)

</details>

### `matchStringSecretPatterns` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `reasons` to `[]`.
2. **Loops (for-of)** over `const pattern of SECRET_VALUE_PATTERNS`:
   1. Mutates state: pattern.regex.lastIndex = 0.
   2. **If** `pattern.regex.test(text)`:
      1. Calls `reasons.push(pattern.name)`.
3. Returns `reasons`.

<details>
<summary>Details & Provenance (`redact.ts:L536-L543`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/redact.ts:536-543` (offsets `18356..18616`, hash `5e78144bed35`)

</details>

### `scanUrlSecrets` (function)

- **Inputs:** `rawUrl: string`, `currentPath: string`, `out: SecretMatch[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `isAbsolute`: Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)`.
2. Sets `isRelative` to `!isAbsolute && (rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
3. **If** `!isAbsolute && !isRelative`:
   1. Returns `false`.
4. **Runs protected scope** with failure handling:
   1. Sets `parsed` to `isAbsolute ? new URL(rawUrl) : new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
   2. **If** `(parsed.username && !isRedactedToken(parsed.username)) || (parsed.password && !…`:
      1. Calls `out.push({ path: currentPath, reason: "unredacted-url-userinfo" })`.
   3. **Loops (for-of)** over `const [paramKey, paramVal] of parsed.searchParams`:
      1. **If** `isRedactedToken(paramVal)`:
         1. **[Opaque expression]** `continue;` (`redact.ts:L558`).
      2. **If** `isSecretParamName(paramKey)`:
         1. Calls `out.push({ path: `${currentPath}?${paramKey}`, reason: `unredacted-secret-query:${param…`.
         **Otherwise:**
            1. **Loops (for-of)** over `const reason of matchStringSecretPatterns(paramVal)`:
               1. Calls `out.push({ path: `${currentPath}?${paramKey}`, reason })`.
   4. **If** `parsed.hash && parsed.hash.length > 1`:
      1. Stores as `frag`: Calls `parsed.hash.slice(1)`.
      2. **If** `frag.includes("=")`:
         1. **Loops (for-of)** over `const [fragKey, fragVal] of new URLSearchParams(frag)`:
            1. **If** `isRedactedToken(fragVal)`:
               1. **[Opaque expression]** `continue;` (`redact.ts:L571`).
            2. **If** `isSecretParamName(fragKey)`:
               1. Calls `out.push({ path: `${currentPath}#${fragKey}`, reason: `unredacted-secret-fragment:${fra…`.
               **Otherwise:**
                  1. **Loops (for-of)** over `const reason of matchStringSecretPatterns(fragVal)`:
                     1. Calls `out.push({ path: `${currentPath}#${fragKey}`, reason })`.
   5. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`redact.ts:L545-L586`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/redact.ts:545-586` (offsets `18618..20355`, hash `2659b05484e2`)

</details>

### `scanInlineSecretParams` (function)

- **Inputs:** `value: string`, `currentPath: string`, `out: SecretMatch[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `seenKeys` to `new Set(out.map((m) => `${m.path}\0${m.reason}`))`.
2. Mutates state: INLINE_SECRET_PARAM_RE.lastIndex = 0.
3. **Loops (for-of)** over `const m of value.matchAll(INLINE_SECRET_PARAM_RE)`:
   1. Sets `paramKey` to `m[2]`.
   2. Sets `paramVal` to `m[3]`.
   3. **If** `!isRedactedToken(paramVal)`:
      1. Sets `matchPath` to ``${currentPath}?${paramKey}``.
      2. Sets `reason` to ``unredacted-secret-query:${paramKey}``.
      3. Sets `dedup` to ``${matchPath}\0${reason}``.
      4. **If** `!seenKeys.has(dedup)`:
         1. Calls `seenKeys.add(dedup)`.
         2. Calls `out.push({ path: matchPath, reason })`.

<details>
<summary>Details & Provenance (`redact.ts:L588-L604`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/redact.ts:588-604` (offsets `20357..21007`, hash `5871f0801e30`)

</details>

### `scanHeaderValue` (function)

- **Inputs:** `headerName: string`, `headerVal: unknown`, `childPath: string`, `out: SecretMatch[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `Array.isArray(headerVal)`:
   1. **Loops (for)** over `let i = 0; i < headerVal.length; i += 1`:
      1. Calls `scanHeaderValue(headerName, headerVal[i], `${childPath}[${i}]`, out)`.
   2. Returns `void`.
2. **If** `typeof headerVal !== "string" || isRedactedToken(headerVal)`:
   1. Returns `void`.
3. **If** `isSecretHeaderName(headerName)`:
   1. Calls `out.push({ path: childPath, reason: `unredacted-secret-header:${headerName}` })`.
   2. Returns `void`.
4. Sets `parsedWhole` to `isUrlHeaderName(headerName) && scanUrlSecrets(headerVal, childPath, out)`.
5. **If** `!parsedWhole`:
   1. Mutates state: INLINE_ABSOLUTE_URL_RE.lastIndex = 0.
   2. **Loops (for-of)** over `const m of headerVal.matchAll(INLINE_ABSOLUTE_URL_RE)`:
      1. Calls `scanUrlSecrets(m[0]!, childPath, out)`.
6. Calls `scanInlineSecretParams(headerVal, childPath, out)`.
7. **Loops (for-of)** over `const reason of matchStringSecretPatterns(headerVal)`:
   1. Calls `out.push({ path: childPath, reason })`.

<details>
<summary>Details & Provenance (`redact.ts:L606-L629`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/redact.ts:606-629` (offsets `21009..21966`, hash `86a81492d257`)

</details>

### `scanSecretsInner` (function)

- **Inputs:** `value: unknown`, `currentPath: string`, `out: SecretMatch[]`, `seen: WeakSet<object>`, `inheritedSecretKey?: string`, `currentKey?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `typeof value === "string"`:
   1. **If** `isRedactedToken(value)`:
      1. Returns `void`.
   2. Stores as `patterns`: Calls `matchStringSecretPatterns(value)`.
   3. **Loops (for-of)** over `const reason of patterns`:
      1. Calls `out.push({ path: currentPath, reason })`.
   4. Sets `sawEvmPrivateKey` to `hasEvmKeyContext(currentKey, inheritedSecretKey) && containsEvmPrivateKey(value)`.
   5. **If** `sawEvmPrivateKey`:
      1. Calls `out.push({ path: currentPath, reason: "evm-private-key" })`.
   6. Sets `parsedWhole` to `(Boolean(currentKey && URL_LIKE_KEY.test(currentKey)) || isRelativeUrlString(value)…`.
   7. **If** `!parsedWhole`:
      1. Mutates state: INLINE_ABSOLUTE_URL_RE.lastIndex = 0.
      2. **Loops (for-of)** over `const m of value.matchAll(INLINE_ABSOLUTE_URL_RE)`:
         1. Calls `scanUrlSecrets(m[0]!, currentPath, out)`.
   8. Calls `scanInlineSecretParams(value, currentPath, out)`.
   9. **If** `patterns.length === 0 && !sawEvmPrivateKey && inheritedSecretKey !== undefined`:
      1. Calls `out.push({ path: currentPath, reason: `unredacted-secret-field:${inheritedSecretKey}` })`.
   10. Returns `void`.
2. **If** `value === null || typeof value !== "object"`:
   1. Returns `void`.
3. **If** `seen.has(value)`:
   1. Returns `void`.
4. Calls `seen.add(value)`.
5. **Ensures cleanup afterwards** around:
   1. **If** `Array.isArray(value)`:
      1. **If** `hasSolanaKeypairContext(currentKey, inheritedSecretKey) && isSolanaKeypairBytes…`:
         1. Calls `out.push({ path: currentPath, reason: "solana-keypair-bytes" })`.
         2. Returns `void`.
      2. **Loops (for)** over `let i = 0; i < value.length; i += 1`:
         1. Calls `scanSecretsInner(value[i], `${currentPath}[${i}]`, out, seen, inheritedSecretKey, curre…`.
      3. Returns `void`.
   2. **If** `isShapeNodeLike(value)`:
      1. Returns `void`.
   3. **If** `isResponseShapeLike(value)`:
      1. Sets `contentType` to `(value as Record<string, unknown>).contentType`.
      2. **If** `typeof contentType === "string"`:
         1. Calls `scanSecretsInner(contentType, `${currentPath}.contentType`, out, seen, inheritedSecretK…`.
      3. Returns `void`.
   4. Sets `rec` to `value`.
   5. **Loops (for-of)** over `const [key, entry] of Object.entries(rec)`:
      1. Sets `childPath` to `currentPath ? `${currentPath}.${key}` : key`.
      2. **If** `inheritedSecretKey === undefined && key === "headers" && entry !== null && type…`:
         1. **Loops (for-of)** over `const [headerName, headerVal] of Object.entries(entry as Record<string, unknown>)`:
            1. Calls `scanHeaderValue(headerName.toLowerCase(), headerVal, `${childPath}.${headerName}`, out)`.
         2. **[Opaque expression]** `continue;` (`redact.ts:L692`).
      3. Sets `nextSecretKey` to `isSecretKeyName(key) ? key : inheritedSecretKey`.
      4. Calls `scanSecretsInner(entry, childPath, out, seen, nextSecretKey, key)`.
   **Always afterwards (finally):**
      1. Mutates state: Removes `value` from `seen`.

<details>
<summary>Details & Provenance (`redact.ts:L631-L700`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/redact.ts:631-700` (offsets `21968..24792`, hash `c5002dea09ff`)

</details>

### `findSecrets` (exported function)

- **Author intent (jsdoc):** Find all unredacted secrets in a string, header map, URL, or nested JSON structure.
- **Inputs:** `value: unknown`, `rootPath: string`
- **Contract (declared/inferred):** Returns `readonly SecretMatch[]`

**Execution sequence:**
1. Sets `matches` to `[]`.
2. Calls `scanSecretsInner(value, rootPath, matches, new WeakSet<object>())`.
3. Returns `matches`.

<details>
<summary>Details & Provenance (`redact.ts:L703-L707`, status: explained)</summary>

- Raw return type: `readonly SecretMatch[]`
- Source span: `packages/vibestack/src/redact.ts:703-707` (offsets `24885..25096`, hash `654b303e39fb`)

</details>

### `assertNoSecrets` (exported function)

- **Author intent (jsdoc):** Assert that a value contains zero unredacted secrets; throws {@link SecretLeakError} otherwise.
- **Inputs:** `value: unknown`, `context?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `matches`: Calls `findSecrets(value)`. *(callee intent: Find all unredacted secrets in a string, header map, URL, or nested JSON structure.)*
2. **If** `matches.length > 0`:
   1. **Throws** `new SecretLeakError(matches, context)`.

<details>
<summary>Details & Provenance (`redact.ts:L710-L715`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/redact.ts:710-715` (offsets `25201..25395`, hash `e581497a2c01`)

</details>
