# redact.ts

*Source: [packages/vibestack/src/redact.ts](../../../../packages/vibestack/src/redact.ts) · TypeScript · rev `d3997de2b726`*

## Data Shapes & Contracts

### `SecretPattern` *(Data Shape)* · [redact.ts:82–85](../../../../packages/vibestack/src/redact.ts#L82-L85)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **regex** | `RegExp` | required, read-only |

### `SecretMatch` *(Data Shape)* · [redact.ts:135–138](../../../../packages/vibestack/src/redact.ts#L135-L138)

Detected unredacted secret finding produced by {@link findSecrets}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **reason** | text | required, read-only |

### `SecretLeakError` *(Class)* · [redact.ts:141–150](../../../../packages/vibestack/src/redact.ts#L141-L150)

Error raised by {@link assertNoSecrets} whenever an unredacted secret is detected.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **matches** | list of `SecretMatch` | required, read-only |

## Behavior

### `REDACTED`

Canonical placeholder replacing redacted secrets.

*Returns `"[REDACTED]"`.*

Sets the redacted (`REDACTED`) to "[REDACTED]".

*Source: [redact.ts:2](../../../../packages/vibestack/src/redact.ts#L2)*

### `SECRET_VALUE_PATTERNS`

| name | regex |
| :--- | :--- |
| "jwt" | /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-… |
| "sk-key" | /\bsk[-_](?:live\|test\|proj\|ant\|svcacct)?[-_A-Za… |
| "webhook-or-restricted-key" | /\b(?:whsec\|rk_live\|rk_test)_[A-Za-z0-9]{10,}(?… |
| "github-token" | /\b(?:ghp\|gho\|ghu\|ghs\|ghr)_[A-Za-z0-9]{16,}(?![… |
| "github-pat" | /\bgithub_pat_[A-Za-z0-9_]{20,}(?![A-Za-z0-9_])… |
| "slack-token" | /\bxox[baprs]-[A-Za-z0-9-]{10,}(?![A-Za-z0-9-])… |
| "google-api-key" | /\bAIza[0-9A-Za-z_-]{20,}(?![0-9A-Za-z_-])/g |
| "aws-access-key" | /\b(?:AKIA\|ASIA)[0-9A-Z]{16}(?![0-9A-Z])/g |
| "pypi-token" | /\bpypi-AgEI[A-Za-z0-9_-]{20,}\b/g |
| "crates-token" | /\bcio[A-Za-z0-9]{20,}\b/g |
| "npm-token" | /\bnpm_[A-Za-z0-9]{20,}\b/g |
| "rpc-provider-url-key" | /\b(?:https?\|wss?):\/\/[a-z0-9.-]+\.(?:g\.alche… |
| "private-key-pem" | /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?(… |
| "bearer-token" | /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/gi |
| "basic-auth" | /\bBasic\s+[A-Za-z0-9+/=]{6,}/gi |
| "url-userinfo" | /\b(?:https?\|wss?\|postgres(?:ql)?\|mysql\|mariadb… |

*Source: [redact.ts:87–113](../../../../packages/vibestack/src/redact.ts#L87-L113)*

### `hasOnlyKeys(rec, allowed)`

*Takes `rec` (map from text to any value) and `allowed` (list of text); returns yes/no flag.*

Lists the keys of `rec`, then checks whether every item in the keys satisfies `allowed.includes(k)`.

*Source: [redact.ts:152–155](../../../../packages/vibestack/src/redact.ts#L152-L155)*

### `isShapeNodeLike(value)`

Structural runtime check for `ShapeNode` descriptors (holds only type tags, never raw secret values).

*Takes `value`; returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isShapeNodeLike"])
    s2{"the value is not an object or the value is …?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set rec"]
    s2 --> s4
    s5["Set kind"]
    s4 --> s5
    s6{"the kind is not a string?"}
    s5 --> s6
    s7["Return false"]
    s6 -- "Yes" --> s7
    s8["match"]
    s6 --> s8
```

- Returns false if the value is not an object or the value is not set or the value is an array.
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
    - Returns whether `hasOnlyKeys(rec, ["kind", "item", "empty"])` and the rec's item is a shape node like and `(rec.empty ==…`.
  When `"object"`:
    - Returns false if `!hasOnlyKeys(rec, ["kind", "fields"])`.
    - Returns false if the rec's fields is not an object or the rec's fields is not set or the rec's fields is an array.
    - Checks whether every item in `Object.values(rec.fields as Record<string, unknown>)` satisfies `v` is a shape node like.
  When `"union"`:
    - Returns whether `hasOnlyKeys(rec, ["kind", "variants"])` and the rec's variants is an array and `rec.variants.eve…`.
  Default:
    - Returns false.

*Source: [redact.ts:158–199](../../../../packages/vibestack/src/redact.ts#L158-L199)*

### `isResponseShapeLike(value)`

Structural runtime check for `ResponseShape` descriptors.

*Takes `value`; returns yes/no flag.*

Returns false if the value is not an object or the value is not set or the value is an array, sets the rec to the value, and returns whether `hasOnlyKeys(rec, ["status", "contentType", "body"])` and the rec's status is a number and `…`.

*Source: [redact.ts:202–211](../../../../packages/vibestack/src/redact.ts#L202-L211)*

### `splitIdentifierWords(key)`

*Takes `key` (text); returns list of text.*

Filters `key
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)` to items `Boolean`.

*Source: [redact.ts:213–219](../../../../packages/vibestack/src/redact.ts#L213-L219)*

### `isSecretKeyName(key)`

Determine whether a JSON/object key name denotes a sensitive credential field (singular or plural).

*Takes `key` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isSecretKeyName"])
    s2["key.toLowerCase()"]
    s1 --> s2
    s3{"the safe telemetry keys (SAFE_TELEMETRY_KEY…?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["splitIdentifierWords(key)"]
    s3 --> s5
    s6{"the words is empty?"}
    s5 --> s6
    s7["Return false"]
    s6 -- "Yes" --> s7
    s8["Joins words with _"]
    s6 --> s8
    s9{"the safe telemetry keys (SAFE_TELEMETRY_KEY…?"}
    s8 --> s9
    s10["Return false"]
    s9 -- "Yes" --> s10
    s11["For each word in words"]
    s9 --> s11
    s12["words.at(-1)"]
    s11 --> s12
    s13{"the last is key or the last is keys or the …?"}
    s12 --> s13
    s14["Return true"]
    s13 -- "Yes" --> s14
    s15{"the first item in the words is auth or the …?"}
    s13 --> s15
    s16["Return true"]
    s15 -- "Yes" --> s16
    s17(["Return false"])
    s15 --> s17
```

- Calls `key.toLowerCase()`.
- Returns false if the safe telemetry keys (`SAFE_TELEMETRY_KEYS`) already contains the lower.
- Calls `splitIdentifierWords(key)`.
- Returns false if the words is empty.
- Joins `words` with "_".
- Returns false if the safe telemetry keys (`SAFE_TELEMETRY_KEYS`) already contains the normalized.
- Walks through each word in the words:
  - Returns true if the word is "secret" or the word is "secrets" or the word is "password" or the word is "passwords" or the word is "passwd" or the word is "passwds" or `word =…`.
- Calls `words.at(-1)`.
- Returns true if the last is "key" or the last is "keys" or the last is "token" or the last is "tokens" or the last is "auth" or the last is "signature" or the last is `"signatur…`.
- Returns true when the first item in the words is "auth" or the first item in the words is "oauth", otherwise returns false.

*Source: [redact.ts:222–270](../../../../packages/vibestack/src/redact.ts#L222-L270)*

### `isSecretHeaderName(name)`

Determine whether an HTTP header name is sensitive and must be redacted.

*Takes `name` (text); returns yes/no flag.*

Calls `name.toLowerCase()`, then returns whether the secret header exact (`SECRET_HEADER_EXACT`) already contains the lower or `SECRET_HEADER_FRAGMENT.test(lower)`.

*Source: [redact.ts:273–276](../../../../packages/vibestack/src/redact.ts#L273-L276)*

### `isSecretParamName(name)`

*Takes `name` (text); returns yes/no flag.*

Calls `name.toLowerCase()`, then returns whether the secret query exact (`SECRET_QUERY_EXACT`) already contains the lower or the name is a secret key name.

*Source: [redact.ts:278–281](../../../../packages/vibestack/src/redact.ts#L278-L281)*

### `isRedactedToken(value)`

*Takes `value` (text); returns yes/no flag.*

- Returns true if the value is the redacted (`REDACTED`) or the value is "".
- Tries to returns whether `decodeURIComponent(value)` is the redacted (`REDACTED`); if that fails, returns false.

*Source: [redact.ts:283–290](../../../../packages/vibestack/src/redact.ts#L283-L290)*

### `redactPatternMatches(text)`

*Takes `text` (text); returns text.*

- Sets the out to the text.
- Walks through each pattern in the secret value patterns (`SECRET_VALUE_PATTERNS`):
  - Updates `pattern.regex.lastIndex = 0`.
  - Updates the out to `out.replace(pattern.regex, REDACTED)`.
- Returns the out.

*Source: [redact.ts:292–299](../../../../packages/vibestack/src/redact.ts#L292-L299)*

### `redactParamString(raw)`

*Takes `raw` (text); returns text.*

```mermaid
flowchart TD
    s1(["redactParamString"])
    s2{"the raw is missing?"}
    s1 --> s2
    s3["Return raw"]
    s2 -- "Yes" --> s3
    s4{"!raw.includes(=)?"}
    s2 --> s4
    s5["redactPatternMatches(raw)"]
    s4 -- "Yes" --> s5
    s6["Set next"]
    s4 --> s6
    s7["For each [k, v] in new URLSearchParams(raw)"]
    s6 --> s7
    s8["next.toString().replaceAll(%5BREDACTED%5D, RE…"]
    s7 --> s8
```

- Returns the raw if the raw is missing.
- If `!raw.includes("=")`, delegates to `redactPatternMatches(raw)`.
- Sets the next to `new URLSearchParams()`.
- Walks through each entry (`k` and `v`) in `new URLSearchParams(raw)`:
  - When `k` is a secret parameter name:
    - Calls `next.append(k, v === "" ? "" : REDACTED)`.
  - Otherwise:
    - Calls `next.append(k, redactPatternMatches(v))`.
- Delegates to `next.toString().replaceAll("%5BREDACTED%5D", REDACTED)`.

*Source: [redact.ts:301–313](../../../../packages/vibestack/src/redact.ts#L301-L313)*

### `isRelativeUrlString(value)`

*Takes `value` (text); returns yes/no flag.*

Returns whether the value starts with "/" and `value.includes("?")` or `value.includes("#")`.

*Source: [redact.ts:315–317](../../../../packages/vibestack/src/redact.ts#L315-L317)*

### `isUrlHeaderName(lowerKey)`

*Takes `lowerKey` (text); returns yes/no flag.*

Returns whether the lower key is "location" or the lower key is "referer" or the lower key is "referrer" or `URL_LIKE_…`.

*Source: [redact.ts:319–321](../../../../packages/vibestack/src/redact.ts#L319-L321)*

### `isSolanaKeypairBytes(value)`

*Takes `value`; returns yes/no flag.*

Returns `Array.isArray(value) && value.length === 64 && value.every((n) => typeof n === "number" &…`.

*Source: [redact.ts:323–329](../../../../packages/vibestack/src/redact.ts#L323-L329)*

### `hasEvmKeyContext(currentKey?, inheritedSecretKey?)`

*Takes optional `currentKey` (text) and optional `inheritedSecretKey` (text); returns yes/no flag.*

Delegates to `Boolean( (currentKey && EVM_PRIVATE_KEY_CONTEXT_RE.test(currentKey)) || (inheritedSecre…`.

*Source: [redact.ts:331–336](../../../../packages/vibestack/src/redact.ts#L331-L336)*

### `hasSolanaKeypairContext(currentKey?, inheritedSecretKey?)`

*Takes optional `currentKey` (text) and optional `inheritedSecretKey` (text); returns yes/no flag.*

Delegates to `Boolean( (currentKey && SOLANA_KEYPAIR_CONTEXT_RE.test(currentKey)) || (inheritedSecret…`.

*Source: [redact.ts:338–343](../../../../packages/vibestack/src/redact.ts#L338-L343)*

### `redactContextualEvmPrivateKeys(text)`

*Takes `text` (text); returns text.*

Updates `EVM_PRIVATE_KEY_RE.lastIndex = 0`, then delegates to `text.replace(EVM_PRIVATE_KEY_RE, REDACTED)`.

*Source: [redact.ts:345–348](../../../../packages/vibestack/src/redact.ts#L345-L348)*

### `containsEvmPrivateKey(text)`

*Takes `text` (text); returns yes/no flag.*

Updates `EVM_PRIVATE_KEY_RE.lastIndex = 0`, then delegates to `EVM_PRIVATE_KEY_RE.test(text)`.

*Source: [redact.ts:350–353](../../../../packages/vibestack/src/redact.ts#L350-L353)*

### `redactInlineParamsAndPatterns(text)`

*Takes `text` (text); returns text.*

Updates `INLINE_SECRET_PARAM_RE.lastIndex = 0`, calls `text.replace(INLINE_SECRET_PARAM_RE, (full, sep: string, param: string, val: string) =>…`, and delegates to `redactPatternMatches(scrubbed)`.

*Source: [redact.ts:355–361](../../../../packages/vibestack/src/redact.ts#L355-L361)*

### `redactParsedUrl(rawUrl)`

*Takes `rawUrl` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["redactParsedUrl"])
    s2["/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)"]
    s1 --> s2
    s3["Set is relative"]
    s2 --> s3
    s4{"the is absolute is missing and the is relat…?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)`.
- Sets the is relative to whether the is absolute is missing and `(rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
- Returns nothing (`undefined`) if the is absolute is missing and the is relative is missing.
- Tries the following:
  - Sets the parsed to `new URL(rawUrl)` when the is absolute exists, otherwise `new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
  - If `parsed.username`, updates `parsed.username = REDACTED`.
  - If `parsed.password`, updates `parsed.password = REDACTED`.
  - When `parsed.search`:
    - Sets the next parameters to `new URLSearchParams()`.
    - Walks through each entry (`key` and `value`) in the parsed's search parameters:
      - When the key is a secret parameter name:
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

*Takes `rawUrl` (text); returns text.*

Calls `redactParsedUrl(rawUrl)`, returns the parsed if the parsed is present, and delegates to `redactStringSecrets(rawUrl)` (Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.).

*Source: [redact.ts:407–411](../../../../packages/vibestack/src/redact.ts#L407-L411)*

### `redactStringSecrets(text)`

Scrub any inline URLs (userinfo/query/fragment secrets), relative secret params, and known token/key patterns in an arbitrary string.

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["redactStringSecrets"])
    s2{"the text is missing or the text is the reda…?"}
    s1 --> s2
    s3["Return text"]
    s2 -- "Yes" --> s3
    s4{"the text is relative URL string?"}
    s2 --> s4
    s5["redactParsedUrl(text)"]
    s4 -- "Yes" --> s5
    s6["INLINE_ABSOLUTE_URL_RE.lastIndex = 0"]
    s4 --> s6
    s7["text.replace(INLINE_ABSOLUTE_URL_RE, (matched…"]
    s6 --> s7
    s8["redactInlineParamsAndPatterns(out)"]
    s7 --> s8
```

- Returns the text if the text is missing or the text is the redacted (`REDACTED`).
- When the text is relative URL string:
  - Calls `redactParsedUrl(text)`.
  - If the parsed is present, delegates to `redactInlineParamsAndPatterns(parsed)`.
- Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
- Calls `text.replace(INLINE_ABSOLUTE_URL_RE, (matchedUrl) => redactParsedUrl(matchedUrl) ?? red…`.
- Delegates to `redactInlineParamsAndPatterns(out)`.

*Source: [redact.ts:414–423](../../../../packages/vibestack/src/redact.ts#L414-L423)*

### `redactHeaders(headers)`

Redact sensitive HTTP headers (auth, cookies, API keys, signatures), URL headers (`location`), and inline secret tokens.

*Takes `headers` (`Readonly<Record<string, string` or list of text or `undefi…`); returns map from text to text.*

```mermaid
flowchart TD
    s1(["redactHeaders"])
    s2["Set out"]
    s1 --> s2
    s3["For each [rawKey, rawValue] in Object.entries…"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty object.
- Walks through each entry (`rawKey` and `rawValue`) in `Object.entries(headers)`:
  - When the raw value is present:
    - Calls `rawKey.toLowerCase()`.
    - When `!(FORBIDDEN_KEYS.has(key))`:
      - Sets the joined to the raw value when the raw value is a string, otherwise `rawValue.join(", ")`.
      - When the key is a secret header name:
        - Updates `out[key] = joined === "" ? "" : REDACTED`.
      - Otherwise:
        - When the key is an URL header name:
          - Updates `out[key] = redactUrl(joined)`.
        - Otherwise:
          - Updates `out[key] = redactStringSecrets(joined)`.
- Returns the out.

*Source: [redact.ts:426–444](../../../../packages/vibestack/src/redact.ts#L426-L444)*

### `redactHeadersObject(headersObj, seen)`

*Takes `headersObj` (map from text to any value) and `seen` (`WeakSet<object>`); returns map from text to any value.*

```mermaid
flowchart TD
    s1(["redactHeadersObject"])
    s2["Set out"]
    s1 --> s2
    s3["For each [rawKey, entry] in Object.entries(he…"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty object.
- Walks through each entry (`rawKey` and `entry`) in `Object.entries(headersObj)`:
  - When `!(FORBIDDEN_KEYS.has(rawKey))`:
    - Calls `rawKey.toLowerCase()`.
    - When the lower is a secret header name:
      - When the entry is a string:
        - Updates `out[rawKey] = entry.length === 0 ? "" : REDACTED`.
      - Otherwise:
        - When the entry is set and the entry is an object:
          - Updates `out[rawKey] = redactValueInner(entry, seen, rawKey, rawKey)`.
        - Otherwise:
          - Updates `out[rawKey] = entry`.
    - Otherwise:
      - When the lower is an URL header name:
        - When the entry is a string:
          - Updates `out[rawKey] = redactUrl(entry)`.
        - Otherwise:
          - Updates `out[rawKey] = redactValueInner(entry, seen, undefined, rawKey)`.
      - Otherwise:
        - Updates `out[rawKey] = redactValueInner(entry, seen, undefined, rawKey)`.
- Returns the out.

*Source: [redact.ts:446–473](../../../../packages/vibestack/src/redact.ts#L446-L473)*

### `redactValueInner(value, seen, inheritedSecretKey?, currentKey?)`

*Takes `value`, `seen` (`WeakSet<object>`), optional `inheritedSecretKey` (text), and optional `currentKey` (text).*

```mermaid
flowchart TD
    s1(["redactValueInner"])
    s2{"the value is a string?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the value is not an object?"}
    s2 --> s4
    s5["Return value"]
    s4 -- "Yes" --> s5
    s6{"the seen already contains the value?"}
    s4 --> s6
    s7["Return [Circular]"]
    s6 -- "Yes" --> s7
    s8["seen.add(value)"]
    s6 --> s8
    s9["Guaranteed cleanup block"]
    s8 --> s9
```

- When the value is a string:
  - Returns whether the value's length is `0 ? "" : REDACTED` if the inherited secret key is present.
  - Sets the scrubbed to `redactUrl(value)` when the current key exists and `URL_LIKE_KEY.test(currentKey)`, otherwise `redactStringSecret…`.
  - Returns `hasEvmKeyContext(currentKey, inheritedSecretKey) ? redactContextualEvmPrivateKeys(scrubbe…`.
- Returns the value if the value is not an object.
- Returns "[Circular]" if the seen already contains the value.
- Adds the value to the seen.
- Runs with guaranteed cleanup:
  - When the value is an array:
    - Returns the redacted (`REDACTED`) if `hasSolanaKeypairContext(currentKey, inheritedSecretKey)` and the value is a solana keypair bytes.
    - Transforms each item of the value.
  - Sets the out to an empty object.
  - Walks through each entry (`key` and `entry`) in `Object.entries(value as Record<string, unknown>)`:
    - When `!(FORBIDDEN_KEYS.has(key))`:
      - When the inherited secret key is missing and the key is "headers" and the entry is set and the entry is an object and the entry is not an array:
        - Updates `out[key] = redactHeadersObject(entry as Record<string, unknown>, seen)`.
        - Skips to the next iteration.
      - Sets the secret key to the key when the key is a secret key name, otherwise the inherited secret key.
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

*Takes `text` (text); returns list of text.*

- Sets the reasons to an empty list.
- Walks through each pattern in the secret value patterns (`SECRET_VALUE_PATTERNS`):
  - Updates `pattern.regex.lastIndex = 0`.
  - If `pattern.regex.test(text)`, appends its name to the reasons.
- Returns the reasons.

*Source: [redact.ts:536–543](../../../../packages/vibestack/src/redact.ts#L536-L543)*

### `scanUrlSecrets(rawUrl, currentPath, out)`

*Takes `rawUrl` (text), `currentPath` (text), and `out` (list of `SecretMatch`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["scanUrlSecrets"])
    s2["/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)"]
    s1 --> s2
    s3["Set is relative"]
    s2 --> s3
    s4{"the is absolute is missing and the is relat…?"}
    s3 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Calls `/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)`.
- Sets the is relative to whether the is absolute is missing and `(rawUrl.startsWith("/") || rawUrl.startsWith("?") || rawUrl.startsWi…`.
- Returns false if the is absolute is missing and the is relative is missing.
- Tries the following:
  - Sets the parsed to `new URL(rawUrl)` when the is absolute exists, otherwise `new URL(rawUrl, RELATIVE_URL_SENTINEL_ORIGIN)`.
  - If `parsed.username` and the parsed's username is not redacted token or `parsed.password` and the parsed's password is not redacted token, appends an object containing `path` and `reason` to the out.
  - Walks through each entry (`paramKey` and `paramVal`) in the parsed's search parameters:
    - When `!(isRedactedToken(paramVal))`:
      - When the parameter key is a secret parameter name:
        - Appends an object containing `path`, `currentPath`, `paramKey`, and `reason` to the out.
      - Otherwise:
        - Walks through each reason in `matchStringSecretPatterns(paramVal)`:
          - Appends `{ path: `${currentPath}?${paramKey}`, reason }` to the out.
  - When `parsed.hash` and the parsed's hash length exceeds 1:
    - Calls `parsed.hash.slice(1)`.
    - When `frag.includes("=")`:
      - Walks through each entry (`fragKey` and `fragVal`) in `new URLSearchParams(frag)`:
        - When `!(isRedactedToken(fragVal))`:
          - When the frag key is a secret parameter name:
            - Appends an object containing `path`, `currentPath`, `fragKey`, and `reason` to the out.
          - Otherwise:
            - Walks through each reason in `matchStringSecretPatterns(fragVal)`:
              - Appends `{ path: `${currentPath}#${fragKey}`, reason }` to the out.
  - Returns true.
  On failure:
    - Returns false.

*Source: [redact.ts:545–586](../../../../packages/vibestack/src/redact.ts#L545-L586)*

### `scanInlineSecretParams(value, currentPath, out)`

*Takes `value` (text), `currentPath` (text), and `out` (list of `SecretMatch`).*

```mermaid
flowchart TD
    s1(["scanInlineSecretParams"])
    s2["Set seen keys"]
    s1 --> s2
    s3["INLINE_SECRET_PARAM_RE.lastIndex = 0"]
    s2 --> s3
    s4["For each m in value.matchAll(INLINE_SECRET_PA…"]
    s3 --> s4
```

- Sets the seen keys to `new Set(out.map((m) => `${m.path}\0${m.reason}`))`.
- Updates `INLINE_SECRET_PARAM_RE.lastIndex = 0`.
- Walks through each `m` in `value.matchAll(INLINE_SECRET_PARAM_RE)`:
  - Sets the parameter key to `m[2]`.
  - Sets the parameter value to `m[3]`.
  - When the parameter value is not redacted token:
    - Sets the match path to ``${currentPath}?${paramKey}``.
    - Sets the reason to ``unredacted-secret-query:${paramKey}``.
    - Sets the dedup to ``${matchPath}\0${reason}``.
    - When the seen keys does not contain the dedup:
      - Adds the dedup to the seen keys.
      - Appends `{ path: matchPath, reason }` to the out.

*Source: [redact.ts:588–604](../../../../packages/vibestack/src/redact.ts#L588-L604)*

### `scanHeaderValue(headerName, headerVal, childPath, out)`

*Takes `headerName` (text), `headerVal`, `childPath` (text), and `out` (list of `SecretMatch`).*

```mermaid
flowchart TD
    s1(["scanHeaderValue"])
    s2{"the header value is an array?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4{"the header value is not a string or the hea…?"}
    s2 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6{"the header name is a secret header name?"}
    s4 --> s6
    s7["Appends { path: childPath, reason: unredact…"]
    s6 -- "Yes" --> s7
    s8["Set parsed whole"]
    s6 --> s8
    s9{"the parsed whole is missing?"}
    s8 --> s9
    s10["INLINE_ABSOLUTE_URL_RE.lastIndex = 0"]
    s9 -- "Yes" --> s10
    s11["scanInlineSecretParams(headerVal, childPath, …"]
    s9 --> s11
    s12["For each reason in matchStringSecretPatterns(…"]
    s11 --> s12
```

- When the header value is an array:
  - For let i = 0; i < headerVal.length; i += 1:
    - Calls `scanHeaderValue(headerName, headerVal[i], `${childPath}[${i}]`, out)`.
  - Returns.
- Returns if the header value is not a string or the header value is redacted token.
- When the header name is a secret header name:
  - Appends an object containing `path` and `reason` to the out.
  - Returns.
- Sets the parsed whole to whether the header name is an URL header name and `scanUrlSecrets(headerVal, childPath, out)`.
- When the parsed whole is missing:
  - Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
  - Walks through each `m` in `headerVal.matchAll(INLINE_ABSOLUTE_URL_RE)`:
    - Calls `scanUrlSecrets(m[0]!, childPath, out)`.
- Calls `scanInlineSecretParams(headerVal, childPath, out)`.
- Walks through each reason in `matchStringSecretPatterns(headerVal)`:
  - Appends `{ path: childPath, reason }` to the out.

*Source: [redact.ts:606–629](../../../../packages/vibestack/src/redact.ts#L606-L629)*

### `scanSecretsInner(value, currentPath, out, seen, inheritedSecretKey?, currentKey?)`

*Takes `value`, `currentPath` (text), `out` (list of `SecretMatch`), `seen` (`WeakSet<object>`), optional `inheritedSecretKey` (text), and optional `currentKey` (text).*

- When the value is a string:
  - Returns if the value is redacted token.
  - Calls `matchStringSecretPatterns(value)`.
  - Walks through each reason in the patterns:
    - Appends `{ path: currentPath, reason }` to the out.
  - Sets the saw evm private key to whether `hasEvmKeyContext(currentKey, inheritedSecretKey)` and `containsEvmPrivateKey(value)`.
  - If the saw evm private key exists, appends `{ path: currentPath, reason: "evm-private-key" }` to the out.
  - Sets the parsed whole to whether `(Boolean(currentKey && URL_LIKE_KEY.test(currentKey)) || isRelativeUrlString(value)…`.
  - When the parsed whole is missing:
    - Updates `INLINE_ABSOLUTE_URL_RE.lastIndex = 0`.
    - Walks through each `m` in `value.matchAll(INLINE_ABSOLUTE_URL_RE)`:
      - Calls `scanUrlSecrets(m[0]!, currentPath, out)`.
  - Calls `scanInlineSecretParams(value, currentPath, out)`.
  - If the patterns is empty and the saw evm private key is missing and the inherited secret key is present, appends an object containing `path` and `reason` to the out.
  - Returns.
- Returns if the value is not an object.
- Returns if the seen already contains the value.
- Adds the value to the seen.
- Runs with guaranteed cleanup:
  - When the value is an array:
    - When `hasSolanaKeypairContext(currentKey, inheritedSecretKey)` and the value is a solana keypair bytes:
      - Appends an object containing `path` and `reason` to the out.
      - Returns.
    - For let i = 0; i < value.length; i += 1:
      - Calls `scanSecretsInner(value[i], `${currentPath}[${i}]`, out, seen, inheritedSecretKey, curre…`.
    - Returns.
  - Returns if the value is a shape node like.
  - When the value is a response shape like:
    - Sets the content type to `(value as Record<string, unknown>).contentType`.
    - If the content type is a string, calls `scanSecretsInner(contentType, `${currentPath}.contentType`, out, seen, inheritedSecretK…`.
    - Returns.
  - Sets the rec to the value.
  - Walks through each entry (`key` and `entry`) in `Object.entries(rec)`:
    - Sets the child path to ``${currentPath}.${key}`` when the current path exists, otherwise the key.
    - When the inherited secret key is missing and the key is "headers" and the entry is set and the entry is an object and the entry is not an array:
      - Walks through each entry (`headerName` and `headerVal`) in `Object.entries(entry as Record<string, unknown>)`:
        - Calls `scanHeaderValue(headerName.toLowerCase(), headerVal, `${childPath}.${headerName}`, out)`.
      - Skips to the next iteration.
    - Sets the next secret key to the key when the key is a secret key name, otherwise the inherited secret key.
    - Calls `scanSecretsInner(entry, childPath, out, seen, nextSecretKey, key)`.
  Always afterwards: removes the value from the seen.

*Source: [redact.ts:631–700](../../../../packages/vibestack/src/redact.ts#L631-L700)*

### `findSecrets(value, rootPath?)`

Find all unredacted secrets in a string, header map, URL, or nested JSON structure.

*Takes `value` and optional `rootPath` (text); returns list of `SecretMatch`.*

Sets the matches to an empty list, calls `scanSecretsInner(value, rootPath, matches, new WeakSet<object>())`, and returns the matches.

*Source: [redact.ts:703–707](../../../../packages/vibestack/src/redact.ts#L703-L707)*

### `assertNoSecrets(value, context?)`

Assert that a value contains zero unredacted secrets; throws {@link SecretLeakError} otherwise.

*Takes `value` and optional `context` (text).*

Calls `findSecrets(value)` (Find all unredacted secrets in a string, header map, URL, or nested JSON structure.), then throws `SecretLeakError` (`matches, context`) if the matches is non-empty.

*Source: [redact.ts:710–715](../../../../packages/vibestack/src/redact.ts#L710-L715)*
