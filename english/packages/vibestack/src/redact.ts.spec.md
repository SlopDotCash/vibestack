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

Sets the redacted (`REDACTED`) to "[REDACTED]".

*Source: [redact.ts:2](../../../../packages/vibestack/src/redact.ts#L2)*

### `hasOnlyKeys(rec, allowed)`

*Takes `rec` (`Record<string, unknown>`) and `allowed` (`readonly string[]`); returns `boolean`.*

Calls `Object.keys(rec)`, then delegates to `keys.every((k) => allowed.includes(k))`.

*Source: [redact.ts:152–155](../../../../packages/vibestack/src/redact.ts#L152-L155)*

### `isShapeNodeLike(value)`

Structural runtime check for `ShapeNode` descriptors (holds only type tags, never raw secret values).

*Takes `value`; returns `boolean`.*

- Returns false if the value is not an object or the value is not set or `Array.isArray(value)`.
- Sets the rec to the value.
- Sets the kind to the rec's kind.
- Returns false if the kind is not a string.
- Branches on the kind:
  When `"null"`:
  When `"boolean"`:
  When `"unknown"`:
    - Delegates to `hasOnlyKeys(rec, ["kind"])`.
  When `"number"`:
    - Returns whether `hasOnlyKeys(rec, ["kind", "volatile"])` and `(rec.volatile === undefined || rec.volatile ===…`.
  When `"string"`:
    - Returns whether `hasOnlyKeys(rec, ["kind", "volatile"])` and `(rec.volatile` is `undefined || (typeof rec.vola…`.
  When `"array"`:
    - Returns whether `hasOnlyKeys(rec, ["kind", "item", "empty"])` and `isShapeNodeLike(rec.item)` and `(rec.empty ==…`.
  When `"object"`:
    - Returns false if `!hasOnlyKeys(rec, ["kind", "fields"])`.
    - Returns false if the rec's fields is not an object or the rec's fields is not set or `Array.isArray(rec.fields)`.
    - Delegates to `Object.values(rec.fields as Record<string, unknown>).every((v) => isShapeNodeLike(v))`.
  When `"union"`:
    - Returns whether `hasOnlyKeys(rec, ["kind", "variants"])` and `Array.isArray(rec.variants)` and `rec.variants.eve…`.
  Default:
    - Returns false.

*Source: [redact.ts:158–199](../../../../packages/vibestack/src/redact.ts#L158-L199)*

### `isResponseShapeLike(value)`

Structural runtime check for `ResponseShape` descriptors.

*Takes `value`; returns `boolean`.*

Returns false if the value is not an object or the value is not set or `Array.isArray(value)`, sets the rec to the value, and returns whether `hasOnlyKeys(rec, ["status", "contentType", "body"])` and the rec's status is a number and `…`.

*Source: [redact.ts:202–211](../../../../packages/vibestack/src/redact.ts#L202-L211)*

### `splitIdentifierWords(key)`

*Takes `key` (`string`); returns `string[]`.*

Delegates to `key .replace(/([a-z0-9])([A-Z])/g, "$1_$2") .toLowerCase() .split(/[^a-z0-9]+/) .filter…`.

*Source: [redact.ts:213–219](../../../../packages/vibestack/src/redact.ts#L213-L219)*

### `isSecretKeyName(key)`

Determine whether a JSON/object key name denotes a sensitive credential field (singular or plural).

*Takes `key` (`string`); returns `boolean`.*

- Calls `key.toLowerCase()`.
- Returns false if the safe telemetry keys (`SAFE_TELEMETRY_KEYS`) already contains the lower.
- Calls `splitIdentifierWords(key)`.
- Returns false if the words is empty.
- Calls `words.join("_")`.
- Returns false if the safe telemetry keys (`SAFE_TELEMETRY_KEYS`) already contains the normalized.
- Walks through each word in the words:
  - Returns true if the word is "secret" or the word is "secrets" or the word is "password" or the word is "passwords" or the word is "passwd" or the word is "passwds" or `word =…`.
- Calls `words.at(-1)`.
- Returns true if the last is "key" or the last is "keys" or the last is "token" or the last is "tokens" or the last is "auth" or the last is "signature" or the last is `"signatur…`.
- Returns true when the first item in the words is "auth" or the first item in the words is "oauth", otherwise returns false.

*Source: [redact.ts:222–270](../../../../packages/vibestack/src/redact.ts#L222-L270)*

### `isSecretHeaderName(name)`

Determine whether an HTTP header name is sensitive and must be redacted.

*Takes `name` (`string`); returns `boolean`.*

Calls `name.toLowerCase()`, then returns whether the secret header exact (`SECRET_HEADER_EXACT`) already contains the lower or `SECRET_HEADER_FRAGMENT.test(lower)`.

*Source: [redact.ts:273–276](../../../../packages/vibestack/src/redact.ts#L273-L276)*

### `isSecretParamName(name)`

*Takes `name` (`string`); returns `boolean`.*

Calls `name.toLowerCase()`, then returns whether the secret query exact (`SECRET_QUERY_EXACT`) already contains the lower or `isSecretKeyName(name)`.

*Source: [redact.ts:278–281](../../../../packages/vibestack/src/redact.ts#L278-L281)*

### `isRedactedToken(value)`

*Takes `value` (`string`); returns `boolean`.*

- Returns true if the value is the redacted (`REDACTED`) or the value is "".
- Tries to returns whether `decodeURIComponent(value)` is the redacted (`REDACTED`); if that fails, returns false.

*Source: [redact.ts:283–290](../../../../packages/vibestack/src/redact.ts#L283-L290)*

### `redactPatternMatches(text)`

*Takes `text` (`string`); returns `string`.*

- Sets the out to the text.
- Walks through each pattern in the secret value patterns (`SECRET_VALUE_PATTERNS`):
  - Updates `pattern.regex.lastIndex = 0`.
  - Updates the out to `out.replace(pattern.regex, REDACTED)`.
- Returns the out.

*Source: [redact.ts:292–299](../../../../packages/vibestack/src/redact.ts#L292-L299)*

### `redactParamString(raw)`

*Takes `raw` (`string`); returns `string`.*

- Returns the raw if the raw is missing.
- If `!raw.includes("=")`, delegates to `redactPatternMatches(raw)`.
- Sets the next to `new URLSearchParams()`.
- For each `[k, v]` in `new URLSearchParams(raw)`:
  - When `isSecretParamName(k)`:
    - Calls `next.append(k, v === "" ? "" : REDACTED)`.
  - Otherwise:
    - Calls `next.append(k, redactPatternMatches(v))`.
- Delegates to `next.toString().replaceAll("%5BREDACTED%5D", REDACTED)`.

*Source: [redact.ts:301–313](../../../../packages/vibestack/src/redact.ts#L301-L313)*

### `isRelativeUrlString(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns whether the value starts with "/" and `value.includes("?")` or `value.includes("#")`.

*Source: [redact.ts:315–317](../../../../packages/vibestack/src/redact.ts#L315-L317)*

### `isUrlHeaderName(lowerKey)`

*Takes `lowerKey` (`string`); returns `boolean`.*

Returns whether the lower key is "location" or the lower key is "referer" or the lower key is "referrer" or `URL_LIKE_…`.

*Source: [redact.ts:319–321](../../../../packages/vibestack/src/redact.ts#L319-L321)*

### `isSolanaKeypairBytes(value)`

*Takes `value`; returns `boolean`.*

Returns `Array.isArray(value) && value.length === 64 && value.every((n) => typeof n === "number" &…`.

*Source: [redact.ts:323–329](../../../../packages/vibestack/src/redact.ts#L323-L329)*

### `hasEvmKeyContext(currentKey?, inheritedSecretKey?)`

*Takes optional `currentKey` (`string`) and optional `inheritedSecretKey` (`string`); returns `boolean`.*

Delegates to `Boolean( (currentKey && EVM_PRIVATE_KEY_CONTEXT_RE.test(currentKey)) || (inheritedSecre…`.

*Source: [redact.ts:331–336](../../../../packages/vibestack/src/redact.ts#L331-L336)*

### `hasSolanaKeypairContext(currentKey?, inheritedSecretKey?)`

*Takes optional `currentKey` (`string`) and optional `inheritedSecretKey` (`string`); returns `boolean`.*

Delegates to `Boolean( (currentKey && SOLANA_KEYPAIR_CONTEXT_RE.test(currentKey)) || (inheritedSecret…`.

*Source: [redact.ts:338–343](../../../../packages/vibestack/src/redact.ts#L338-L343)*

### `redactContextualEvmPrivateKeys(text)`

*Takes `text` (`string`); returns `string`.*

Updates `EVM_PRIVATE_KEY_RE.lastIndex = 0`, then delegates to `text.replace(EVM_PRIVATE_KEY_RE, REDACTED)`.

*Source: [redact.ts:345–348](../../../../packages/vibestack/src/redact.ts#L345-L348)*

### `containsEvmPrivateKey(text)`

*Takes `text` (`string`); returns `boolean`.*

Updates `EVM_PRIVATE_KEY_RE.lastIndex = 0`, then delegates to `EVM_PRIVATE_KEY_RE.test(text)`.

*Source: [redact.ts:350–353](../../../../packages/vibestack/src/redact.ts#L350-L353)*

### `redactInlineParamsAndPatterns(text)`

*Takes `text` (`string`); returns `string`.*

Updates `INLINE_SECRET_PARAM_RE.lastIndex = 0`, calls `text.replace(INLINE_SECRET_PARAM_RE, (full, sep: string, param: string, val: string) =>…`, and delegates to `redactPatternMatches(scrubbed)`.

*Source: [redact.ts:355–361](../../../../packages/vibestack/src/redact.ts#L355-L361)*

### `redactParsedUrl(rawUrl)`

*Takes `rawUrl` (`string`); returns `string | undefined`.*

- Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)`.
- Sets the is relative to whether the is absolute is missing and `(rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
- Returns nothing (`undefined`) if the is absolute is missing and the is relative is missing.
- Tries the following:
  - Sets the parsed to `new URL(rawUrl)` when the is absolute exists, otherwise `new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
  - If `parsed.username`, updates `parsed.username = REDACTED`.
  - If `parsed.password`, updates `parsed.password = REDACTED`.
  - When `parsed.search`:
    - Sets the next parameters to `new URLSearchParams()`.
    - For each `[key, value]` in `parsed.searchParams`:
      - When `isSecretParamName(key)`:
        - Calls `nextParams.append(key, value === "" ? "" : REDACTED)`.
      - Otherwise:
        - Calls `nextParams.append(key, redactPatternMatches(value))`.
    - Calls `nextParams.toString().replaceAll("%5BREDACTED%5D", REDACTED)`.
    - Updates `parsed.search = serialized ? `?${serialized}` : ""`.
  - When `parsed.hash` and the parsed's hash length exceeds 1:
    - Calls `parsed.hash.slice(1)`.
    - Updates `parsed.hash = `#${redactParamString(frag)}``.
  - Calls `redactPatternMatches(parsed.pathname)`.
  - If the is absolute exists and `RPC_PATH_HOST_RE.test(parsed.hostname)`, updates the pathname to `pathname.replace(RPC_PATH_KEY_RE, `$1${REDACTED}$3`)`.
  - Updates `parsed.pathname = pathname`.
  - Calls `parsed.toString()`.
  - When the is absolute is missing and the full starts with RELATIVE_URL_SENTINEL_ORIGIN:
    - Calls `full.slice(RELATIVE_URL_SENTINEL_ORIGIN.length)`.
    - If the raw URL starts with "?" or the raw URL starts with "#", delegates to `stripped.replace(/^\//, "")`.
    - Returns the stripped.
  - Returns the full.
  On failure:
    - Returns nothing (`undefined`).

*Source: [redact.ts:363–404](../../../../packages/vibestack/src/redact.ts#L363-L404)*

### `redactUrl(rawUrl)`

Redact userinfo, secret query parameters, secret `#fragment` parameters, and inline secret patterns from absolute or relative URLs.

*Takes `rawUrl` (`string`); returns `string`.*

Calls `redactParsedUrl(rawUrl)`, returns the parsed if the parsed is present, and delegates to `redactStringSecrets(rawUrl)` (Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.).

*Source: [redact.ts:407–411](../../../../packages/vibestack/src/redact.ts#L407-L411)*

### `redactStringSecrets(text)`

Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.

*Takes `text` (`string`); returns `string`.*

- Returns the text if the text is missing or the text is the redacted (`REDACTED`).
- When `isRelativeUrlString(text)`:
  - Calls `redactParsedUrl(text)`.
  - If the parsed is present, delegates to `redactInlineParamsAndPatterns(parsed)`.
- Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
- Calls `text.replace(INLINE_ABSOLUTE_URL_RE, (matchedUrl) => redactParsedUrl(matchedUrl) ?? red…`.
- Delegates to `redactInlineParamsAndPatterns(out)`.

*Source: [redact.ts:414–423](../../../../packages/vibestack/src/redact.ts#L414-L423)*

### `redactHeaders(headers)`

Redact sensitive HTTP headers (auth, cookies, API keys, signatures), URL headers (`location`), and inline secret tokens.

*Takes `headers` (`Readonly<Record<string, string | readonly string[] | undefi…`); returns `Record<string, string>`.*

- Sets the out to an empty object.
- For each `[rawKey, rawValue]` in `Object.entries(headers)`:
  - When the raw value is present:
    - Calls `rawKey.toLowerCase()`.
    - When `!(FORBIDDEN_KEYS.has(key))`:
      - Sets the joined to the raw value when the raw value is a string, otherwise `rawValue.join(", ")`.
      - When `isSecretHeaderName(key)`:
        - Updates `out[key] = joined === "" ? "" : REDACTED`.
      - Otherwise:
        - When `isUrlHeaderName(key)`:
          - Updates `out[key] = redactUrl(joined)`.
        - Otherwise:
          - Updates `out[key] = redactStringSecrets(joined)`.
- Returns the out.

*Source: [redact.ts:426–444](../../../../packages/vibestack/src/redact.ts#L426-L444)*

### `redactHeadersObject(headersObj, seen)`

*Takes `headersObj` (`Record<string, unknown>`) and `seen` (`WeakSet<object>`); returns `Record<string, unknown>`.*

- Sets the out to an empty object.
- For each `[rawKey, entry]` in `Object.entries(headersObj)`:
  - When `!(FORBIDDEN_KEYS.has(rawKey))`:
    - Calls `rawKey.toLowerCase()`.
    - When `isSecretHeaderName(lower)`:
      - When the entry is a string:
        - Updates `out[rawKey] = entry.length === 0 ? "" : REDACTED`.
      - Otherwise:
        - When the entry is set and the entry is an object:
          - Updates `out[rawKey] = redactValueInner(entry, seen, rawKey, rawKey)`.
        - Otherwise:
          - Updates `out[rawKey] = entry`.
    - Otherwise:
      - When `isUrlHeaderName(lower)`:
        - When the entry is a string:
          - Updates `out[rawKey] = redactUrl(entry)`.
        - Otherwise:
          - Updates `out[rawKey] = redactValueInner(entry, seen, undefined, rawKey)`.
      - Otherwise:
        - Updates `out[rawKey] = redactValueInner(entry, seen, undefined, rawKey)`.
- Returns the out.

*Source: [redact.ts:446–473](../../../../packages/vibestack/src/redact.ts#L446-L473)*

### `redactValueInner(value, seen, inheritedSecretKey?, currentKey?)`

*Takes `value`, `seen` (`WeakSet<object>`), optional `inheritedSecretKey` (`string`), and optional `currentKey` (`string`).*

- When the value is a string:
  - Returns whether the value's length is `0 ? "" : REDACTED` if the inherited secret key is present.
  - Sets the scrubbed to `redactUrl(value)` when the current key exists and `URL_LIKE_KEY.test(currentKey)`, otherwise `redactStringSecret…`.
  - Returns `hasEvmKeyContext(currentKey, inheritedSecretKey) ? redactContextualEvmPrivateKeys(scrubbe…`.
- Returns the value if the value is not an object.
- Returns "[Circular]" if the seen already contains the value.
- Adds the value to the seen.
- Runs with guaranteed cleanup:
  - When `Array.isArray(value)`:
    - Returns the redacted (`REDACTED`) if `hasSolanaKeypairContext(currentKey, inheritedSecretKey)` and `isSolanaKeypairBytes(value)`.
    - Delegates to `value.map((item) => redactValueInner(item, seen, inheritedSecretKey, currentKey))`.
  - Sets the out to an empty object.
  - For each `[key, entry]` in `Object.entries(value as Record<string, unknown>)`:
    - When `!(FORBIDDEN_KEYS.has(key))`:
      - When the inherited secret key is missing and the key is "headers" and the entry is set and the entry is an object and `!Array.isArray(entry)`:
        - Updates `out[key] = redactHeadersObject(entry as Record<string, unknown>, seen)`.
        - Skips to the next iteration.
      - Sets the secret key to the key when `isSecretKeyName(key)`, otherwise the inherited secret key.
      - When the secret key is present:
        - When the entry is a string:
          - Updates `out[key] = entry.length === 0 ? "" : REDACTED`.
        - Otherwise:
          - When the entry is set and the entry is an object:
            - Updates `out[key] = redactValueInner(entry, seen, secretKey, key)`.
          - Otherwise:
            - Updates `out[key] = entry`.
      - Otherwise:
        - Updates `out[key] = redactValueInner(entry, seen, undefined, key)`.
  - Returns the out.
  Always afterwards: removes the value from the seen.

*Source: [redact.ts:475–529](../../../../packages/vibestack/src/redact.ts#L475-L529)*

### `redactPayload(value)`

Deep-clone and strictly redact any secret keys, secret arrays/objects, URLs, headers, or secret token patterns in a JSON payload.

*Takes `value` (`T`); returns `T`.*

Delegates to `redactValueInner(value, new WeakSet<object>())`.

*Source: [redact.ts:532–534](../../../../packages/vibestack/src/redact.ts#L532-L534)*

### `matchStringSecretPatterns(text)`

*Takes `text` (`string`); returns `string[]`.*

- Sets the reasons to an empty list.
- Walks through each pattern in the secret value patterns (`SECRET_VALUE_PATTERNS`):
  - Updates `pattern.regex.lastIndex = 0`.
  - If `pattern.regex.test(text)`, appends its name to the reasons.
- Returns the reasons.

*Source: [redact.ts:536–543](../../../../packages/vibestack/src/redact.ts#L536-L543)*

### `scanUrlSecrets(rawUrl, currentPath, out)`

*Takes `rawUrl` (`string`), `currentPath` (`string`), and `out` (`SecretMatch[]`); returns `boolean`.*

- Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)`.
- Sets the is relative to whether the is absolute is missing and `(rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
- Returns false if the is absolute is missing and the is relative is missing.
- Tries the following:
  - Sets the parsed to `new URL(rawUrl)` when the is absolute exists, otherwise `new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
  - If `parsed.username` and `!isRedactedToken(parsed.username)` or `parsed.password` and `!isRedactedToken(parsed.password)`, appends `{ path: currentPath, reason: "unredacted-url-userinfo" }` to the out.
  - For each `[paramKey, paramVal]` in `parsed.searchParams`:
    - When `!(isRedactedToken(paramVal))`:
      - When `isSecretParamName(paramKey)`:
        - Appends `{ path: `${currentPath}?${paramKey}`, reason: `unredacted-s…` to the out.
      - Otherwise:
        - Walks through each reason in `matchStringSecretPatterns(paramVal)`:
          - Appends `{ path: `${currentPath}?${paramKey}`, reason }` to the out.
  - When `parsed.hash` and the parsed's hash length exceeds 1:
    - Calls `parsed.hash.slice(1)`.
    - When `frag.includes("=")`:
      - For each `[fragKey, fragVal]` in `new URLSearchParams(frag)`:
        - When `!(isRedactedToken(fragVal))`:
          - When `isSecretParamName(fragKey)`:
            - Appends `{ path: `${currentPath}#${fragKey}`, reason: `unredacted-se…` to the out.
          - Otherwise:
            - Walks through each reason in `matchStringSecretPatterns(fragVal)`:
              - Appends `{ path: `${currentPath}#${fragKey}`, reason }` to the out.
  - Returns true.
  On failure:
    - Returns false.

*Source: [redact.ts:545–586](../../../../packages/vibestack/src/redact.ts#L545-L586)*

### `scanInlineSecretParams(value, currentPath, out)`

*Takes `value` (`string`), `currentPath` (`string`), and `out` (`SecretMatch[]`).*

- Sets the seen keys to `new Set(out.map((m) => `${m.path}\0${m.reason}`))`.
- Updates `INLINE_SECRET_PARAM_RE.lastIndex = 0`.
- Walks through each m in `value.matchAll(INLINE_SECRET_PARAM_RE)`:
  - Sets the parameter key to `m[2]`.
  - Sets the parameter value to `m[3]`.
  - When `!isRedactedToken(paramVal)`:
    - Sets the match path to ``${currentPath}?${paramKey}``.
    - Sets the reason to ``unredacted-secret-query:${paramKey}``.
    - Sets the dedup to ``${matchPath}\0${reason}``.
    - When the seen keys does not contain the dedup:
      - Adds the dedup to the seen keys.
      - Appends `{ path: matchPath, reason }` to the out.

*Source: [redact.ts:588–604](../../../../packages/vibestack/src/redact.ts#L588-L604)*

### `scanHeaderValue(headerName, headerVal, childPath, out)`

*Takes `headerName` (`string`), `headerVal`, `childPath` (`string`), and `out` (`SecretMatch[]`).*

- When `Array.isArray(headerVal)`:
  - For let i = 0; i < headerVal.length; i += 1:
    - Calls `scanHeaderValue(headerName, headerVal[i], `${childPath}[${i}]`, out)`.
  - Returns.
- Returns if the header value is not a string or `isRedactedToken(headerVal)`.
- When `isSecretHeaderName(headerName)`:
  - Appends `{ path: childPath, reason: `unredacted-secret-header:${head…` to the out.
  - Returns.
- Sets the parsed whole to whether `isUrlHeaderName(headerName)` and `scanUrlSecrets(headerVal, childPath, out)`.
- When the parsed whole is missing:
  - Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
  - Walks through each m in `headerVal.matchAll(INLINE_ABSOLUTE_URL_RE)`:
    - Calls `scanUrlSecrets(m[0]!, childPath, out)`.
- Calls `scanInlineSecretParams(headerVal, childPath, out)`.
- Walks through each reason in `matchStringSecretPatterns(headerVal)`:
  - Appends `{ path: childPath, reason }` to the out.

*Source: [redact.ts:606–629](../../../../packages/vibestack/src/redact.ts#L606-L629)*

### `scanSecretsInner(value, currentPath, out, seen, inheritedSecretKey?, currentKey?)`

*Takes `value`, `currentPath` (`string`), `out` (`SecretMatch[]`), `seen` (`WeakSet<object>`), optional `inheritedSecretKey` (`string`), and optional `currentKey` (`string`).*

- When the value is a string:
  - Returns if `isRedactedToken(value)`.
  - Calls `matchStringSecretPatterns(value)`.
  - Walks through each reason in the patterns:
    - Appends `{ path: currentPath, reason }` to the out.
  - Sets the saw evm private key to whether `hasEvmKeyContext(currentKey, inheritedSecretKey)` and `containsEvmPrivateKey(value)`.
  - If the saw evm private key exists, appends `{ path: currentPath, reason: "evm-private-key" }` to the out.
  - Sets the parsed whole to whether `(Boolean(currentKey && URL_LIKE_KEY.test(currentKey)) || isRelativeUrlString(value)…`.
  - When the parsed whole is missing:
    - Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
    - Walks through each m in `value.matchAll(INLINE_ABSOLUTE_URL_RE)`:
      - Calls `scanUrlSecrets(m[0]!, currentPath, out)`.
  - Calls `scanInlineSecretParams(value, currentPath, out)`.
  - If the patterns is empty and the saw evm private key is missing and the inherited secret key is present, appends `{ path: currentPath, reason: `unredacted-secret-field:${inh…` to the out.
  - Returns.
- Returns if the value is not an object.
- Returns if the seen already contains the value.
- Adds the value to the seen.
- Runs with guaranteed cleanup:
  - When `Array.isArray(value)`:
    - When `hasSolanaKeypairContext(currentKey, inheritedSecretKey)` and `isSolanaKeypairBytes(value)`:
      - Appends `{ path: currentPath, reason: "solana-keypair-bytes" }` to the out.
      - Returns.
    - For let i = 0; i < value.length; i += 1:
      - Calls `scanSecretsInner(value[i], `${currentPath}[${i}]`, out, seen, inheritedSecretKey, curre…`.
    - Returns.
  - Returns if `isShapeNodeLike(value)`.
  - When `isResponseShapeLike(value)`:
    - Sets the content type to whether `(value as Record<string, unknown>).contentType`.
    - If the content type is a string, calls `scanSecretsInner(contentType, `${currentPath}.contentType`, out, seen, inheritedSecretK…`.
    - Returns.
  - Sets the rec to the value.
  - For each `[key, entry]` in `Object.entries(rec)`:
    - Sets the child path to ``${currentPath}.${key}`` when the current path exists, otherwise the key.
    - When the inherited secret key is missing and the key is "headers" and the entry is set and the entry is an object and `!Array.isArray(entry)`:
      - For each `[headerName, headerVal]` in `Object.entries(entry as Record<string, unknown>)`:
        - Calls `scanHeaderValue(headerName.toLowerCase(), headerVal, `${childPath}.${headerName}`, out)`.
      - Skips to the next iteration.
    - Sets the next secret key to the key when `isSecretKeyName(key)`, otherwise the inherited secret key.
    - Calls `scanSecretsInner(entry, childPath, out, seen, nextSecretKey, key)`.
  Always afterwards: removes the value from the seen.

*Source: [redact.ts:631–700](../../../../packages/vibestack/src/redact.ts#L631-L700)*

### `findSecrets(value, rootPath?)`

Find all unredacted secrets in a string, header map, URL, or nested JSON structure.

*Takes `value` and optional `rootPath` (`string`); returns `readonly SecretMatch[]`.*

Sets the matches to an empty list, calls `scanSecretsInner(value, rootPath, matches, new WeakSet<object>())`, and returns the matches.

*Source: [redact.ts:703–707](../../../../packages/vibestack/src/redact.ts#L703-L707)*

### `assertNoSecrets(value, context?)`

Assert that a value contains zero unredacted secrets; throws {@link SecretLeakError} otherwise.

*Takes `value` and optional `context` (`string`).*

Calls `findSecrets(value)` (Find all unredacted secrets in a string, header map, URL, or nested JSON structure.), then throws `SecretLeakError` (`matches, context`) if the matches is non-empty.

*Source: [redact.ts:710–715](../../../../packages/vibestack/src/redact.ts#L710-L715)*
