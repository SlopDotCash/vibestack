# redact.ts

*Source: [packages/vibestack/src/redact.ts](../../../../packages/vibestack/src/redact.ts) · TypeScript · rev `d3997de2b726`*

## Types & Contracts

- **`SecretPattern`** *(interface)* — readonly `name: string`, readonly `regex: RegExp` · [redact.ts:82–85](../../../../packages/vibestack/src/redact.ts#L82-L85)
- **`SecretMatch`** *(interface)* — Detected unredacted secret finding produced by {@link findSecrets}. (readonly `path: string`, readonly `reason: string`) · [redact.ts:135–138](../../../../packages/vibestack/src/redact.ts#L135-L138)
- **`SecretLeakError`** *(class)* — Error raised by {@link assertNoSecrets} whenever an unredacted secret is detected. (extends Error) · [redact.ts:141–150](../../../../packages/vibestack/src/redact.ts#L141-L150)

## Behavior

### `REDACTED`

Canonical placeholder replacing redacted secrets.

*Returns `"[REDACTED]"`.*

Sets `REDACTED` to `"[REDACTED]"`.

*Source: [redact.ts:2](../../../../packages/vibestack/src/redact.ts#L2)*

### `hasOnlyKeys(rec, allowed)`

*Takes `rec` (`Record<string, unknown>`) and `allowed` (`readonly string[]`); returns `boolean`.*

Calls `Object.keys(rec)` (as `keys`), then returns the result of `keys.every((k) => allowed.includes(k))`.

*Source: [redact.ts:152–155](../../../../packages/vibestack/src/redact.ts#L152-L155)*

### `isShapeNodeLike(value)`

Structural runtime check for `ShapeNode` descriptors (holds only type tags, never raw secret values).

*Takes `value`; returns `boolean`.*

- Returns `false` if `value` is not an object or `value` is null or `Array.isArray(value)`.
- Sets `rec` to `value`.
- Sets `kind` to `rec.kind`.
- Returns `false` if `kind` is not a string.
- **Branches on `kind`:**
  **When `"null"`:**
  **When `"boolean"`:**
  **When `"unknown"`:**
    - Returns the result of `hasOnlyKeys(rec, ["kind"])`.
  **When `"number"`:**
    - Returns `hasOnlyKeys(rec, ["kind", "volatile"]) && (rec.volatile === undefined || rec.volatile ===…`.
  **When `"string"`:**
    - Returns `hasOnlyKeys(rec, ["kind", "volatile"]) && (rec.volatile === undefined || (typeof rec.vola…`.
  **When `"array"`:**
    - Returns `hasOnlyKeys(rec, ["kind", "item", "empty"]) && isShapeNodeLike(rec.item) && (rec.empty ==…`.
  **When `"object"`:**
    - Returns `false` if `!hasOnlyKeys(rec, ["kind", "fields"])`.
    - Returns `false` if `rec.fields` is not an object or `rec.fields` is null or `Array.isArray(rec.fields)`.
    - Returns the result of `Object.values(rec.fields as Record<string, unknown>).every((v) => isShapeNodeLike(v))`.
  **When `"union"`:**
    - Returns `hasOnlyKeys(rec, ["kind", "variants"]) && Array.isArray(rec.variants) && rec.variants.eve…`.
  **Default:**
    - Returns `false`.

*Source: [redact.ts:158–199](../../../../packages/vibestack/src/redact.ts#L158-L199)*

### `isResponseShapeLike(value)`

Structural runtime check for `ResponseShape` descriptors.

*Takes `value`; returns `boolean`.*

Returns `false` if `value` is not an object or `value` is null or `Array.isArray(value)`, sets `rec` to `value`, and returns `hasOnlyKeys(rec, ["status", "contentType", "body"]) && typeof rec.status === "number" && …`.

*Source: [redact.ts:202–211](../../../../packages/vibestack/src/redact.ts#L202-L211)*

### `splitIdentifierWords(key)`

*Takes `key` (`string`); returns `string[]`.*

Returns the result of `key .replace(/([a-z0-9])([A-Z])/g, "$1_$2") .toLowerCase() .split(/[^a-z0-9]+/) .filter…`.

*Source: [redact.ts:213–219](../../../../packages/vibestack/src/redact.ts#L213-L219)*

### `isSecretKeyName(key)`

Determine whether a JSON/object key name denotes a sensitive credential field (singular or plural).

*Takes `key` (`string`); returns `boolean`.*

- Calls `key.toLowerCase()` (as `lower`).
- Returns `false` if `SAFE_TELEMETRY_KEYS` already contains `lower`.
- Calls `splitIdentifierWords(key)` (as `words`).
- Returns `false` if `words` is empty.
- Calls `words.join("_")` (as `normalized`).
- Returns `false` if `SAFE_TELEMETRY_KEYS` already contains `normalized`.
- **For each `word` in `words`:**
  - Returns `true` if `word` is "secret" or `word` is "secrets" or `word` is "password" or `word` is "passwords" or `word` is "passwd" or `word` is "passwds" or `word =…`.
- Calls `words.at(-1)` (as `last`).
- Returns `true` if `last` is "key" or `last` is "keys" or `last` is "token" or `last` is "tokens" or `last` is "auth" or `last` is "signature" or `last` is `"signatur…`.
- Returns `true` if `words[0]` is "auth" or `words[0]` is "oauth".
- Returns `false`.

*Source: [redact.ts:222–270](../../../../packages/vibestack/src/redact.ts#L222-L270)*

### `isSecretHeaderName(name)`

Determine whether an HTTP header name is sensitive and must be redacted.

*Takes `name` (`string`); returns `boolean`.*

Calls `name.toLowerCase()` (as `lower`), then returns `SECRET_HEADER_EXACT.has(lower) || SECRET_HEADER_FRAGMENT.test(lower)`.

*Source: [redact.ts:273–276](../../../../packages/vibestack/src/redact.ts#L273-L276)*

### `isSecretParamName(name)`

*Takes `name` (`string`); returns `boolean`.*

Calls `name.toLowerCase()` (as `lower`), then returns `SECRET_QUERY_EXACT.has(lower) || isSecretKeyName(name)`.

*Source: [redact.ts:278–281](../../../../packages/vibestack/src/redact.ts#L278-L281)*

### `isRedactedToken(value)`

*Takes `value` (`string`); returns `boolean`.*

- Returns `true` if `value` is `REDACTED` or `value` is "".
- Tries to returns `decodeURIComponent(value) === REDACTED`; if that fails, returns `false`.

*Source: [redact.ts:283–290](../../../../packages/vibestack/src/redact.ts#L283-L290)*

### `redactPatternMatches(text)`

*Takes `text` (`string`); returns `string`.*

- Sets `out` to `text`.
- **For each `pattern` in `SECRET_VALUE_PATTERNS`:**
  - Updates `pattern.regex.lastIndex = 0`.
  - Updates `out = out.replace(pattern.regex, REDACTED)`.
- Returns `out`.

*Source: [redact.ts:292–299](../../../../packages/vibestack/src/redact.ts#L292-L299)*

### `redactParamString(raw)`

*Takes `raw` (`string`); returns `string`.*

- Returns `raw` if `raw` is missing or false.
- If `!raw.includes("=")`, returns the result of `redactPatternMatches(raw)`.
- Sets `next` to `new URLSearchParams()`.
- **For each `[k, v]` in `new URLSearchParams(raw)`:**
  - **If** `isSecretParamName(k)`:
    - Calls `next.append(k, v === "" ? "" : REDACTED)`.
  - **Otherwise:**
    - Calls `next.append(k, redactPatternMatches(v))`.
- Returns the result of `next.toString().replaceAll("%5BREDACTED%5D", REDACTED)`.

*Source: [redact.ts:301–313](../../../../packages/vibestack/src/redact.ts#L301-L313)*

### `isRelativeUrlString(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns `value.startsWith("/") && (value.includes("?") || value.includes("#"))`.

*Source: [redact.ts:315–317](../../../../packages/vibestack/src/redact.ts#L315-L317)*

### `isUrlHeaderName(lowerKey)`

*Takes `lowerKey` (`string`); returns `boolean`.*

Returns `lowerKey === "location" || lowerKey === "referer" || lowerKey === "referrer" || URL_LIKE_…`.

*Source: [redact.ts:319–321](../../../../packages/vibestack/src/redact.ts#L319-L321)*

### `isSolanaKeypairBytes(value)`

*Takes `value`; returns `boolean`.*

Returns `Array.isArray(value) && value.length === 64 && value.every((n) => typeof n === "number" &…`.

*Source: [redact.ts:323–329](../../../../packages/vibestack/src/redact.ts#L323-L329)*

### `hasEvmKeyContext(currentKey?, inheritedSecretKey?)`

*Takes optional `currentKey` (`string`) and optional `inheritedSecretKey` (`string`); returns `boolean`.*

Returns the result of `Boolean( (currentKey && EVM_PRIVATE_KEY_CONTEXT_RE.test(currentKey)) || (inheritedSecre…`.

*Source: [redact.ts:331–336](../../../../packages/vibestack/src/redact.ts#L331-L336)*

### `hasSolanaKeypairContext(currentKey?, inheritedSecretKey?)`

*Takes optional `currentKey` (`string`) and optional `inheritedSecretKey` (`string`); returns `boolean`.*

Returns the result of `Boolean( (currentKey && SOLANA_KEYPAIR_CONTEXT_RE.test(currentKey)) || (inheritedSecret…`.

*Source: [redact.ts:338–343](../../../../packages/vibestack/src/redact.ts#L338-L343)*

### `redactContextualEvmPrivateKeys(text)`

*Takes `text` (`string`); returns `string`.*

Updates `EVM_PRIVATE_KEY_RE.lastIndex = 0`, then returns the result of `text.replace(EVM_PRIVATE_KEY_RE, REDACTED)`.

*Source: [redact.ts:345–348](../../../../packages/vibestack/src/redact.ts#L345-L348)*

### `containsEvmPrivateKey(text)`

*Takes `text` (`string`); returns `boolean`.*

Updates `EVM_PRIVATE_KEY_RE.lastIndex = 0`, then returns the result of `EVM_PRIVATE_KEY_RE.test(text)`.

*Source: [redact.ts:350–353](../../../../packages/vibestack/src/redact.ts#L350-L353)*

### `redactInlineParamsAndPatterns(text)`

*Takes `text` (`string`); returns `string`.*

Updates `INLINE_SECRET_PARAM_RE.lastIndex = 0`, calls `text.replace(INLINE_SECRET_PARAM_RE, (full, sep: string, param: string, val: string) =>…` (as `scrubbed`), and returns the result of `redactPatternMatches(scrubbed)`.

*Source: [redact.ts:355–361](../../../../packages/vibestack/src/redact.ts#L355-L361)*

### `redactParsedUrl(rawUrl)`

*Takes `rawUrl` (`string`); returns `string | undefined`.*

- Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)` (as `isAbsolute`).
- Sets `isRelative` to `!isAbsolute && (rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
- Returns `undefined` if `isAbsolute` is missing or false and `isRelative` is missing or false.
- **Tries the following:**
  - Sets `parsed` to `new URL(rawUrl)` when `isAbsolute`, otherwise `new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
  - If `parsed.username`, updates `parsed.username = REDACTED`.
  - If `parsed.password`, updates `parsed.password = REDACTED`.
  - **If** `parsed.search`:
    - Sets `nextParams` to `new URLSearchParams()`.
    - **For each `[key, value]` in `parsed.searchParams`:**
      - **If** `isSecretParamName(key)`:
        - Calls `nextParams.append(key, value === "" ? "" : REDACTED)`.
      - **Otherwise:**
        - Calls `nextParams.append(key, redactPatternMatches(value))`.
    - Calls `nextParams.toString().replaceAll("%5BREDACTED%5D", REDACTED)` (as `serialized`).
    - Updates `parsed.search = serialized ? `?${serialized}` : ""`.
  - **If** `parsed.hash` and `parsed.hash.length` exceeds `1`:
    - Calls `parsed.hash.slice(1)` (as `frag`).
    - Updates `parsed.hash = `#${redactParamString(frag)}``.
  - Calls `redactPatternMatches(parsed.pathname)` (as `pathname`).
  - If `isAbsolute` and `RPC_PATH_HOST_RE.test(parsed.hostname)`, updates `pathname = pathname.replace(RPC_PATH_KEY_RE, `$1${REDACTED}$3`)`.
  - Updates `parsed.pathname = pathname`.
  - Calls `parsed.toString()` (as `full`).
  - **If** `isAbsolute` is missing or false and `full` starts with `RELATIVE_URL_SENTINEL_ORIGIN`:
    - Calls `full.slice(RELATIVE_URL_SENTINEL_ORIGIN.length)` (as `stripped`).
    - If `rawUrl` starts with `"?"` or `rawUrl` starts with `"#"`, returns the result of `stripped.replace(/^\//, "")`.
    - Returns `stripped`.
  - Returns `full`.
  **On failure:**
    - Returns `undefined`.

*Source: [redact.ts:363–404](../../../../packages/vibestack/src/redact.ts#L363-L404)*

### `redactUrl(rawUrl)`

Redact userinfo, secret query parameters, secret `#fragment` parameters, and inline secret patterns from absolute or relative URLs.

*Takes `rawUrl` (`string`); returns `string`.*

Calls `redactParsedUrl(rawUrl)` (as `parsed`), returns `parsed` if `parsed` is present, and returns the result of `redactStringSecrets(rawUrl)` — Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.

*Source: [redact.ts:407–411](../../../../packages/vibestack/src/redact.ts#L407-L411)*

### `redactStringSecrets(text)`

Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.

*Takes `text` (`string`); returns `string`.*

- Returns `text` if `text` is missing or false or `text` is `REDACTED`.
- **If** `isRelativeUrlString(text)`:
  - Calls `redactParsedUrl(text)` (as `parsed`).
  - If `parsed` is present, returns the result of `redactInlineParamsAndPatterns(parsed)`.
- Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
- Calls `text.replace(INLINE_ABSOLUTE_URL_RE, (matchedUrl) => redactParsedUrl(matchedUrl) ?? red…` (as `out`).
- Returns the result of `redactInlineParamsAndPatterns(out)`.

*Source: [redact.ts:414–423](../../../../packages/vibestack/src/redact.ts#L414-L423)*

### `redactHeaders(headers)`

Redact sensitive HTTP headers (auth, cookies, API keys, signatures), URL headers (`location`), and inline secret tokens.

*Takes `headers` (`Readonly<Record<string, string | readonly string[] | undefi…`); returns `Record<string, string>`.*

- Sets `out` to `{}`.
- **For each `[rawKey, rawValue]` in `Object.entries(headers)`:**
  - If `rawValue` is missing, skips to the next iteration.
  - Calls `rawKey.toLowerCase()` (as `key`).
  - If `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
  - Sets `joined` to `rawValue` when `rawValue` is a string, otherwise `rawValue.join(", ")`.
  - **If** `isSecretHeaderName(key)`:
    - Updates `out[key] = joined === "" ? "" : REDACTED`.
  - **Otherwise:**
    - **If** `isUrlHeaderName(key)`:
      - Updates `out[key] = redactUrl(joined)`.
    - **Otherwise:**
      - Updates `out[key] = redactStringSecrets(joined)`.
- Returns `out`.

*Source: [redact.ts:426–444](../../../../packages/vibestack/src/redact.ts#L426-L444)*

### `redactHeadersObject(headersObj, seen)`

*Takes `headersObj` (`Record<string, unknown>`) and `seen` (`WeakSet<object>`); returns `Record<string, unknown>`.*

- Sets `out` to `{}`.
- **For each `[rawKey, entry]` in `Object.entries(headersObj)`:**
  - If `FORBIDDEN_KEYS` already contains `rawKey`, skips to the next iteration.
  - Calls `rawKey.toLowerCase()` (as `lower`).
  - **If** `isSecretHeaderName(lower)`:
    - **If** `entry` is a string:
      - Updates `out[rawKey] = entry.length === 0 ? "" : REDACTED`.
    - **Otherwise:**
      - **If** `entry` is not null and `entry` is an object:
        - Updates `out[rawKey] = redactValueInner(entry, seen, rawKey, rawKey)`.
      - **Otherwise:**
        - Updates `out[rawKey] = entry`.
  - **Otherwise:**
    - **If** `isUrlHeaderName(lower)`:
      - **If** `entry` is a string:
        - Updates `out[rawKey] = redactUrl(entry)`.
      - **Otherwise:**
        - Updates `out[rawKey] = redactValueInner(entry, seen, undefined, rawKey)`.
    - **Otherwise:**
      - Updates `out[rawKey] = redactValueInner(entry, seen, undefined, rawKey)`.
- Returns `out`.

*Source: [redact.ts:446–473](../../../../packages/vibestack/src/redact.ts#L446-L473)*

### `redactValueInner(value, seen, inheritedSecretKey?, currentKey?)`

*Takes `value`, `seen` (`WeakSet<object>`), optional `inheritedSecretKey` (`string`), and optional `currentKey` (`string`).*

- **If** `value` is a string:
  - Returns `value.length === 0 ? "" : REDACTED` if `inheritedSecretKey` is present.
  - Sets `scrubbed` to `redactUrl(value)` when `currentKey` and `URL_LIKE_KEY.test(currentKey)`, otherwise `redactStringSecret…`.
  - Returns `hasEvmKeyContext(currentKey, inheritedSecretKey) ? redactContextualEvmPrivateKeys(scrubbe…`.
- Returns `value` if `value` is null or `value` is not an object.
- Returns `"[Circular]"` if `seen` already contains `value`.
- Calls `seen.add(value)`.
- **Runs with guaranteed cleanup:**
  - **If** `Array.isArray(value)`:
    - Returns `REDACTED` if `hasSolanaKeypairContext(currentKey, inheritedSecretKey)` and `isSolanaKeypairBytes(value)`.
    - Returns the result of `value.map((item) => redactValueInner(item, seen, inheritedSecretKey, currentKey))`.
  - Sets `out` to `{}`.
  - **For each `[key, entry]` in `Object.entries(value as Record<string, unknown>)`:**
    - If `FORBIDDEN_KEYS` already contains `key`, skips to the next iteration.
    - **If** `inheritedSecretKey` is missing and `key` is "headers" and `entry` is not null and `entry` is an object and `!Array.isArray(entry)`:
      - Updates `out[key] = redactHeadersObject(entry as Record<string, unknown>, seen)`.
      - Skips to the next iteration.
    - Sets `secretKey` to `key` when `isSecretKeyName(key)`, otherwise `inheritedSecretKey`.
    - **If** `secretKey` is present:
      - **If** `entry` is a string:
        - Updates `out[key] = entry.length === 0 ? "" : REDACTED`.
      - **Otherwise:**
        - **If** `entry` is not null and `entry` is an object:
          - Updates `out[key] = redactValueInner(entry, seen, secretKey, key)`.
        - **Otherwise:**
          - Updates `out[key] = entry`.
    - **Otherwise:**
      - Updates `out[key] = redactValueInner(entry, seen, undefined, key)`.
  - Returns `out`.
  **Always afterwards:** removes `value` from `seen`.

*Source: [redact.ts:475–529](../../../../packages/vibestack/src/redact.ts#L475-L529)*

### `redactPayload(value)`

Deep-clone and strictly redact any secret keys, secret arrays/objects, URLs, headers, or secret token patterns in a JSON payload.

*Takes `value` (`T`); returns `T`.*

Returns the result of `redactValueInner(value, new WeakSet<object>())`.

*Source: [redact.ts:532–534](../../../../packages/vibestack/src/redact.ts#L532-L534)*

### `matchStringSecretPatterns(text)`

*Takes `text` (`string`); returns `string[]`.*

- Sets `reasons` to `[]`.
- **For each `pattern` in `SECRET_VALUE_PATTERNS`:**
  - Updates `pattern.regex.lastIndex = 0`.
  - If `pattern.regex.test(text)`, appends `pattern.name` to `reasons`.
- Returns `reasons`.

*Source: [redact.ts:536–543](../../../../packages/vibestack/src/redact.ts#L536-L543)*

### `scanUrlSecrets(rawUrl, currentPath, out)`

*Takes `rawUrl` (`string`), `currentPath` (`string`), and `out` (`SecretMatch[]`); returns `boolean`.*

- Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)` (as `isAbsolute`).
- Sets `isRelative` to `!isAbsolute && (rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
- Returns `false` if `isAbsolute` is missing or false and `isRelative` is missing or false.
- **Tries the following:**
  - Sets `parsed` to `new URL(rawUrl)` when `isAbsolute`, otherwise `new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
  - If `parsed.username` and `!isRedactedToken(parsed.username)` or `parsed.password` and `!isRedactedToken(parsed.password)`, appends `{ path: currentPath, reason: "unredacted-url-userinfo" }` to `out`.
  - **For each `[paramKey, paramVal]` in `parsed.searchParams`:**
    - If `isRedactedToken(paramVal)`, skips to the next iteration.
    - **If** `isSecretParamName(paramKey)`:
      - Appends `{ path: `${currentPath}?${paramKey}`, reason: `unredacted-s…` to `out`.
    - **Otherwise:**
      - **For each `reason` in `matchStringSecretPatterns(paramVal)`:**
        - Appends `{ path: `${currentPath}?${paramKey}`, reason }` to `out`.
  - **If** `parsed.hash` and `parsed.hash.length` exceeds `1`:
    - Calls `parsed.hash.slice(1)` (as `frag`).
    - **If** `frag.includes("=")`:
      - **For each `[fragKey, fragVal]` in `new URLSearchParams(frag)`:**
        - If `isRedactedToken(fragVal)`, skips to the next iteration.
        - **If** `isSecretParamName(fragKey)`:
          - Appends `{ path: `${currentPath}#${fragKey}`, reason: `unredacted-se…` to `out`.
        - **Otherwise:**
          - **For each `reason` in `matchStringSecretPatterns(fragVal)`:**
            - Appends `{ path: `${currentPath}#${fragKey}`, reason }` to `out`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [redact.ts:545–586](../../../../packages/vibestack/src/redact.ts#L545-L586)*

### `scanInlineSecretParams(value, currentPath, out)`

*Takes `value` (`string`), `currentPath` (`string`), and `out` (`SecretMatch[]`).*

- Sets `seenKeys` to `new Set(out.map((m) => `${m.path}\0${m.reason}`))`.
- Updates `INLINE_SECRET_PARAM_RE.lastIndex = 0`.
- **For each `m` in `value.matchAll(INLINE_SECRET_PARAM_RE)`:**
  - Sets `paramKey` to `m[2]`.
  - Sets `paramVal` to `m[3]`.
  - **If** `!isRedactedToken(paramVal)`:
    - Sets `matchPath` to ``${currentPath}?${paramKey}``.
    - Sets `reason` to ``unredacted-secret-query:${paramKey}``.
    - Sets `dedup` to ``${matchPath}\0${reason}``.
    - **If** `seenKeys` does not contain `dedup`:
      - Calls `seenKeys.add(dedup)`.
      - Appends `{ path: matchPath, reason }` to `out`.

*Source: [redact.ts:588–604](../../../../packages/vibestack/src/redact.ts#L588-L604)*

### `scanHeaderValue(headerName, headerVal, childPath, out)`

*Takes `headerName` (`string`), `headerVal`, `childPath` (`string`), and `out` (`SecretMatch[]`).*

- **If** `Array.isArray(headerVal)`:
  - **For let i = 0; i < headerVal.length; i += 1:**
    - Calls `scanHeaderValue(headerName, headerVal[i], `${childPath}[${i}]`, out)`.
  - Returns.
- Returns if `headerVal` is not a string or `isRedactedToken(headerVal)`.
- **If** `isSecretHeaderName(headerName)`:
  - Appends `{ path: childPath, reason: `unredacted-secret-header:${head…` to `out`.
  - Returns.
- Sets `parsedWhole` to `isUrlHeaderName(headerName) && scanUrlSecrets(headerVal, childPath, out)`.
- **If** `parsedWhole` is missing or false:
  - Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
  - **For each `m` in `headerVal.matchAll(INLINE_ABSOLUTE_URL_RE)`:**
    - Calls `scanUrlSecrets(m[0]!, childPath, out)`.
- Calls `scanInlineSecretParams(headerVal, childPath, out)`.
- **For each `reason` in `matchStringSecretPatterns(headerVal)`:**
  - Appends `{ path: childPath, reason }` to `out`.

*Source: [redact.ts:606–629](../../../../packages/vibestack/src/redact.ts#L606-L629)*

### `scanSecretsInner(value, currentPath, out, seen, inheritedSecretKey?, currentKey?)`

*Takes `value`, `currentPath` (`string`), `out` (`SecretMatch[]`), `seen` (`WeakSet<object>`), optional `inheritedSecretKey` (`string`), and optional `currentKey` (`string`).*

- **If** `value` is a string:
  - Returns if `isRedactedToken(value)`.
  - Calls `matchStringSecretPatterns(value)` (as `patterns`).
  - **For each `reason` in `patterns`:**
    - Appends `{ path: currentPath, reason }` to `out`.
  - Sets `sawEvmPrivateKey` to `hasEvmKeyContext(currentKey, inheritedSecretKey) && containsEvmPrivateKey(value)`.
  - If `sawEvmPrivateKey`, appends `{ path: currentPath, reason: "evm-private-key" }` to `out`.
  - Sets `parsedWhole` to `(Boolean(currentKey && URL_LIKE_KEY.test(currentKey)) || isRelativeUrlString(value)…`.
  - **If** `parsedWhole` is missing or false:
    - Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
    - **For each `m` in `value.matchAll(INLINE_ABSOLUTE_URL_RE)`:**
      - Calls `scanUrlSecrets(m[0]!, currentPath, out)`.
  - Calls `scanInlineSecretParams(value, currentPath, out)`.
  - If `patterns` is empty and `sawEvmPrivateKey` is missing or false and `inheritedSecretKey` is present, appends `{ path: currentPath, reason: `unredacted-secret-field:${inh…` to `out`.
  - Returns.
- Returns if `value` is null or `value` is not an object.
- Returns if `seen` already contains `value`.
- Calls `seen.add(value)`.
- **Runs with guaranteed cleanup:**
  - **If** `Array.isArray(value)`:
    - **If** `hasSolanaKeypairContext(currentKey, inheritedSecretKey)` and `isSolanaKeypairBytes(value)`:
      - Appends `{ path: currentPath, reason: "solana-keypair-bytes" }` to `out`.
      - Returns.
    - **For let i = 0; i < value.length; i += 1:**
      - Calls `scanSecretsInner(value[i], `${currentPath}[${i}]`, out, seen, inheritedSecretKey, curre…`.
    - Returns.
  - Returns if `isShapeNodeLike(value)`.
  - **If** `isResponseShapeLike(value)`:
    - Sets `contentType` to `(value as Record<string, unknown>).contentType`.
    - If `contentType` is a string, calls `scanSecretsInner(contentType, `${currentPath}.contentType`, out, seen, inheritedSecretK…`.
    - Returns.
  - Sets `rec` to `value`.
  - **For each `[key, entry]` in `Object.entries(rec)`:**
    - Sets `childPath` to ``${currentPath}.${key}`` when `currentPath`, otherwise `key`.
    - **If** `inheritedSecretKey` is missing and `key` is "headers" and `entry` is not null and `entry` is an object and `!Array.isArray(entry)`:
      - **For each `[headerName, headerVal]` in `Object.entries(entry as Record<string, unknown>)`:**
        - Calls `scanHeaderValue(headerName.toLowerCase(), headerVal, `${childPath}.${headerName}`, out)`.
      - Skips to the next iteration.
    - Sets `nextSecretKey` to `key` when `isSecretKeyName(key)`, otherwise `inheritedSecretKey`.
    - Calls `scanSecretsInner(entry, childPath, out, seen, nextSecretKey, key)`.
  **Always afterwards:** removes `value` from `seen`.

*Source: [redact.ts:631–700](../../../../packages/vibestack/src/redact.ts#L631-L700)*

### `findSecrets(value, rootPath?)`

Find all unredacted secrets in a string, header map, URL, or nested JSON structure.

*Takes `value` and optional `rootPath` (`string`); returns `readonly SecretMatch[]`.*

Sets `matches` to `[]`, calls `scanSecretsInner(value, rootPath, matches, new WeakSet<object>())`, and returns `matches`.

*Source: [redact.ts:703–707](../../../../packages/vibestack/src/redact.ts#L703-L707)*

### `assertNoSecrets(value, context?)`

Assert that a value contains zero unredacted secrets; throws {@link SecretLeakError} otherwise.

*Takes `value` and optional `context` (`string`).*

Calls `findSecrets(value)` — Find all unredacted secrets in a string, header map, URL, or nested JSON structure. (as `matches`), then throws `SecretLeakError` (`matches, context`) if `matches` is non-empty.

*Source: [redact.ts:710–715](../../../../packages/vibestack/src/redact.ts#L710-L715)*
