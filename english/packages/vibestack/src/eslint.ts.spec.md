# eslint.ts

*Source: [packages/vibestack/src/eslint.ts](../../../../packages/vibestack/src/eslint.ts) · TypeScript · rev `9277e52b2def`*

## Data Shapes & Contracts

### `SourcePos` *(Data Shape)* · [eslint.ts:16–19](../../../../packages/vibestack/src/eslint.ts#L16-L19)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **line** | number | required, read-only |
| **column** | number | required, read-only |

### `SourceLoc` *(Data Shape)* · [eslint.ts:21–24](../../../../packages/vibestack/src/eslint.ts#L21-L24)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **start** | `SourcePos` | required, read-only |
| **end** | `SourcePos` | required, read-only |

### `EslintComment` *(Data Shape)* · [eslint.ts:26–29](../../../../packages/vibestack/src/eslint.ts#L26-L29)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **value** | text | required, read-only |
| **loc** | `SourceLoc` | required, read-only |

### `EslintParser` *(Data Shape)* · [eslint.ts:31–37](../../../../packages/vibestack/src/eslint.ts#L31-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **meta** | `{ readonly name?: string; readonly version?: string }` | optional, read-only |
| **parseForESLint** | `{ readonly ast: { readonly comments?: readonly EslintComment[]; readonl…` | required |

### `FlatConfig` *(Data Shape)* · [eslint.ts:40–54](../../../../packages/vibestack/src/eslint.ts#L40-L54)

Minimal structural shape of an ESLint flat-config entry.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | optional text | optional |
| **basePath** | optional text | optional |
| **files** | optional `(string \| string[])[]` | optional |
| **ignores** | optional list of text | optional |
| **language** | optional text | optional |
| **linterOptions** | optional `object` | optional |
| **languageOptions** | `{ parser?: object \| undefined parserOptions?: object \| undefined } \| un…` | optional |
| **plugins** | optional `object` | optional |
| **settings** | optional `object` | optional |
| **rules** | optional `object` | optional |

### `WorkspaceBarrelsOptions` *(Data Shape)* · [eslint.ts:57–64](../../../../packages/vibestack/src/eslint.ts#L57-L64)

Options for {@link withWorkspaceBarrels}.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **allowExports** | `Readonly<Record<string, readonly string[]>>` | optional, read-only |
| **allowImports** | `Readonly<Record<string, readonly string[]>>` | optional, read-only |

### `JsonProperty` *(Data Shape)* · [eslint.ts:77–81](../../../../packages/vibestack/src/eslint.ts#L77-L81)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | text | required, read-only |
| **keyLoc** | `SourceLoc` | required, read-only |
| **value** | `JsonNode` | required, read-only |

### `WorkspaceGlobs` *(Data Shape)* · [eslint.ts:95–98](../../../../packages/vibestack/src/eslint.ts#L95-L98)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **include** | list of text | required, read-only |
| **exclude** | list of text | required, read-only |

### `WorkspacePackage` *(Data Shape)* · [eslint.ts:100–104](../../../../packages/vibestack/src/eslint.ts#L100-L104)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | `PackageName` | required, read-only |
| **manifestPath** | `RelPath` | required, read-only |
| **allowedAssetSubpaths** | set of `Subpath` | required, read-only |

### `WorkspaceIndex` *(Data Shape)* · [eslint.ts:106–111](../../../../packages/vibestack/src/eslint.ts#L106-L111)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **manifestFiles** | list of text | required, read-only |
| **manifestIgnores** | list of text | required, read-only |
| **packages** | `ReadonlyMap<PackageName, WorkspacePackage>` | required, read-only |

### `NormalizedRatchet` *(Data Shape)* · [eslint.ts:113–116](../../../../packages/vibestack/src/eslint.ts#L113-L116)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **exports** | `ReadonlyMap<RelPath, ReadonlySet<Subpath>>` | required, read-only |
| **imports** | `ReadonlyMap<RelPath, ReadonlySet<SubpathSpecifier>>` | required, read-only |

### `AstNode` *(Data Shape)* · [eslint.ts:118–122](../../../../packages/vibestack/src/eslint.ts#L118-L122)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **type** | text | required, read-only |
| **loc** | `SourceLoc` | required, read-only |

### `LintContext` *(Data Shape)* · [eslint.ts:124–129](../../../../packages/vibestack/src/eslint.ts#L124-L129)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cwd** | text | required, read-only |
| **filename** | text | required, read-only |
| **sourceCode** | `{ readonly parserServices?: { readonly manifest?: JsonNode } }` | required, read-only |
| **report** | nothing | required |

### `TargetLeaves` *(Data Shape)* · [eslint.ts:469–474](../../../../packages/vibestack/src/eslint.ts#L469-L474)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **valid** | yes/no flag | required, read-only |
| **runtimeTargets** | list of text | required, read-only |
| **typeTargets** | list of text | required, read-only |
| **hasNull** | yes/no flag | required, read-only |

### `VibestackEslintPlugins` *(Data Shape)* · [eslint.ts:1021–1030](../../../../packages/vibestack/src/eslint.ts#L1021-L1030)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **js** | any value | optional |
| **tseslint** | any value | optional |
| **vibelang** | any value | optional |
| **react** | any value | optional |
| **reactHooks** | any value | optional |
| **refresh** | any value | optional |
| **boundaries** | any value | optional |
| **tailwind** | any value | optional |

### `VibestackVersionCheckOptions` *(Data Shape)* · [eslint.ts:1032–1038](../../../../packages/vibestack/src/eslint.ts#L1032-L1038)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **major** | "notice", "warn", or "off" | optional, read-only |
| **zeroVerMajor** | yes/no flag | optional, read-only |
| **allowMajor** | number | optional, read-only |
| **cacheFile** | text | optional, read-only |
| **env** | `Readonly<Record<string, string` or `undefined>>` | optional, read-only |

### `VibestackConfigOptions` *(Data Shape)* · [eslint.ts:1040–1055](../../../../packages/vibestack/src/eslint.ts#L1040-L1055)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required |
| **plugins** | `VibestackEslintPlugins` | required |
| **design** | text | optional |
| **tsx** | list of text | optional |
| **own** | list of text | optional |
| **untyped** | list of text | optional |
| **ignores** | list of text | optional |
| **uiPackage** | text | optional |
| **commented** | map from text to number | optional |
| **scheduled** | map from text to number | optional |
| **allowExports** | map from text to list of text | optional |
| **allowImports** | map from text to list of text | optional |
| **versionCheck** | yes/no flag or `VibestackVersionCheckOptions` | optional |
| **extra** | list of `FlatConfig` | optional |

### `CodeSettings` *(Data Shape)* · [eslint.ts:2227](../../../../packages/vibestack/src/eslint.ts#L2227)

The options vibestackConfig gives code/comments and code/effects, which the rules hold to whatever a later config entry passes them.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **commented** | map from text to number | required |
| **scheduled** | map from text to number | required |
| **uiPackage** | text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`RelPath`** | type | `string & { readonly __brand: "RelPath" }` | [eslint.ts:66](../../../../packages/vibestack/src/eslint.ts#L66) |
| **`PackageName`** | type | `string & { readonly __brand: "PackageName" }` | [eslint.ts:67](../../../../packages/vibestack/src/eslint.ts#L67) |
| **`Subpath`** | type | `string & { readonly __brand: "Subpath" }` | [eslint.ts:68](../../../../packages/vibestack/src/eslint.ts#L68) |
| **`SubpathSpecifier`** | type | `string & { readonly __brand: "SubpathSpecifier" }` | [eslint.ts:69](../../../../packages/vibestack/src/eslint.ts#L69) |
| **`JsonNode`** | type | `{ readonly kind: "object"; readonly properties: readonly JsonProperty[]; readonly loc: … \| { readonly kind: "array"; readonly elements: readonly JsonNode[]; readonly loc: SourceL… \| { readonly kind: "string"; readonly value: string; readonly loc: SourceLoc } \| { readonly kind: "primitive"; readonly value: number \| boolean \| null; readonly loc: So…` | [eslint.ts:71–75](../../../../packages/vibestack/src/eslint.ts#L71-L75) |
| **`ExportsField`** | type | `{ readonly kind: "absent" } \| { readonly kind: "barrel"; readonly loc: SourceLoc } \| { readonly kind: "subpath-map"; readonly loc: SourceLoc; readonly entries: readonly Jso… \| { readonly kind: "invalid"; readonly loc: SourceLoc }` | [eslint.ts:83–87](../../../../packages/vibestack/src/eslint.ts#L83-L87) |
| **`SubpathVerdict`** | type | `{ readonly kind: "barrel" } \| { readonly kind: "blocked" } \| { readonly kind: "asset" } \| { readonly kind: "forbidden"; readonly reason: "wildcard" \| "code-subpath" \| "non-asset…` | [eslint.ts:89–93](../../../../packages/vibestack/src/eslint.ts#L89-L93) |
| **`SqlFile`** | type | What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds. (`{ numeric: (v: any) => boolean; typed: boolean; fixed: (v: any) => boolean; quoted: (v: any) => boolean; resolve: (v: any) => any }`) | [eslint.ts:1121](../../../../packages/vibestack/src/eslint.ts#L1121) |
| **`Visitors`** | type | map from text to function returning nothing | [eslint.ts:1780](../../../../packages/vibestack/src/eslint.ts#L1780) |
| **`GenModule`** | type | What a generated module declares: its secret types, and the fields of each of its interfaces with the type each is written with. (`{ names: Set<string>; fields: Map<string, Map<string, string>> }`) | [eslint.ts:2774](../../../../packages/vibestack/src/eslint.ts#L2774) |
| **`KeyPath`** | type | The path of keys a part of a value is read by: a property's name, an element's index, or `...` for what a rest takes. (`(string \| number)[]`) | [eslint.ts:2818](../../../../packages/vibestack/src/eslint.ts#L2818) |

## Behavior

### `toPosix(filePath)`

*Takes `filePath` (text); returns text.*

Joins `filePath.split(sep)` with "/".

*Source: [eslint.ts:153–155](../../../../packages/vibestack/src/eslint.ts#L153-L155)*

### `canonicalPath(targetPath)`

*Takes `targetPath` (text); returns text.*

```mermaid
flowchart TD
    s1(["canonicalPath"])
    s2["Resolves absolute path from targetPath"]
    s1 --> s2
    s3["canonicalPathCache.get(abs)"]
    s2 --> s3
    s4{"the cached is present?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6{"existsSync(abs)?"}
    s4 --> s6
    s7["realpathSync(abs)"]
    s6 -- "Yes" --> s7
    s8["dirname(abs)"]
    s6 --> s8
    s9["Set tail"]
    s8 --> s9
    s10["For !existsSync(current)"]
    s9 --> s10
    s11["canonicalDirCache.get(current)"]
    s10 --> s11
    s12{"the resolved is missing?"}
    s11 --> s12
    s13["resolved = realpathSync(current)"]
    s12 -- "Yes" --> s13
    s14["Builds path from resolved / ...tail"]
    s12 --> s14
```

- Resolves the absolute path from the target path.
- Looks up the abs in the canonical path cache.
- Returns the cached if the cached is present.
- When `existsSync(abs)`:
  - Calls `realpathSync(abs)`.
  - If the canonical path cache's size exceeds `10_000`, calls `canonicalPathCache.clear()`.
  - Saves the abs in the canonical path cache.
  - Returns the real.
- Calls `dirname(abs)`.
- Sets the tail to `[basename(abs)]`.
- While `!existsSync(current)`:
  - Calls `dirname(current)`.
  - Returns the abs if the parent is the current.
  - Calls `tail.unshift(basename(current))`.
  - Updates the current to the parent.
- Looks up the current in the canonical directory cache.
- When the resolved is missing:
  - Updates the resolved to `realpathSync(current)`.
  - If the canonical directory cache's size exceeds `10_000`, calls `canonicalDirCache.clear()`.
  - Saves the current in the canonical directory cache.
- Builds a temporary path alongside the destination.

*Source: [eslint.ts:159–184](../../../../packages/vibestack/src/eslint.ts#L159-L184)*

### `relativePosixPath(canonicalRoot, cwd, filename)`

*Takes `canonicalRoot` (text), `cwd` (text), and `filename` (text); returns optional `RelPath`.*

Returns nothing (`undefined`) if the filename is missing or `filename === "<input>"` or `filename === "<text>"`, calls `canonicalPath(resolve(cwd, filename))`, calls `toPosix(posix.relative(toPosix(canonicalRoot), toPosix(fileAbs)))`, and returns nothing (`undefined`) when the direction is missing or the direction starts with "../" or the direction is ".." or the direction is absolute, otherwise returns the direction.

*Source: [eslint.ts:186–192](../../../../packages/vibestack/src/eslint.ts#L186-L192)*

### `hasExtension(target, extensions)`

*Takes `target` (text) and `extensions` (list of text); returns yes/no flag.*

Calls `target.toLowerCase()`, calls `lower.lastIndexOf("/")`, sets the base to `lower.slice(slash + 1)` when the slash is at least 0, otherwise the lower, and checks whether any item in the extensions satisfies the base's length exceeds its length and the base ends with ext.

*Source: [eslint.ts:194–199](../../../../packages/vibestack/src/eslint.ts#L194-L199)*

### `parseJsonDocument(text)`

*Takes `text` (text); returns `{ readonly root: JsonNode; readonly end: SourcePos; }`.*

- Sets the length to the text's length.
- Sets `i` to 1 when the length exceeds 0 and `text.charCodeAt(0)` is `0xfeff`, otherwise 0.
- Sets the line to 1.
- Sets the line start to 0.
- Helper **`pos()`** — Returns `{ line, column: i - lineStart }`.
- Helper **`fail(message, at)`** — Throws `Object.assign(new SyntaxError(message), { lineNumber: at.line, column: at.colum…`.
- Helper **`skipWs()`:**
  - While `i` is below the length:
    - Calls `text.charCodeAt(i)`.
    - When the code is `0x20` or the code is `0x09`:
      - Increments `i`.
    - Otherwise:
      - When the code is `0x0a`:
        - Increments `i`.
        - Increments the line.
        - Updates the line start to `i`.
      - Otherwise:
        - When the code is `0x0d`:
          - Increments `i`.
          - If `text.charCodeAt(i)` is `0x0a`, increments `i`.
          - Increments the line.
          - Updates the line start to `i`.
        - Otherwise:
          - Exits the loop.
- Helper **`parseString()`:**
  - Calls `pos()`.
  - Increments `i`.
  - Sets the value to "".
  - Sets the chunk start to `i`.
  - While `i` is below the length:
    - Calls `text.charCodeAt(i)`.
    - When the code is `0x22`:
      - Updates `value += text.slice(chunkStart, i)`.
      - Increments `i`.
      - Returns a `"string"` record with `value` and `start`.
    - If the code is below `0x20`, calls `fail("Unescaped control character in JSON string")`.
    - When the code is `0x5c`:
      - Updates `value += text.slice(chunkStart, i)`.
      - Calls `pos()`.
      - Increments `i`.
      - If `i` is at least the length, calls `fail("Unterminated escape sequence in JSON string", escAt)`.
      - Sets the esc to `text[i++]`.
      - When the esc is '"' or the esc is "\\" or the esc is "/":
        - Updates `value += esc`.
      - Otherwise:
        - When the esc is "b":
          - Updates `value += "\b"`.
        - Otherwise:
          - When the esc is "f":
            - Updates `value += "\f"`.
          - Otherwise:
            - When the esc is "n":
              - Updates `value += "\n"`.
            - Otherwise:
              - When the esc is "r":
                - Updates `value += "\r"`.
              - Otherwise:
                - When the esc is "t":
                  - Updates `value += "\t"`.
                - Otherwise:
                  - When the esc is "u":
                    - Calls `text.slice(i, i + 4)`.
                    - If `!/^[0-9a-fA-F]{4}$/.test(hex)`, calls `fail("Invalid Unicode escape in JSON string", escAt)`.
                    - Updates `value += String.fromCharCode(Number.parseInt(hex, 16))`.
                    - Updates `i += 4`.
                  - Otherwise:
                    - Calls `fail(`Invalid escape sequence \\${esc} in JSON string`, escAt)`.
      - Updates the chunk start to `i`.
    - Otherwise:
      - Increments `i`.
  - Delegates to `fail("Unterminated JSON string", start)`.
- Helper **`parseNumber()`:**
  - Calls `pos()`.
  - Sets the number start to `i`.
  - If the entry for `i` in text is "-", increments `i`.
  - When the entry for `i` in text is "0":
    - Increments `i`.
    - If `i` is below the length and `text.charCodeAt(i)` is at least `0x30` and `text.charCodeAt(i)` is at most `0x39`, calls `fail("Leading zero in JSON number", start)`.
  - Otherwise:
    - When `i` is below the length and `text.charCodeAt(i)` is at least `0x31` and `text.charCodeAt(i)` is at most `0x39`:
      - While `i` is below the length and `text.charCodeAt(i)` is at least `0x30` and `text.charCodeAt(i)…`:
        - Increments `i`.
    - Otherwise:
      - Calls `fail("Invalid JSON number", start)`.
  - When the entry for `i` in text is ".":
    - Increments `i`.
    - Sets the frac start to `i`.
    - While `i` is below the length and `text.charCodeAt(i)` is at least `0x30` and `text.charCodeAt(i)…`:
      - Increments `i`.
    - If `i` is the frac start, calls `fail("Expected digit after decimal point in JSON number", start)`.
  - When the entry for `i` in text is "e" or the entry for `i` in text is "E":
    - Increments `i`.
    - If the entry for `i` in text is "+" or the entry for `i` in text is "-", increments `i`.
    - Sets the exp start to `i`.
    - While `i` is below the length and `text.charCodeAt(i)` is at least `0x30` and `text.charCodeAt(i)…`:
      - Increments `i`.
    - If `i` is the exp start, calls `fail("Expected exponent digit in JSON number", start)`.
  - Returns a `"primitive"` record with `value`, `loc` and `start`.
- Helper **`parseLiteral(word, literalValue)`:**
  - Calls `pos()`.
  - If the text does not start with word, i, calls `fail(`Unexpected token in JSON`, start)`.
  - Updates `i += word.length`.
  - Returns a `"primitive"` record with `value`, `loc` and `start`.
- Helper **`parseArray()`:**
  - Calls `pos()`.
  - Increments `i`.
  - Calls `skipWs()`.
  - Sets the elements to an empty list.
  - When the entry for `i` in text is "]":
    - Increments `i`.
    - Returns a `"array"` record with `elements` and `start`.
  - While true exists:
    - Appends `parseValue()` to the elements.
    - Calls `skipWs()`.
    - When the entry for `i` in text is ",":
      - Increments `i`.
      - Calls `skipWs()`.
      - If the entry for `i` in text is "]", calls `fail("Trailing comma in JSON array")`.
    - Otherwise:
      - When the entry for `i` in text is "]":
        - Increments `i`.
        - Returns a `"array"` record with `elements` and `start`.
      - Otherwise:
        - Calls `fail("Expected ',' or ']' in JSON array")`.
- Helper **`parseObject()`:**
  - Calls `pos()`.
  - Increments `i`.
  - Calls `skipWs()`.
  - Sets the properties to an empty list.
  - When the entry for `i` in text is "}":
    - Increments `i`.
    - Returns a `"object"` record with `properties` and `start`.
  - While true exists:
    - If the entry for `i` in text is not '"', calls `fail("Expected double-quoted property name in JSON object")`.
    - Calls `parseString()`.
    - Calls `skipWs()`.
    - If the entry for `i` in text is not ":", calls `fail("Expected ':' after JSON property name")`.
    - Increments `i`.
    - Calls `skipWs()`.
    - Calls `parseValue()`.
    - Appends an object containing `key`, `keyLoc`, and `value` to the properties.
    - Calls `skipWs()`.
    - When the entry for `i` in text is ",":
      - Increments `i`.
      - Calls `skipWs()`.
      - If the entry for `i` in text is "}", calls `fail("Trailing comma in JSON object")`.
    - Otherwise:
      - When the entry for `i` in text is "}":
        - Increments `i`.
        - Returns a `"object"` record with `properties` and `start`.
      - Otherwise:
        - Calls `fail("Expected ',' or '}' in JSON object")`.
- Helper **`parseValue()`:**
  - If `i` is at least the length, calls `fail("Unexpected end of JSON input")`.
  - Sets the ch to the entry for `i` in text.
  - If the ch is "{", delegates to `parseObject()`.
  - If the ch is "[", delegates to `parseArray()`.
  - If the ch is '"', delegates to `parseString()`.
  - If the ch is "t", delegates to `parseLiteral("true", true)`.
  - If the ch is "f", delegates to `parseLiteral("false", false)`.
  - If the ch is "n", delegates to `parseLiteral("null", null)`.
  - If the ch is "-" or the ch is at least "0" and the ch is at most "9", delegates to `parseNumber()`.
  - Delegates to `fail(`Unexpected token ${JSON.stringify(ch)} in JSON`)`.
- Calls `skipWs()`.
- Calls `parseValue()`.
- Calls `skipWs()`.
- If `i` is below the length, calls `fail("Unexpected trailing token in JSON")`.
- Returns `{ root, end: pos() }`.

*Source: [eslint.ts:201–383](../../../../packages/vibestack/src/eslint.ts#L201-L383)*

### `parsePackageSpecifier(raw)`

*Takes `raw` (text); returns `{ readonly pkg: PackageName; readonly subpath: Subpath | null; }` or none.*

```mermaid
flowchart TD
    s1(["parsePackageSpecifier"])
    s2["raw.replace(/[?#].*$/, )"]
    s1 --> s2
    s3{"the clean is missing or the clean starts wi…?"}
    s2 --> s3
    s4["Return null"]
    s3 -- "Yes" --> s4
    s5["Splits clean on /"]
    s3 --> s5
    s6{"the clean starts with @?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set package"]
    s6 --> s8
    s9{"the parts' length is 1?"}
    s8 --> s9
    s10["Return { pkg, subpath: null }"]
    s9 -- "Yes" --> s10
    s11(["Return { pkg, subpath: ./${parts.slice(1).…"])
    s9 --> s11
```

- Calls `raw.replace(/[?#].*$/, "")`.
- Returns nothing (`null`) if the clean is missing or the clean starts with "." or the clean starts with "/" or the clean starts with "#" or `/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(clean)`.
- Splits `clean` on "/".
- When the clean starts with "@":
  - Returns nothing (`null`) if the parts' length is below 2 or `!parts[0]` or `!parts[1]`.
  - Sets the package to ``${parts[0]}/${parts[1]}``.
  - Returns `{ pkg, subpath: null }` when the parts' length is 2, otherwise returns `{ pkg, subpath: `./${parts.slice(2).join("/")}` as Subpath }`.
- Sets the package to the first item in the parts.
- Returns `{ pkg, subpath: null }` when the parts' length is 1, otherwise returns `{ pkg, subpath: `./${parts.slice(1).join("/")}` as Subpath }`.

*Source: [eslint.ts:385–400](../../../../packages/vibestack/src/eslint.ts#L385-L400)*

### `normalizeRelPath(raw, label)`

*Takes `raw` (text) and `label` (text); returns `RelPath`.*

Throws an error if the raw is missing or `raw.includes("\\")` or the raw starts with "./" or the raw starts with "/" or the raw is "." or `raw.split("/").includes("..")`, then returns the raw.

*Source: [eslint.ts:402–407](../../../../packages/vibestack/src/eslint.ts#L402-L407)*

### `parseOptions(options)`

*Takes `options` (`WorkspaceBarrelsOptions`); returns `{ readonly root: string; readonly ratchet: NormalizedRatchet; }`.*

```mermaid
flowchart TD
    s1(["parseOptions"])
    s2{"the options is missing or the options' root…?"}
    s1 --> s2
    s3["Fail: an error"]
    s2 -- "Yes" --> s3
    s4["canonicalPath(options.root)"]
    s2 --> s4
    s5["Set exports map"]
    s4 --> s5
    s6["For each [rawKey, rawList] in Object.entries(…"]
    s5 --> s6
    s7["Set imports map"]
    s6 --> s7
    s8["For each [rawKey, rawList] in Object.entries(…"]
    s7 --> s8
    s9(["Return { root, ratchet: { exports: exports…"])
    s8 --> s9
```

- Throws an error if the options is missing or the options' root is not a string or `!options.root.trim()`.
- Calls `canonicalPath(options.root)`.
- Sets the exports map to `new Map<RelPath, ReadonlySet<Subpath>>()`.
- Walks through each entry (`rawKey` and `rawList`) in `Object.entries(options.allowExports ?? {})`:
  - Calls `normalizeRelPath(rawKey, "allowExports")`.
  - Throws an error if the key does not end with "/package.json".
  - Throws an error if the raw list is not an array or the raw list is empty.
  - Sets the entries to `new Set<Subpath>()`.
  - Walks through each item in the raw list:
    - Throws an error if the item is not a string or the item is "." or the item does not start with "./".
    - Adds `item as Subpath` to the entries.
  - Saves the key in the exports map.
- Sets the imports map to `new Map<RelPath, ReadonlySet<SubpathSpecifier>>()`.
- Walks through each entry (`rawKey` and `rawList`) in `Object.entries(options.allowImports ?? {})`:
  - Calls `normalizeRelPath(rawKey, "allowImports")`.
  - Throws an error if the raw list is not an array or the raw list is empty.
  - Sets the entries to `new Set<SubpathSpecifier>()`.
  - Walks through each item in the raw list:
    - Sets the parsed to `parsePackageSpecifier(item)` when the item is a string, otherwise nothing (`null`).
    - Throws an error if the parsed is missing or the parsed's subpath is not set.
    - Calls `entries.add(item.replace(/[?#].*$/, "") as SubpathSpecifier)`.
  - Saves the key in the imports map.
- Returns an object containing `root`, `exports`, and `imports`.

*Source: [eslint.ts:409–452](../../../../packages/vibestack/src/eslint.ts#L409-L452)*

### `parseWorkspaceGlobs(root)`

*Takes `root` (text); returns `WorkspaceGlobs`.*

Delegates to `workspaceGlobs(root)`.

*Source: [eslint.ts:454–456](../../../../packages/vibestack/src/eslint.ts#L454-L456)*

### `classifyExportsField(node)`

*Takes `node` (optional `JsonNode`); returns `ExportsField`.*

```mermaid
flowchart TD
    s1(["classifyExportsField"])
    s2{"the node is missing?"}
    s1 --> s2
    s3["Return { kind: absent }"]
    s2 -- "Yes" --> s3
    s4{"the node is a string or the node is an array?"}
    s2 --> s4
    s5["Return { kind: barrel, loc: node.loc }"]
    s4 -- "Yes" --> s5
    s6{"the node is not an object?"}
    s4 --> s6
    s7["Return { kind: invalid, loc: node.loc }"]
    s6 -- "Yes" --> s7
    s8{"the node's properties is empty?"}
    s6 --> s8
    s9["Return { kind: subpath-map, loc: node.loc, …"]
    s8 -- "Yes" --> s9
    s10["Set dot count"]
    s8 --> s10
    s11{"the dot count is 0?"}
    s10 --> s11
    s12["Return { kind: barrel, loc: node.loc }"]
    s11 -- "Yes" --> s12
    s13{"the dot count is not the node's properties …?"}
    s11 --> s13
    s14["Return { kind: invalid, loc: node.loc }"]
    s13 -- "Yes" --> s14
    s15(["Return { kind: subpath-map, loc: node.loc,…"])
    s13 --> s15
```

- Returns a `"absent"` record if the node is missing.
- Returns a `"barrel"` record with `loc` if the node is a string or the node is an array.
- Returns a `"invalid"` record with `loc` if the node is not an object.
- Returns a `"subpath-map"` record with `loc` and `entries` if the node's properties is empty.
- Sets the dot count to `node.properties.filter((p) => p.key.startsWith(".")).length`.
- Returns a `"barrel"` record with `loc` if the dot count is 0.
- Returns a `"invalid"` record with `loc` when the dot count is not the node's properties length, otherwise returns a `"subpath-map"` record with `loc` and `entries`.

*Source: [eslint.ts:458–467](../../../../packages/vibestack/src/eslint.ts#L458-L467)*

### `collectCompositeLeaves(items)`

*Takes `items` (`{ readonly value: JsonNode; readonly types: boolea…`); returns `TargetLeaves`.*

```mermaid
flowchart TD
    s1(["collectCompositeLeaves"])
    s2{"the items is empty?"}
    s1 --> s2
    s3["Return { valid: false, runtimeTargets: [], …"]
    s2 -- "Yes" --> s3
    s4["Set runtime targets"]
    s2 --> s4
    s5["Set type targets"]
    s4 --> s5
    s6["Set valid"]
    s5 --> s6
    s7["Set has null"]
    s6 --> s7
    s8["For each item in items"]
    s7 --> s8
    s9(["Return { valid, runtimeTargets, typeTarget…"])
    s8 --> s9
```

- Returns an object containing `valid`, `runtimeTargets`, `typeTargets`, and `hasNull` if the items is empty.
- Sets the runtime targets to an empty list.
- Sets the type targets to an empty list.
- Sets the valid to true.
- Sets the has null to false.
- Walks through each item in the items:
  - Calls `collectTargetLeaves(item.value, item.types)`.
  - If the sub's valid is missing, updates the valid to false.
  - Appends `...sub.runtimeTargets` to the runtime targets.
  - Appends `...sub.typeTargets` to the type targets.
  - If `sub.hasNull`, updates the has null to true.
- Returns `valid`, `runtimeTargets`, `typeTargets`, and `hasNull`.

*Source: [eslint.ts:476–490](../../../../packages/vibestack/src/eslint.ts#L476-L490)*

### `collectTargetLeaves(node, underTypes)`

*Takes `node` (`JsonNode`) and `underTypes` (yes/no flag); returns `TargetLeaves`.*

```mermaid
flowchart TD
    s1(["collectTargetLeaves"])
    s2{"the node is a string?"}
    s1 --> s2
    s3["Return underTypes ? { valid: true, runtimeT…"]
    s2 -- "Yes" --> s3
    s4{"the node is a primitive and the node's valu…?"}
    s2 --> s4
    s5["Return { valid: true, runtimeTargets: [], t…"]
    s4 -- "Yes" --> s5
    s6{"the node is an array?"}
    s4 --> s6
    s7["collectCompositeLeaves(node.elements.map((v…"]
    s6 -- "Yes" --> s7
    s8{"the node is an object?"}
    s6 --> s8
    s9["collectCompositeLeaves(node.properties.map(…"]
    s8 -- "Yes" --> s9
    s10(["Return { valid: false, runtimeTargets: [],…"])
    s8 --> s10
```

- Returns `underTypes ? { valid: true, runtimeTargets: [], typeTargets: [node.value], hasNull: false…` if the node is a string.
- Returns an object containing `valid`, `runtimeTargets`, `typeTargets`, and `hasNull` if the node is a primitive and the node's value is not set.
- If the node is an array, delegates to `collectCompositeLeaves(node.elements.map((value) => ({ value, types: underTypes })))`.
- If the node is an object, delegates to `collectCompositeLeaves(node.properties.map((prop) => ({ value: prop.value, types: under…`.
- Returns an object containing `valid`, `runtimeTargets`, `typeTargets`, and `hasNull`.

*Source: [eslint.ts:492–508](../../../../packages/vibestack/src/eslint.ts#L492-L508)*

### `classifySubpathEntry(prop)`

*Takes `prop` (`JsonProperty`); returns `SubpathVerdict`.*

```mermaid
flowchart TD
    s1(["classifySubpathEntry"])
    s2{"the property's key is .?"}
    s1 --> s2
    s3["Return { kind: barrel }"]
    s2 -- "Yes" --> s3
    s4["collectTargetLeaves(prop.value, false)"]
    s2 --> s4
    s5{"leaves.valid and leaves.hasNull and the lea…?"}
    s4 --> s5
    s6["Return { kind: blocked }"]
    s5 -- "Yes" --> s6
    s7{"prop.key.includes(*)?"}
    s5 --> s7
    s8["Return { kind: forbidden, reason: wildcard,…"]
    s7 -- "Yes" --> s8
    s9{"!hasExtension(prop.key, ASSET_EXTENSIONS)?"}
    s7 --> s9
    s10["Return { kind: forbidden, reason: code-subp…"]
    s9 -- "Yes" --> s10
    s11{"the leaves' valid is missing or the leaves'…?"}
    s9 --> s11
    s12["Return { kind: forbidden, reason: non-asset…"]
    s11 -- "Yes" --> s12
    s13["Checks whether every item in leaves.runtimeTa…"]
    s11 --> s13
    s14["Checks whether every item in leaves.typeTarge…"]
    s13 --> s14
    s15{"the runtime ok is missing or the types ok i…?"}
    s14 --> s15
    s16["Return { kind: forbidden, reason: non-asset…"]
    s15 -- "Yes" --> s16
    s17(["Return { kind: asset }"])
    s15 --> s17
```

- Returns a `"barrel"` record if the property's key is ".".
- Calls `collectTargetLeaves(prop.value, false)`.
- Returns a `"blocked"` record if `leaves.valid` and `leaves.hasNull` and the leaves' runtime targets is empty and the leaves' type targets is empty.
- Returns a `"forbidden"` record with `reason` and `loc` if `prop.key.includes("*")`.
- Returns a `"forbidden"` record with `reason` and `loc` if `!hasExtension(prop.key, ASSET_EXTENSIONS)`.
- Returns a `"forbidden"` record with `reason` and `loc` if the leaves' valid is missing or the leaves' runtime targets is empty.
- Checks whether every item in the leaves' runtime targets satisfies `hasExtension(target, ASSET_EXTENSIONS)`.
- Checks whether every item in the leaves' type targets satisfies `hasExtension(target, ASSET_EXTENSIONS)` or `hasEx…`.
- Returns a `"forbidden"` record with `reason` and `loc` when the runtime ok is missing or the types ok is missing, otherwise returns a `"asset"` record.

*Source: [eslint.ts:510–531](../../../../packages/vibestack/src/eslint.ts#L510-L531)*

### `isVendoredToolchain(rootNode)`

*Takes `rootNode` (`JsonNode`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isVendoredToolchain"])
    s2{"the root node is not an object?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set name"]
    s2 --> s4
    s5["Set has spec bin"]
    s4 --> s5
    s6["For each prop in rootNode.properties"]
    s5 --> s6
    s7(["Return name === vibestack && hasSpecBin"])
    s6 --> s7
```

- Returns false if the root node is not an object.
- Sets the name to nothing (`undefined`).
- Sets the has spec bin to false.
- Walks through each property in the root node's properties:
  - If its key is "name" and its value kind is "string", updates the name to its value value.
  - If its key is "bin" and its value kind is "object", updates the has spec bin to `prop.value.properties.some((b) => b.key === "spec")`.
- Returns whether the name is "vibestack" and the has spec bin exists.

*Source: [eslint.ts:533–544](../../../../packages/vibestack/src/eslint.ts#L533-L544)*

### `discoverWorkspace(root)`

*Takes `root` (text); returns `WorkspaceIndex`.*

```mermaid
flowchart TD
    s1(["discoverWorkspace"])
    s2["parseWorkspaceGlobs(root)"]
    s1 --> s2
    s3["Maps each item of globs.include ((pat) = ${pa…"]
    s2 --> s3
    s4["Set manifest ignores"]
    s3 --> s4
    s5["Set packages"]
    s4 --> s5
    s6{"the manifest files is empty?"}
    s5 --> s6
    s7["Return { root, manifestFiles, manifestIgnor…"]
    s6 -- "Yes" --> s7
    s8["Sorts globSync(manifestFiles, { cwd: root, ex…"]
    s6 --> s8
    s9["For each rel in found"]
    s8 --> s9
    s10(["Return { root, manifestFiles, manifestIgno…"])
    s9 --> s10
```

- Calls `parseWorkspaceGlobs(root)`.
- Transforms each item of the globs' include.
- Sets the manifest ignores to `["package.json", ...globs.exclude.flatMap((pat) => [`${pat}/package.json`, `${pat}/…`.
- Sets the packages to `new Map<PackageName, WorkspacePackage>()`.
- Returns `root`, `manifestFiles`, `manifestIgnores`, and `packages` if the manifest files is empty.
- Sorts `globSync(manifestFiles, {
    cwd: root,
    exclude: [...DEFAULT_SCAN_EXCLUDES, ...manifestIgnores],
  }).map(toPosix)`.
- Walks through each direction in the found:
  - When the direction is not "package.json":
    - Calls `rel.slice(0, -"/package.json".length)`.
    - When `!(globs.exclude.some((pat) => matchesGlob(dirRel, pat)))`:
      - Sets the doc to nothing (`undefined`).
      - Tries to updates the doc to `parseJsonDocument(readFileSync(join(root, rel), "utf8"))`; if that fails, skips to the next iteration.
      - When the doc's root kind is "object":
        - When the doc's root is vendored toolchain:
          - Appends the direction to the manifest ignores.
          - Skips to the next iteration.
        - Sets the package name to nothing (`undefined`).
        - Sets the exports node to nothing (`undefined`).
        - Walks through each property in the doc's root properties:
          - When its key is "name" and its value kind is "string" and `prop.value.value`:
            - Updates the package name to `prop.value.value as PackageName`.
          - Otherwise:
            - If its key is "exports", updates the exports node to its value.
        - When the package name exists:
          - Sets the allowed assets to `new Set<Subpath>()`.
          - Calls `classifyExportsField(exportsNode)`.
          - When the classified is a subpath-map:
            - Walks through each entry in the classified's entries:
              - If `classifySubpathEntry(entry).kind` is "asset", adds `entry.key as Subpath` to the allowed assets.
          - Saves the package name in the packages.
- Returns `root`, `manifestFiles`, `manifestIgnores`, and `packages`.

*Source: [eslint.ts:546–606](../../../../packages/vibestack/src/eslint.ts#L546-L606)*

### `extractStaticString(node)`

*Takes `node`; returns optional text.*

```mermaid
flowchart TD
    s1(["extractStaticString"])
    s2{"the node is missing or the node is not an o…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set ast"]
    s2 --> s4
    s5{"the ast is a Literal and the ast's value is…?"}
    s4 --> s5
    s6["Return ast.value"]
    s5 -- "Yes" --> s6
    s7{"the ast is a TemplateLiteral?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

- Returns nothing (`undefined`) if the node is missing or the node is not an object.
- Sets the ast to the node.
- Returns the ast's value if the ast is a Literal and the ast's value is a string.
- When the ast is a TemplateLiteral:
  - Sets the expressions to the ast's expressions.
  - Sets the quasis to the ast's quasis.
  - Returns `quasis[0].value?.cooked` (falling back to `quasis[0].value?.raw`) if the expressions' length is 0 and the quasis' length is 1.
- Returns nothing (`undefined`).

*Source: [eslint.ts:608–620](../../../../packages/vibestack/src/eslint.ts#L608-L620)*

### `extractDynamicPrefix(node)`

*Takes `node`; returns optional text.*

```mermaid
flowchart TD
    s1(["extractDynamicPrefix"])
    s2{"the node is missing or the node is not an o…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set ast"]
    s2 --> s4
    s5{"the ast is a TemplateLiteral?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"the ast is a BinaryExpression and the ast's…?"}
    s5 --> s7
    s8["Return extractStaticString(ast.left) ?? ext…"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

- Returns nothing (`undefined`) if the node is missing or the node is not an object.
- Sets the ast to the node.
- When the ast is a TemplateLiteral:
  - Sets the quasis to the ast's quasis.
  - Returns `quasis[0].value?.cooked` (falling back to `quasis[0].value?.raw`) if the quasis exists and the quasis is non-empty.
- Returns `extractStaticString(ast.left)` (falling back to `extractDynamicPrefix(ast.left)`) when the ast is a BinaryExpression and the ast's operator is "+", otherwise returns nothing (`undefined`).

*Source: [eslint.ts:622–633](../../../../packages/vibestack/src/eslint.ts#L622-L633)*

### `memberPropName(node)`

*Takes `node` (`AstNode`); returns optional text.*

- When the node's computed is missing:
  - Sets the property to the node's property.
  - Returns whether the property's type is `"Identifier" ? (prop.name as string) : undefined`.
- Delegates to `extractStaticString(node.property)`.

*Source: [eslint.ts:635–641](../../../../packages/vibestack/src/eslint.ts#L635-L641)*

### `isModuleCall(node)`

*Takes `node` (`AstNode`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isModuleCall"])
    s2{"node.optional?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set callee"]
    s2 --> s4
    s5{"the callee is missing?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7{"the callee is an Identifier and the callee'…?"}
    s5 --> s7
    s8["Return true"]
    s7 -- "Yes" --> s8
    s9{"the callee is not a MemberExpression or cal…?"}
    s7 --> s9
    s10["Return false"]
    s9 -- "Yes" --> s10
    s11{"memberPropName(callee) is not resolve?"}
    s9 --> s11
    s12["Return false"]
    s11 -- "Yes" --> s12
    s13["Set object"]
    s11 --> s13
    s14{"the object is missing?"}
    s13 --> s14
    s15["Return false"]
    s14 -- "Yes" --> s15
    s16{"the object is an Identifier and the object'…?"}
    s14 --> s16
    s17["Return true"]
    s16 -- "Yes" --> s17
    s18{"the object is a MetaProperty?"}
    s16 --> s18
    s19["Handle branch"]
    s18 -- "Yes" --> s19
    s20(["Return false"])
    s18 --> s20
```

- Returns false if `node.optional`.
- Sets the callee to the node's callee.
- Returns false if the callee is missing.
- Returns true if the callee is an Identifier and the callee's name is "require".
- Returns false if the callee is not a MemberExpression or `callee.optional`.
- Returns false if `memberPropName(callee)` is not "resolve".
- Sets the object to the callee's object.
- Returns false if the object is missing.
- Returns true if the object is an Identifier and the object's name is "require".
- When the object is a MetaProperty:
  - Sets the metadata to the object's metadata.
  - Sets the property to the object's property.
  - Returns meta?.name === "import" && prop?.name === "meta.
- Returns false.

*Source: [eslint.ts:643–659](../../../../packages/vibestack/src/eslint.ts#L643-L659)*

### `checkManifestExports(rootNode, allowed)`

*Takes `rootNode` (`JsonNode`) and `allowed` (optional set of `Subpath`); returns list of `{ readonly loc: SourceLoc; readonly message: string; }`.*

- Sets the issues to an empty list.
- Returns the issues if the root node is not an object.
- Sets the export nodes to an empty list.
- Sets the has main or module to false.
- Walks through each property in the root node's properties:
  - When its key is "exports":
    - Appends its value to the export nodes.
  - Otherwise:
    - When its key is "publishConfig" and its value kind is "object":
      - Walks through each pub property in its value properties:
        - If its key is "exports", appends its value to the export nodes.
    - Otherwise:
      - If its key is "main" or its key is "module" and its value kind is "string" and `prop.value.value.trim().length` exceeds 0, updates the has main or module to true.
- Sets the used allowed to `new Set<Subpath>()`.
- Walks through each export node in the export nodes:
  - Calls `classifyExportsField(exportNode)`.
  - When the classified is an invalid:
    - Appends an object containing `loc` and `message` to the issues.
    - Skips to the next iteration.
  - When the classified is a subpath-map:
    - When the classified's entries is empty:
      - Appends an object containing `loc` and `message` to the issues.
      - Skips to the next iteration.
    - Sets the has root barrel to false.
    - Sets the has any code subpath to false.
    - Walks through each entry in the classified's entries:
      - Calls `classifySubpathEntry(entry)`.
      - When the verdict is a barrel:
        - Updates the has root barrel to true.
      - Otherwise:
        - When the verdict is a forbidden:
          - Updates the has any code subpath to true.
          - When `allowed?.has(entry.key as Subpath)`:
            - Adds `entry.key as Subpath` to the used allowed.
          - Otherwise:
            - Sets the hint to whether the verdict's reason is `"non-asset-target" ? `Non-barrel export "${entry.key}" points to…`.
            - Appends `{ loc: verdict.loc, message: hint }` to the issues.
    - If the has root barrel is missing and the has any code subpath is missing and the has main or module exists, appends an object containing `loc` and `message` to the issues.
- Walks through each entry in `allowed ?? []`:
  - If the used allowed does not contain the entry, appends an object containing `loc` and `message` to the issues.
- Returns the issues.

*Source: [eslint.ts:661–725](../../../../packages/vibestack/src/eslint.ts#L661-L725)*

### `createExportsRule(canonicalRoot, ratchet)`

*Takes `canonicalRoot` (text) and `ratchet` (`ReadonlyMap<RelPath, ReadonlySet<Subpath>>`); returns `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { Program(): void; }; }`.*

- **`create(context)`:**
  - **`Program()`:**
    - Sets the manifest to `context.sourceCode.parserServices?.manifest`.
    - Returns if the manifest is missing.
    - Sets the direction to whether the ratchet's size exceeds `0 ? relativePosixPath(canonicalRoot, context.cwd, context.filename) …`.
    - Sets the allowed to `ratchet.get(rel)` when the direction exists, otherwise nothing (`undefined`).
    - Walks through each problem in `checkManifestExports(manifest, allowed)`:
      - Calls `context.report({ loc: problem.loc, message: problem.message })`.

*Source: [eslint.ts:727–744](../../../../packages/vibestack/src/eslint.ts#L727-L744)*

### `createNoSubpathImportsRule(index, ratchet)`

*Takes `index` (`WorkspaceIndex`) and `ratchet` (`ReadonlyMap<RelPath, ReadonlySet<SubpathSpecifier>>`); returns `{ meta: { type: "problem"; schema: never[]; }; create(context: LintContext): { ImportDeclaration: (node: AstNode) => void; ExportNamedDeclaration: (node: AstNode) => void; ExportA…`.*

- **`create(context)`:**
  - Sets the direction to `relativePosixPath(index.root, context.cwd, context.filename)` when the ratchet's size exceeds 0, otherwise `u…`.
  - Sets the allowed to `ratchet.get(rel)` when the direction exists, otherwise nothing (`undefined`).
  - Sets the used allowed to `new Set<SubpathSpecifier>()`.
  - Helper **`checkStatic(node, rawSpecifier)`:**
    - Calls `parsePackageSpecifier(rawSpecifier)`.
    - Returns if the parsed is missing or the parsed's subpath is not set.
    - Calls `index.packages.get(parsed.pkg)`.
    - Returns if the package is missing.
    - Returns if the package's allowed asset subpaths already contains the parsed's subpath.
    - Calls `rawSpecifier.replace(/[?#].*$/, "")`.
    - When `allowed?.has(canonical)`:
      - Adds the canonical to the used allowed.
      - Returns.
    - When `hasExtension(parsed.subpath, ASSET_EXTENSIONS)`:
      - Calls `context.report({ node, message: `Import "${rawSpecifier}" is not a declared static asse…`.
      - Returns.
    - Calls `context.report({ node, message: `Import "${parsed.pkg}" from its root barrel instead of…`.
  - Helper **`checkArgument(argNode)`:**
    - Calls `extractStaticString(argNode)`.
    - When the static spec is present:
      - Calls `checkStatic(argNode as AstNode, staticSpec)`.
      - Returns.
    - Calls `extractDynamicPrefix(argNode)`.
    - Returns if the prefix is missing.
    - Calls `parsePackageSpecifier(`${prefix}x`)`.
    - Returns if the parsed is missing or the parsed's subpath is not set.
    - Returns if the prefix does not start with `${parsed.pkg}/`.
    - If the index's packages already contains the parsed's package, calls `context.report({ node: argNode as AstNode, message: `Import "${parsed.pkg}" from its ro…`.
  - Helper **`checkSource(source)`** — Calls `extractStaticString(source)`, then if the spec is present, calls `checkStatic(source as AstNode, spec)`.
  - **`ImportDeclaration(node)`** — Delegates to `checkSource(node.source)`.
  - **`ExportNamedDeclaration(node)`** — If `node.source`, calls `checkSource(node.source)`.
  - **`ExportAllDeclaration(node)`** — Delegates to `checkSource(node.source)`.
  - **`ImportExpression(node)`** — Delegates to `checkArgument(node.source)`.
  - **`CallExpression(node)`** — Sets the arguments to the node's arguments, then if the arguments exists and the arguments is non-empty and the node is a module call, calls `checkArgument(args[0])`.
  - **`TSExternalModuleReference(node)`** — Delegates to `checkSource(node.expression)`.
  - **`TSImportType(node)`** — Sets the argument to the node's argument, then calls `checkSource(node.source ?? arg?.literal ?? node.argument)`.
  - **`"Program:exit"(node)`:**
    - Walks through each entry in `allowed ?? []`:
      - If the used allowed does not contain the entry, calls `context.report({ node, message: `Stale allowImports entry "${entry}" is no longer impor…`.

*Source: [eslint.ts:746–818](../../../../packages/vibestack/src/eslint.ts#L746-L818)*

### `createManifestParser()`

*Returns `EslintParser`.*

Sets the parser to an object containing `meta`, `name`, and `version`, adds the parser to the protected parsers, and returns the parser.

*Source: [eslint.ts:820–848](../../../../packages/vibestack/src/eslint.ts#L820-L848)*

### `findForbiddenInlineDisable(comments)`

*Takes `comments` (list of `EslintComment`); returns optional `EslintComment`.*

- Walks through each comment in the comments:
  - Trims whitespace from `comment.value`.
  - Calls `/^eslint-disable(?:-next-line|-line)?(?:\s+([\s\S]*))?$/.exec(trimmed)`.
  - When the disable match exists:
    - Trims whitespace from `(disableMatch[1] ?? "").replace(/(?:^|\s+)--(?:[\s\S]*)$/, "")`.
    - Returns the comment if the rest is missing.
    - Filters `rest.split(/[\s,]+/)` to items `Boolean`.
    - Returns the comment if the rules is empty or `rules.some((rule) => rule.startsWith("barrel/"))`.
    - Skips to the next iteration.
  - Returns the comment if `/^eslint\s+[\s\S]*$/i.test(trimmed)` and `/(?:^|[\s,{])["']?barrel\//.test(trimmed)`.
- Returns nothing (`undefined`).

*Source: [eslint.ts:850–866](../../../../packages/vibestack/src/eslint.ts#L850-L866)*

### `assertNoForbiddenInlineDisable(comments)`

*Takes `comments` (optional list of `EslintComment`).*

Calls `findForbiddenInlineDisable(comments ?? [])`, then throws `Object.assign( new SyntaxError("Inline eslint-disable cannot suppress barrel/* …` if the forbidden exists.

*Source: [eslint.ts:868–876](../../../../packages/vibestack/src/eslint.ts#L868-L876)*

### `guardBarrelDisable(parser)`

*Takes `parser` (`EslintParser`); returns `EslintParser`.*

- Returns the parser if the protected parsers already contains the parser.
- Looks up the parser in the guarded parsers.
- Returns the existing if the existing exists.
- Sets the wrapped to an object containing `meta`, `name`, and `version`.
- Saves the parser in the guarded parsers.
- Adds the wrapped to the protected parsers.
- Returns the wrapped.

*Source: [eslint.ts:878–897](../../../../packages/vibestack/src/eslint.ts#L878-L897)*

### `isGlobalIgnore(entry)`

*Takes `entry` (`FlatConfig`); returns yes/no flag.*

Returns `Array.isArray(entry.ignores) && Object.keys(entry).every((key) => GLOBAL_IGNORE_KEYS.has(…`.

*Source: [eslint.ts:899–901](../../../../packages/vibestack/src/eslint.ts#L899-L901)*

### `targetsPackageJson(files)`

*Takes `files`; returns yes/no flag.*

If the files is a string, delegates to `files.includes("package.json")`, if the files is an array, checks whether any item in the files satisfies `targetsPackageJson(item)`, and returns false.

*Source: [eslint.ts:903–907](../../../../packages/vibestack/src/eslint.ts#L903-L907)*

### `isEslintParser(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and `"parseForESLint" in value` and `typeof value.…`.

*Source: [eslint.ts:909–911](../../../../packages/vibestack/src/eslint.ts#L909-L911)*

### `createDefaultJsGuardedParser(root)`

*Takes `root` (text); returns optional `EslintParser`.*

```mermaid
flowchart TD
    s1(["createDefaultJsGuardedParser"])
    s2["Set espree"]
    s1 --> s2
    s3["For each anchor in [join(root, package.json),…"]
    s2 --> s3
    s4{"the espree is missing?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Set parser"]
    s4 --> s6
    s7["protectedParsers.add(parser)"]
    s6 --> s7
    s8(["Return parser"])
    s7 --> s8
```

- Sets the espree to nothing (`undefined`).
- Walks through each anchor in `[join(root, "package.json"), import.meta.url]`:
  - Tries the following:
    - Calls `createRequire(anchor).resolve("eslint/package.json")`.
    - Updates the espree to `createRequire(eslintPkg)("espree") as typeof espree`.
    - Exits the loop.
    On failure:
      - Skips to the next iteration.
- Returns nothing (`undefined`) if the espree is missing.
- Sets the parser to an object containing `meta`, `name`, and `version`.
- Adds the parser to the protected parsers.
- Returns the parser.

*Source: [eslint.ts:913–947](../../../../packages/vibestack/src/eslint.ts#L913-L947)*

### `withWorkspaceBarrels(config, options)`

*Takes `config` (list of `T`) and `options` (`WorkspaceBarrelsOptions`); returns list of `T`.*

```mermaid
flowchart TD
    s1(["withWorkspaceBarrels"])
    s2["parseOptions(options)"]
    s1 --> s2
    s3["discoverWorkspace(root)"]
    s2 --> s3
    s4["createManifestParser()"]
    s3 --> s4
    s5["Set barrel plugin"]
    s4 --> s5
    s6["Maps each item of config ((entry) = { if (isG…"]
    s5 --> s6
    s7["createDefaultJsGuardedParser(root)"]
    s6 --> s7
    s8{"the default js parser exists?"}
    s7 --> s8
    s9["Finds the index in transformed ((entry) = !…"]
    s8 -- "Yes" --> s9
    s10["Set imports entry"]
    s8 --> s10
    s11["Appends importsEntry as unknown as T to trans…"]
    s10 --> s11
    s12{"the workspace's manifest files is non-empty?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return transformed"])
    s12 --> s14
```

- Calls `parseOptions(options)`.
- Calls `discoverWorkspace(root)`.
- Calls `createManifestParser()`.
- Sets the barrel plugin to an object containing `rules` and `exports`.
- Transforms each item of the config.
- Calls `createDefaultJsGuardedParser(root)`.
- When the default js parser exists:
  - Finds the position in the transformed where the entry is not global ignore.
  - Sets the default guard to an object containing `name`, `files`, `js`, and `cjs`.
  - When the first non ignore is below 0:
    - Appends `defaultGuard as unknown as T` to the transformed.
  - Otherwise:
    - Calls `transformed.splice(firstNonIgnore, 0, defaultGuard as unknown as T)`.
- Sets the imports entry to an object containing `name`, `files`, `js`, `cjs`, and `ts`.
- Appends `importsEntry as unknown as T` to the transformed.
- When the workspace's manifest files is non-empty:
  - Sets the exports entry to an object containing `name`, `files`, and `ignores`.
  - Appends `exportsEntry as unknown as T` to the transformed.
- Returns the transformed.

*Source: [eslint.ts:949–1019](../../../../packages/vibestack/src/eslint.ts#L949-L1019)*

### `STACK_IMPORT_PATTERNS`

| regex | message |
| :--- | :--- |
| `^(?:@(?:${BANNED_SCOPES.join("\|")})/\|(?:${BANN… | `Not part of the stack: ${STACK_REF}.` |
| "^@cloudflare/vite-plugin$" | `Not part of the stack: deploy and run Workers … |

*Source: [eslint.ts:1075–1078](../../../../packages/vibestack/src/eslint.ts#L1075-L1078)*

### `escapeRegex(s)`

*Takes `s` (text); returns text.*

Delegates to `s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [eslint.ts:1080](../../../../packages/vibestack/src/eslint.ts#L1080)*

### `citedReFor(specDir)`

*Takes `specDir` (text); returns `RegExp`.*

Sets the citation to ``${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}, "(?:[^"]|"(?=[^\\s"';),\`])[^"]*")+"``, then returns `new RegExp(String.raw`^\s*${citation}(?:; ${citation})*\s*$`)`.

*Source: [eslint.ts:1081–1084](../../../../packages/vibestack/src/eslint.ts#L1081-L1084)*

### `directivesFor(specDir)`

*Takes `specDir` (text); returns map from text to list of `RegExp`.*

Calls `citedReFor(specDir)`, then returns an object containing `Line` and `SUPPRESSION_RE`.

*Source: [eslint.ts:1090–1097](../../../../packages/vibestack/src/eslint.ts#L1090-L1097)*

### `createGuardedParser(parser)`

*Takes `parser` (`EslintParser`); returns `EslintParser`.*

Sets the wrapped to an object containing `meta`, `name`, and `version`, adds the wrapped to the protected parsers, and returns the wrapped.

*Source: [eslint.ts:1100–1118](../../../../packages/vibestack/src/eslint.ts#L1100-L1118)*

### `unwrapped(n)`

An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.

*Takes `n`.*

Returns `/^TS(?:As|Satisfies|NonNull)Expression$/.test(n?.type ?? "") ? unwrapped(n.expression) : n`.

*Source: [eslint.ts:1123](../../../../packages/vibestack/src/eslint.ts#L1123)*

### `definitionOf(n, sourceCode)`

The one definition of the name an identifier reads, if it has exactly one.

*Takes `n` and `sourceCode`.*

Sets the defs to `variableOf(sourceCode, n)?.defs`, then returns whether the defs' length is `1 ? defs[0] : undefined`.

*Source: [eslint.ts:1125–1128](../../../../packages/vibestack/src/eslint.ts#L1125-L1128)*

### `mutates(ref)`

Whether a read of a name changes what it holds: an element or property assigned, updated or deleted, or a method that changes an array.

*Takes `ref`; returns yes/no flag.*

Sets the member to the reference's identifier parent, returns false if the member's type is not "MemberExpression" or the member's object is not the reference's identifier, sets the up to the member's parent, and returns whether the up's type is "AssignmentExpression" and the up's left is the member or the up's type is `"UpdateExpres…`.

*Source: [eslint.ts:1132–1138](../../../../packages/vibestack/src/eslint.ts#L1132-L1138)*

### `constValue(n, sourceCode, depth?)`

What a `const` named by an identifier holds, followed through other such names, unless the code changes it after; any other expression is itself.

*Takes `n`, `sourceCode`, and optional `depth` (number).*

Sets the variable to `variableOf(sourceCode, n)` when the n's type is "Identifier" and the depth is below 4, otherwise nothing (`undefined`), sets the def to `variable.defs[0]` when the variable's defs length is 1, otherwise nothing (`undefined`), and returns whether the def's type is "Variable" and the def's parent kind is "const" and the def's node ID type is `"Identi…`.

*Source: [eslint.ts:1140–1144](../../../../packages/vibestack/src/eslint.ts#L1140-L1144)*

### `annotationOf(name, sourceCode)`

A type written for a name: its own annotation, or, for a name taken out of an annotated object pattern, `{ limit }: { limit: number }`, that property's.

*Takes `name` and `sourceCode`.*

Returns the name's type annotation type annotation if `name?.typeAnnotation`, sets the property to whether the name's parent type is "AssignmentPattern" and the name's parent left is `name ? name.pare…`, sets the pattern to the property's parent when the property's type is "Property" and the property's computed is missing, otherwise nothing (`undefined`), and returns whether the pattern's type is `"ObjectPattern" ? memberAnnotation(pattern.typeAnnotation?.typeAnnotati…`.

*Source: [eslint.ts:1146–1151](../../../../packages/vibestack/src/eslint.ts#L1146-L1151)*

### `memberAnnotation(type, key, sourceCode, depth?)`

The type a type gives a property: a member of an object type, or of a type alias or interface the file declares where the reference can see it, in a module or namespace too, its merged declarations together.

*Takes `type`, `key` (optional text), `sourceCode`, and optional `depth` (number).*

- Returns nothing (`undefined`) if the type is missing or the key is missing or the depth exceeds 4.
- When the type is a TSTypeReference and the type's type name type is "Identifier":
  - Transforms each item of `(variableOf(sourceCode, type.typeName)?.defs ?? [])`.
  - Filters `(scoped.length ? scoped : sourceCode.ast.body.map((s: any) => s.type === "ExportNamedDeclaration" ? s.declaration : s).filter((s: any) => s?.id?.name === type.typeName.name))` to items `(s: any) => /^TS(?:TypeAlias|Interface)Declaration$/.test(s…`.
  - Finds the entry in the declared `(s: any) => s.type === "TSTypeAliasDeclaration"`.
  - Returns `alias ? memberAnnotation(alias.typeAnnotation, key, sourceCode, depth + 1) : declared.len…`.
- Sets the member to `type.type === "TSTypeLiteral" ? type.members.find((m: any) => m.type === "TSPropert…`.
- Returns `member?.typeAnnotation?.typeAnnotation`.

*Source: [eslint.ts:1153–1165](../../../../packages/vibestack/src/eslint.ts#L1153-L1165)*

### `writtenType(n, sourceCode, depth?)`

The type written for what an expression reads: a name's annotation, or a property of an annotated object, `opts.limit`.

*Takes `n`, `sourceCode`, and optional `depth` (number).*

- Returns nothing (`undefined`) if the depth exceeds 4.
- When the n's type is "Identifier":
  - Calls `definitionOf(n, sourceCode)` (The one definition of the name an identifier reads, if it has exactly one.).
  - Returns whether the def's type is "Variable" or the def's type is `"Parameter" ? annotationOf(def.name, sourceCode…`.
- Returns whether the n's type is "MemberExpression" and `!n.computed ? memberAnnotation(writtenType(unwrapped(n.…`.

*Source: [eslint.ts:1167–1174](../../../../packages/vibestack/src/eslint.ts#L1167-L1174)*

### `numberType(type)`

A type annotation of a number: `number`, `bigint`, a number literal, or a union of these with null or undefined.

*Takes `type`; returns yes/no flag.*

Returns whether `/^TS(?:Number|BigInt)Keyword$/.test(type?.type ?? "")` or `(type?.type` is `"TSLiteralType" …`.

*Source: [eslint.ts:1176–1178](../../../../packages/vibestack/src/eslint.ts#L1176-L1178)*

### `numberBySyntax(v, sourceCode, depth?)`

Whether an expression is a number by how it is written, for a file without a type checker: a number literal, arithmetic, `.length`, `Number(…)`, `Math.…(…)`, `Date.now()`, `.push(…)`, a fallback between numbers, `opts.limit ?? 50`, a name or property annotated `number`, or a `const` holding one of these.

*Takes `v`, `sourceCode`, and optional `depth` (number); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["numberBySyntax"])
    s2["unwrapped(v)"]
    s1 --> s2
    s3{"the depth exceeds 4 or n is missing?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5{"n is a Literal?"}
    s3 --> s5
    s6["Return typeof n.value === number // typeof …"]
    s5 -- "Yes" --> s6
    s7{"n is an UnaryExpression?"}
    s5 --> s7
    s8["/^[-+~]$/.test(n.operator)"]
    s7 -- "Yes" --> s8
    s9{"n is an UpdateExpression?"}
    s7 --> s9
    s10["Return true"]
    s9 -- "Yes" --> s10
    s11{"n is a BinaryExpression?"}
    s9 --> s11
    s12["Return n.operator !== + ? /^(?:[-*/%&/^]/\*…"]
    s11 -- "Yes" --> s12
    s13{"n is a ChainExpression?"}
    s11 --> s13
    s14["numberBySyntax(n.expression, sourceCode, de…"]
    s13 -- "Yes" --> s14
    s15{"n is a LogicalExpression?"}
    s13 --> s15
    s16["Return numberBySyntax(n.right, sourceCode, …"]
    s15 -- "Yes" --> s16
    s17{"n is a MemberExpression?"}
    s15 --> s17
    s18["Return (!n.computed && n.property?.name ===…"]
    s17 -- "Yes" --> s18
    s19{"n is a CallExpression?"}
    s17 --> s19
    s20["Handle branch"]
    s19 -- "Yes" --> s20
    s21{"n is not an Identifier?"}
    s19 --> s21
    s22["Return false"]
    s21 -- "Yes" --> s22
    s23["definitionOf(n, sourceCode)"]
    s21 --> s23
    s24{"the def's type is not Variable and the def'…?"}
    s23 --> s24
    s25["Return false"]
    s24 -- "Yes" --> s25
```

- Calls `unwrapped(v)` (An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.).
- Returns false if the depth exceeds 4 or `n` is missing.
- Returns typeof n.value === "number" || typeof n.value === "bigint if `n` is a Literal.
- If `n` is an UnaryExpression, delegates to `/^[-+~]$/.test(n.operator)`.
- Returns true if `n` is an UpdateExpression.
- Returns whether `n.operator !== "+" ? /^(?:[-*/%&|^]|\*\*|<<|>>>?)$/.test(n.operator) : numberBySyntax(n.l…` if `n` is a BinaryExpression.
- If `n` is a ChainExpression, delegates to `numberBySyntax(n.expression, sourceCode, depth + 1)` (Whether an expression is a number by how it is written, for a file without a type checker: a number literal, arithmetic, `.length`, `Number(…)`, `Math.…(…)`, `Date.now()`, `.push(…)`, a fallback between numbers, `opts.limit ?? 50`, a name or property annotated `number`, or a `const` holding one of these.).
- Returns whether `numberBySyntax(n.right, sourceCode, depth + 1)` and `(n.operator` is `"&&" || numberBySyntax(…` if `n` is a LogicalExpression.
- Returns whether the n's computed is missing and the n's property name is "length" or `numberType(writtenType(n, sourceCode))` if `n` is a MemberExpression.
- When `n` is a CallExpression:
  - Sets the callee to the n's callee.
  - Returns whether `(callee?.type` is `"Identifier" && /^(?:Number|parseInt|parseFloat)$/.test(callee.name)) |…`.
- Returns false if `n` is not an Identifier.
- Calls `definitionOf(n, sourceCode)` (The one definition of the name an identifier reads, if it has exactly one.).
- Returns false when the def's type is not "Variable" and the def's type is not "Parameter", otherwise returns whether `numberType(annotationOf(def.name, sourceCode))` or `(def.type` is `"Variable" && def.parent?…`.

*Source: [eslint.ts:1180–1200](../../../../packages/vibestack/src/eslint.ts#L1180-L1200)*

### `driverQuoted(v)`

A value a driver quotes for SQL, `conn.escape(id)` or `client.escapeLiteral(id)`; an `escape` of anything else, such as an HTML or URL escape, quotes nothing.

*Takes `v`; returns yes/no flag.*

Sets the callee to the v's callee when the v's type is "CallExpression", otherwise nothing (`undefined`), sets the receiver to whether the callee's type is "MemberExpression" and the callee's computed is missing and `QUOTES.test(callee.prope…`, and delegates to `DRIVER.test(receiver?.type === "Identifier" ? receiver.name : receiver?.type === "Membe…`.

*Source: [eslint.ts:1206–1210](../../../../packages/vibestack/src/eslint.ts#L1206-L1210)*

### `importedModule(from, source)`

The file and text of the module a relative import names, tried as written and with the extensions a project's sources take.

*Takes `from` (text) and `source` (text); returns optional `{ file: string; text: string; }`.*

```mermaid
flowchart TD
    s1(["importedModule"])
    s2["Resolves absolute path from dirname(from)"]
    s1 --> s2
    s3{"the module cache already contains the base?"}
    s2 --> s3
    s4["moduleCache.get(base)"]
    s3 -- "Yes" --> s4
    s5["Set found"]
    s3 --> s5
    s6["For each candidate in [base, ...[.vibe, .ts, …"]
    s5 --> s6
    s7{"the module cache's size exceeds 1000?"}
    s6 --> s7
    s8["moduleCache.clear()"]
    s7 -- "Yes" --> s8
    s9["Stores base → found in moduleCache"]
    s7 --> s9
    s10(["Return found"])
    s9 --> s10
```

- Resolves the absolute path from `dirname(from)`.
- If the module cache already contains the base, looks up the base in the module cache.
- Sets the found to nothing (`undefined`).
- Walks through each candidate in `[base, ...[".vibe", ".ts", ".vibex", ".tsx", ".mts", ".js",…`:
  - Tries the following:
    - When `statSync(candidate).isFile()`:
      - Updates the found to an object containing `file` and `text`.
      - Exits the loop.
    On failure:
      - Skips to the next iteration.
- If the module cache's size exceeds 1000, calls `moduleCache.clear()`.
- Saves the base in the module cache.
- Returns the found.

*Source: [eslint.ts:1213–1223](../../../../packages/vibestack/src/eslint.ts#L1213-L1223)*

### `importedLiteral(v, context)`

Whether a name is imported from a module of the project's own that exports it as a `const` given a string with nothing spliced in, which a file linted without types cannot see: `T` of `import { T } from "./x.vibe"`, or `X.T` of `import * as X`.

*Takes `v` and `context`; returns yes/no flag.*

- Sets the named to `definitionOf(v, context.sourceCode)` when the v's type is "Identifier", otherwise nothing (`undefined`).
- Sets the space to whether the v's type is "MemberExpression" and the v's object type is `"Identifier" ? definitionOf(v.…`.
- Sets the property to whether `v?.computed ? (typeof v.property?.value` is `"string" ? v.property.value : undefined…`.
- Sets `[def, name]` to whether the named's type is "ImportBinding" and the named's node type is `"ImportSpecifier" ? [named,…`.
- Sets the source to `def?.parent?.source?.value`.
- Returns false if the source is not a string or `!/^\.\.?\//.test(source)` or the name is not a string or `!/^[\w$]+$/.test(name)`.
- Delegates to `exportsLiteral(importedModule(context.filename, source), name, 0)` (Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.).

*Source: [eslint.ts:1230–1239](../../../../packages/vibestack/src/eslint.ts#L1230-L1239)*

### `exportsLiteral(module, name, depth)`

Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.

*Takes `module` (optional `{ file: string; text: string }`), `name` (text), and `depth` (number); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["exportsLiteral"])
    s2{"the module is missing or the depth exceeds 3?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["name.replaceAll($, \\$)"]
    s2 --> s4
    s5{"new RegExp(^export\\s+const\\s+${escaped}\\…?"}
    s4 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7["For each [, list = , source = ] in module.tex…"]
    s5 --> s7
    s8{"new RegExp(^export\\b[^\\n]*\\b${escaped}\\…?"}
    s7 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["Checks whether any item in [...module.text.ma…"]
    s8 --> s10
```

- Returns false if the module is missing or the depth exceeds 3.
- Calls `name.replaceAll("$", "\\$")`.
- Returns true if `new RegExp(`^export\\s+const\\s+${escaped}\\s*(?::\\s*string\\s*)?=\\s*(?:"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`$\\\\]*\`…`.
- Walks through each entry (``, `list = ""`, and `source = ""`) in `module.text.matchAll(/^export\s*\{([^}]*)\}\s*from\s*["'](\…`:
  - Sets the original to `list.split(",").map((entry) => /^\s*(type\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.ex…`.
  - If the original exists, delegates to `exportsLiteral(importedModule(module.file, source), original, depth + 1)` (Whether a module exports a name as a `const` given a plain string, itself or through `export { X as name } from` and `export * from` of a module of the project's own.).
- Returns false if `new RegExp(`^export\\b[^\\n]*\\b${escaped}\\b`, "m").test(module.text)`.
- Checks whether any item in `[...module.text.matchAll(/^export\s*\*\s*from\s*["'](\.\.?\/[^"']+)["']/gm)]` `([, source = ""]) => exportsLiteral(importedModule(module.f…`.

*Source: [eslint.ts:1241–1251](../../../../packages/vibestack/src/eslint.ts#L1241-L1251)*

### `importQuoted(v, sourceCode)`

A value quoted by a quoting function imported from a driver's module under any local name; an `escape` from anywhere else quotes nothing.

*Takes `v` and `sourceCode`; returns yes/no flag.*

Calls `unwrapped(v?.type === "CallExpression" ? v.callee : undefined)` (An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.), sets the def to `definitionOf(callee, sourceCode)` when the callee's type is "Identifier", otherwise nothing (`undefined`), and returns whether the def's type is "ImportBinding" and the def's node type is "ImportSpecifier" and `DRIVER_MODULE.te…`.

*Source: [eslint.ts:1255–1260](../../../../packages/vibestack/src/eslint.ts#L1255-L1260)*

### `sqlFile(context)`

What the SQL check knows of the file a rule is linting.

*Takes `context`; returns `SqlFile`.*

- Sets the source code to the context's source code.
- Sets the services to the source code's parser services.
- Calls `services?.program?.getTypeChecker()`.
- Sets the map to `services?.esTreeNodeToTSNodeMap`.
- Helper **`typeOf(v)`** — Returns whether the checker exists and `map?.has(v) ? checker.getTypeAtLocation(map.get(v)) : undefined`.
- Sets the scalars to `checker ? [checker.getNumberType(), checker.getBigIntType(), checker.getBooleanType…`.
- Sets the file to an object containing `typed` and `resolve`.
- Returns the file.

*Source: [eslint.ts:1262–1290](../../../../packages/vibestack/src/eslint.ts#L1262-L1290)*

### `fromIndex(v, index, file)`

Whether an expression is a number: one made from the item's index, `i` or `i + 1`, or one the type checker calls a number, `offset + i`.

*Takes `v`, `index` (optional text), and `file` (`SqlFile`); returns yes/no flag.*

Returns whether the v's type is "Literal" and the v's value is a number or `(v?.type` is `"Identifier" && in…`.

*Source: [eslint.ts:1292–1295](../../../../packages/vibestack/src/eslint.ts#L1292-L1295)*

### `numbered(v, index, file)`

A numbered placeholder's template: `` `?${i + 1}` `` or `` `$${i + 1}` ``, optionally cast, `` `$${i + 1}::uuid` ``, with the comma that parts it from the next before or after it, `` `, $${i + 3}` ``.

*Takes `v`, `index` (optional text), and `file` (`SqlFile`); returns yes/no flag.*

- Sets the first to v.quasis[0]?.value.cooked ?? ".
- Sets the last to v.quasis.at(-1)?.value.cooked ?? ".
- If the v's expressions is empty, delegates to `LONE.test(first)`.
- Calls `/^(\s*,\s*)?[?$]$/.exec(first)`.
- Calls `/^(?:::[A-Za-z_]\w*(?:\[\])?)?(\s*,\s*)?$/.exec(last)`.
- Returns whether `Boolean(lead && tail && !(lead[1] && tail[1]))` and `v.quasis.slice(1, -1).every((quasi: any…`.

*Source: [eslint.ts:1301–1306](../../../../packages/vibestack/src/eslint.ts#L1301-L1306)*

### `question(v, index, file)`

A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.

*Takes `v`, `index` (optional text), and `file` (`SqlFile`); returns yes/no flag.*

Returns whether the v's type is "Literal" and the v's value is a string and `LONE.test(v.value)` or `(v?.type …`.

*Source: [eslint.ts:1308–1311](../../../../packages/vibestack/src/eslint.ts#L1308-L1311)*

### `returned(made)`

What a function returns: its body, or the argument of its one return statement.

*Takes `made`.*

Returns whether `!/^(?:Arrow)?Function(?:Expression)?$/.test(made?.type ?? "")` or the made's body is `undefined …`.

*Source: [eslint.ts:1313–1315](../../../../packages/vibestack/src/eslint.ts#L1313-L1315)*

### `makesQuestion(made, file)`

A function that makes a placeholder for each item, numbered, if at all, from its second parameter, the index: a number to the type checker, or, without one, a parameter not annotated as anything else.

*Takes `made` and `file` (`SqlFile`); returns yes/no flag.*

Sets the parameter to `made?.params?.[1]`, sets the counts to whether the parameter's type is "Identifier" and `(file.typed ? file.numeric(param) : /^(?:TSNumberKe…`, and delegates to `question(returned(made), counts ? param.name : undefined, file)` (A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.).

*Source: [eslint.ts:1317–1321](../../../../packages/vibestack/src/eslint.ts#L1317-L1321)*

### `literalSeparator(n)`

A separator that adds no SQL of its own: none, a string, or a template with no values.

*Takes `n`; returns yes/no flag.*

Returns whether `n` is missing or `n` is a Literal and the n's value is a string or `(n.type` is `"…`.

*Source: [eslint.ts:1323](../../../../packages/vibestack/src/eslint.ts#L1323)*

### `methodOf(n)`

The method a call makes on an object, `slice` in `marks.slice(1)`.

*Takes `n`; returns optional text.*

Returns whether the n's type is "CallExpression" and the n's callee type is "MemberExpression" and `!n.callee.comput…`.

*Source: [eslint.ts:1327](../../../../packages/vibestack/src/eslint.ts#L1327)*

### `placeholders(v, file)`

A list of `?` placeholders: joined by a literal separator, `ids.map(() => "?").join(",")`, `Array.from({ length }, () => "?")`, `Array(n).fill("?")` or `["?", "?"]`; repeated, `"?,".repeat(n).slice(0, -1)`; or a `const` that holds one.

*Takes `v` and `file` (`SqlFile`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["placeholders"])
    s2["file.resolve(v)"]
    s1 --> s2
    s3["methodOf(n)"]
    s2 --> s3
    s4{"the method is set and /^(?:slice/substring/…?"}
    s3 --> s4
    s5["placeholders(n.callee.object, file)"]
    s4 -- "Yes" --> s5
    s6{"the method is repeat?"}
    s4 --> s6
    s7["file.resolve(n.callee.object)"]
    s6 -- "Yes" --> s7
    s8{"the method is not join or the n's arguments…?"}
    s6 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["file.resolve(n.callee.object)"]
    s8 --> s10
    s11{"the list's type is ArrayExpression?"}
    s10 --> s11
    s12["Return list.elements.length 0 && list.eleme…"]
    s11 -- "Yes" --> s12
    s13{"the list's type is not CallExpression?"}
    s11 --> s13
    s14["Return false"]
    s13 -- "Yes" --> s14
    s15["Set [first, second]"]
    s13 --> s15
    s16["methodOf(list)"]
    s15 --> s16
    s17{"the made is fill?"}
    s16 --> s17
    s18["question(first, undefined, file)"]
    s17 -- "Yes" --> s18
    s19{"the made is from and the list's callee obje…?"}
    s17 --> s19
    s20["makesQuestion(second, file)"]
    s19 -- "Yes" --> s20
    s21(["Return made === map && makesQuestion(first…"])
    s19 --> s21
```

- Calls `file.resolve(v)` (What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.).
- Calls `methodOf(n)` (The method a call makes on an object, `slice` in `marks.slice(1)`.).
- If the method is set and `/^(?:slice|substring|substr)$/.test(method)`, delegates to `placeholders(n.callee.object, file)` (A list of `?` placeholders: joined by a literal separator, `ids.map(() => "?").join(",")`, `Array.from({ length }, () => "?")`, `Array(n).fill("?")` or `["?", "?"]`; repeated, `"?,".repeat(n).slice(0, -1)`; or a `const` that holds one.).
- When the method is "repeat":
  - Calls `file.resolve(n.callee.object)` (What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.).
  - Returns whether the unit's type is "Literal" and the unit's value is a string and `REPEATED.test(unit.value)`.
- Returns false if the method is not "join" or the n's arguments length exceeds 1 or `!literalSeparator(file.resolve(n.arguments[0]))`.
- Calls `file.resolve(n.callee.object)` (What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.).
- Returns `list.elements.length > 0 && list.elements.every((element: any) => question(element, undef…` if the list's type is "ArrayExpression".
- Returns false if the list's type is not "CallExpression".
- Sets `[first, second]` to the list's arguments (falling back to an empty list).
- Calls `methodOf(list)` (The method a call makes on an object, `slice` in `marks.slice(1)`.).
- If the made is "fill", delegates to `question(first, undefined, file)` (A placeholder: `"?"`, or one numbered, `` `?${i + 1}` ``, `"?" + (i + 1)`, `` `$${i + 1}` `` or `"$" + (i + 1)`, optionally cast, `` `$${i + 1}::uuid` ``; a list item may carry the comma that parts it from the next, `` `, $${i + 3}` ``.).
- If the made is "from" and the list's callee object name is "Array", delegates to `makesQuestion(second, file)` (A function that makes a placeholder for each item, numbered, if at all, from its second parameter, the index: a number to the type checker, or, without one, a parameter not annotated as anything else.).
- Returns whether the made is "map" and `makesQuestion(first, file)`.

*Source: [eslint.ts:1329–1346](../../../../packages/vibestack/src/eslint.ts#L1329-L1346)*

### `placeholderLike(v)`

An expression that starts a placeholder, `"?"`, `` `$${…}` `` or `"?" + …`, whatever numbers it.

*Takes `v`; returns yes/no flag.*

Returns whether the v's type is "Literal" and the v's value is "?" or the v's value is "$" or `(v?.type` is `"Template…`.

*Source: [eslint.ts:1348–1350](../../../../packages/vibestack/src/eslint.ts#L1348-L1350)*

### `listFault(v, file)`

What to change in a joined list of placeholders that does not count as one: its separator, or what numbers them.

*Takes `v` and `file` (`SqlFile`); returns optional text.*

```mermaid
flowchart TD
    s1(["listFault"])
    s2["file.resolve(v)"]
    s1 --> s2
    s3{"methodOf(n) is not join?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["file.resolve(n.callee.object)"]
    s3 --> s5
    s6["methodOf(list)"]
    s5 --> s6
    s7["Set items"]
    s6 --> s7
    s8{"the items' length is missing or !items.ever…?"}
    s7 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10{"the n's arguments length exceeds 1 or !lite…?"}
    s8 --> s10
    s11["Return join the placeholders with a literal…"]
    s10 -- "Yes" --> s11
    s12(["Return file.typed ? number the placeholder…"])
    s10 --> s12
```

- Calls `file.resolve(v)` (What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.).
- Returns nothing (`undefined`) if `methodOf(n)` is not "join".
- Calls `file.resolve(n.callee.object)` (What the SQL check knows of a file: whether an expression is a number, whether a type checker said so, whether a value is fixed by the code or quoted by a driver, and what a `const` holds.).
- Calls `methodOf(list)` (The method a call makes on an object, `slice` in `marks.slice(1)`.).
- Sets the items to the list's elements when the list's type is "ArrayExpression", otherwise whether the made is `"fill" ? [list.argument…`.
- Returns nothing (`undefined`) if the items' length is missing or `!items.every(placeholderLike)`.
- Returns "join the placeholders with a literal separator, such as \",\"" when the n's arguments length exceeds 1 or `!literalSeparator(file.resolve(n.arguments[0]))`, otherwise returns `file.typed ? "number the placeholders from the index or a number" : "number the placehold…`.

*Source: [eslint.ts:1352–1362](../../../../packages/vibestack/src/eslint.ts#L1352-L1362)*

### `sqlParts(node, file)`

The text of a template or a `+` chain with its values standing as SPLICED, and each value with the SQL written before it; a `const` it names counts for what it holds.

*Takes `node` and `file` (`SqlFile`); returns optional `{ sql: string; parts: { sql: string; value: any; }[]; }`.*

```mermaid
flowchart TD
    s1(["sqlParts"])
    s2{"the node's type is not TemplateLiteral and …?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set parts"]
    s2 --> s4
    s5["Set SQL"]
    s4 --> s5
    s6["Set walk(n, depth)"]
    s5 --> s6
    s7["walk(node, 0)"]
    s6 --> s7
    s8(["Return { sql, parts }"])
    s7 --> s8
```

- Returns nothing (`undefined`) if the node's type is not "TemplateLiteral" and the node's type is not "BinaryExpression" or the node's operator is not "+".
- Sets the parts to an empty list.
- Sets the SQL to "".
- Helper **`walk(n, depth)`:**
  - Sets the held to `file.resolve(n)` when the depth is below 4, otherwise `n`.
  - When the held is not `n` and `(held?.type === "TemplateLiteral" || (held?.type === "Literal" && typeof held.value === "string") || (held?.type === "BinaryE…`:
    - Calls `walk(held, depth + 1)`.
  - Otherwise:
    - When the n's type is "BinaryExpression" and the n's operator is "+" and `!file.numeric(n)`:
      - Calls `walk(n.left, depth)`.
      - Calls `walk(n.right, depth)`.
    - Otherwise:
      - When the n's type is "TemplateLiteral":
        - Calls `n.quasis.forEach((quasi: any, i: number) => { sql += quasi.value.cooked ?? ""; if (i < …`.
      - Otherwise:
        - When the n's type is "Literal" and the n's value is a string:
          - Updates `sql += n.value`.
        - Otherwise:
          - Appends `{ sql, value: n }` to the parts.
          - Updates `sql += SPLICED`.
- Calls `walk(node, 0)`.
- Returns `sql` and `parts`.

*Source: [eslint.ts:1366–1380](../../../../packages/vibestack/src/eslint.ts#L1366-L1380)*

### `valueParen(before)`

Whether the parentheses that open after `before` hold data: VALUES (…), IN (…), another row, or a row or call in a value position.

*Takes `before` (text); returns yes/no flag.*

- Returns true if `/(?:\bVALUES|\bIN|\)\s*,)\s*$/i.test(before)` or `VALUE_POSITION.test(before)`.
- Calls `/([A-Za-z_]\w*)\s*$/.exec(before)`.
- Returns false if the call exists and `NAMES_BEFORE.test(call[1]!)`.
- Sets the outer to `before.slice(0, call.index)` when the call exists, otherwise the before.
- Returns whether `VALUE_POSITION.test(outer)` or `(/\(\s*$/.test(outer) && valueParen(outer.replace(/\(\s*$/,…`.

*Source: [eslint.ts:1390–1396](../../../../packages/vibestack/src/eslint.ts#L1390-L1396)*

### `flat(sql)`

Text with what sits in nested parentheses taken out.

*Takes `sql` (text); returns text.*

- Sets the out to the SQL.
- For let inner = out.replace(/\([^…; inner !== out; inner = out.replace(/\([^()]*…:
  - Updates the out to the inner.
- Returns the out.

*Source: [eslint.ts:1398–1402](../../../../packages/vibestack/src/eslint.ts#L1398-L1402)*

### `inValueList(sql)`

Whether a value after a comma is data: a later argument of a function that takes data there, a row that already binds a placeholder, or inside parentheses that hold data, not a select, order or column list.

*Takes `sql` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["inValueList"])
    s2{"!/,\s*$/.test(sql)?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["For let i = sql.length - 1, depth…; i = 0; i--"]
    s2 --> s4
    s5(["Return false"])
    s4 --> s5
```

- Returns false if `!/,\s*$/.test(sql)`.
- For let i = sql.length - 1, depth…; i >= 0; i--:
  - When the entry for `i` in sql is ")":
    - Increments the depth.
  - Otherwise:
    - When the entry for `i` in sql is "(" and `depth--` is 0:
      - Calls `sql.slice(0, i)`.
      - Returns false if `/^\s*SELECT\b/i.test(sql.slice(i + 1))`.
      - Returns true if `DATA_ARGS.test(/([A-Za-z_]\w*)\s*$/.exec(head)?.[1] ?? "")`.
      - Returns true if `/(?:^|[(,]|\b(?:WHERE|AND|OR|NOT|WHEN|THEN|ELSE|HAVING))\s*$/i.test(head) && BOUND.test(flat(sql.slice(i + 1)))`.
      - Delegates to `valueParen(head)` (Whether the parentheses that open after `before` hold data: VALUES (…), IN (…), another row, or a row or call in a value position.).
- Returns false.

*Source: [eslint.ts:1404–1417](../../../../packages/vibestack/src/eslint.ts#L1404-L1417)*

### `openQuote(sql)`

The quote a string or quoted name is open in at the end of SQL text, and where it opened; comments are skipped.

*Takes `sql` (text); returns optional `{ quote: string; at: number; }`.*

```mermaid
flowchart TD
    s1(["openQuote"])
    s2["Set quote"]
    s1 --> s2
    s3["Set at"]
    s2 --> s3
    s4["For let i = 0; i sql.length; i++"]
    s3 --> s4
    s5(["Return quote ? { quote, at } : undefined"])
    s4 --> s5
```

- Sets the quote to "".
- Sets the at to -1.
- For let i = 0; i < sql.length; i++:
  - Sets `c` to the entry for `i` in sql.
  - When the quote exists:
    - If `c` is the quote, updates the quote to "".
  - Otherwise:
    - When `c` is "'" or `c` is "\"":
      - Updates the quote to `c`.
      - Updates the at to `i`.
    - Otherwise:
      - When the SQL starts with "--", i or the SQL starts with "/*", i:
        - Calls `sql.indexOf(c === "-" ? "\n" : "*/", i + 2)`.
        - Returns nothing (`undefined`) if the end is below 0.
        - Updates `i` to whether `end + (c` is `"-" ? 0 : 1)`.
- Returns `quote ? { quote, at } : undefined`.

*Source: [eslint.ts:1419–1436](../../../../packages/vibestack/src/eslint.ts#L1419-L1436)*

### `dataAt(before, file)`

Whether a value lands as data, after the SQL written before it: anywhere in a quoted string; a value right after another, or after the `?` or `$` of a placeholder its type checker cannot number, lands where that one does, one written onto other text where that text does, and one in `"…"` where the quotes do.

*Takes `before` (text) and `file` (`SqlFile`); returns yes/no flag.*

- Calls `openQuote(before)` (The quote a string or quoted name is open in at the end of SQL text, and where it opened; comments are skipped.).
- Returns true if the open's quote is "'".
- Sets the head to `before.slice(0, open.at)` when the open exists, otherwise the before.
- Calls `head.replace(file.typed ? /(?:\uE000|[?$])+$/ : /\uE000+$/, "").replace(GLUED, "").repl…`.
- Returns whether `VALUE_POSITION.test(sql)` or `inValueList(sql)` or `(/\(\s*$/.test(sql) && valueParen(sql.rep…`.

*Source: [eslint.ts:1440–1446](../../../../packages/vibestack/src/eslint.ts#L1440-L1446)*

### `startsStatement(sql)`

Whether SQL text starts a statement, its first keyword written in one case: `SELECT` or `select`, not the `Select` of a sentence.

*Takes `sql` (text); returns yes/no flag.*

Calls `sql.replace(LEADING, "")`, sets the word to /^\(?\s*([A-Za-z]+)/.exec(text)?.[1] ?? ", and returns whether the word is `word.toUpperCase()` or the word is `word.toLowerCase()` and `STATEMENT.test(text)`.

*Source: [eslint.ts:1454–1458](../../../../packages/vibestack/src/eslint.ts#L1454-L1458)*

### `safeAt(before, value, file)`

Whether a value spliced after the SQL written before it is safe there: fixed by the code, or quoted by a driver where it adds the quotes itself.

*Takes `before` (text), `value`, and `file` (`SqlFile`); returns yes/no flag.*

Returns whether `file.fixed(value)` or `file.quoted(value)` and `!openQuote(before)`.

*Source: [eslint.ts:1460](../../../../packages/vibestack/src/eslint.ts#L1460)*

### `sqlAdvice(before, value, file)`

What to write instead of a value spliced into SQL, after the SQL written before it.

*Takes `before` (text), `value`, and `file` (`SqlFile`); returns text.*

```mermaid
flowchart TD
    s1(["sqlAdvice"])
    s2["Set said"]
    s1 --> s2
    s3["listFault(value, file)"]
    s2 --> s3
    s4{"the list exists?"}
    s3 --> s4
    s5["Return ${said}: ${list}."]
    s4 -- "Yes" --> s5
    s6["before.slice(before.lastIndexOf(;) + 1).repla…"]
    s4 --> s6
    s7{"/^SET\s+(?:\w+\s+)?@/i.test(statement)?"}
    s6 --> s7
    s8["Return ${said}: MySQL's SET takes ? binding…"]
    s7 -- "Yes" --> s8
    s9{"/^SET\b/i.test(statement)?"}
    s7 --> s9
    s10["Return ${said}: in Postgres SET takes no bi…"]
    s9 -- "Yes" --> s10
    s11{"/^PRAGMA\b/i.test(statement)?"}
    s9 --> s11
    s12["Return ${said}, and PRAGMA takes no binding…"]
    s11 -- "Yes" --> s12
    s13{"UNBOUND.test(statement)?"}
    s11 --> s13
    s14["Return ${said}, and this statement takes no…"]
    s13 -- "Yes" --> s14
    s15(["Return ${said}: write placeholders (? or $…"])
    s13 --> s15
```

- Sets the said to "SQL built by interpolation runs what the value says".
- Calls `listFault(value, file)` (What to change in a joined list of placeholders that does not count as one: its separator, or what numbers them.).
- Returns ``${said}: ${list}.`` if the list exists.
- Calls `before.slice(before.lastIndexOf(";") + 1).replace(LEADING, "").replace(/^\(\s*/, "")`.
- Returns ``${said}: MySQL's SET takes ? bindings, so write SET @name = ? and pass the value as a bi…` if `/^SET\s+(?:\w+\s+)?@/i.test(statement)`.
- Returns ``${said}: in Postgres SET takes no bindings, so run select set_config('name', $1, true) w…` if `/^SET\b/i.test(statement)`.
- Returns ``${said}, and PRAGMA takes no bindings: splice a number or a value from a fixed list of l…` if `/^PRAGMA\b/i.test(statement)`.
- Returns ``${said}, and this statement takes no bindings: quote the value with the driver's escapeL…` when `UNBOUND.test(statement)`, otherwise returns ``${said}: write placeholders (? or $1) and pass the values as bindings.``.

*Source: [eslint.ts:1464–1474](../../../../packages/vibestack/src/eslint.ts#L1464-L1474)*

### `sqlCheck(context)`

Reports, for a call that runs SQL text, the first value spliced into it where it lands as data: `prepare`, `exec` on a database, or a driver's query, run or unsafe given text that starts a statement.

*Takes `context`; returns function returning nothing.*

- Calls `sqlFile(context)` (What the SQL check knows of the file a rule is linting.).
- Sets the reported to `new WeakSet<object>()`.
- Sets the callee to the node's callee.
- Sets the method to `callee.property?.name`.
- Sets the receiver to the callee's object name when the callee's object type is "Identifier", otherwise `callee.object?.property…`.
- Calls `sqlParts(file.resolve(first), file)` (The text of a template or a `+` chain with its values standing as SPLICED, and each value with the SQL written before it; a `const` it names counts for what it holds.).
- Returns if the parsed is missing or `!(method === "prepare" || (method === "exec" && /sql|db|database/i.test(receiver ?? "")) || (RUNS_SQL.test(method ?? "") && star…`.
- Finds the entry in the parsed's parts `({ sql, value }) => !safeAt(sql, value, file) && dataAt(sql…`.
- Returns if the injected is missing or the reported already contains the injected's value.
- Adds the injected's value to the reported.
- Calls `context.report({ node: injected.value, message: sqlAdvice(injected.sql, injected.value,…`.

*Source: [eslint.ts:1476–1490](../../../../packages/vibestack/src/eslint.ts#L1476-L1490)*

### `unwrap(node)`

An expression without the type-only wrappers around it.

*Takes `node`.*

Returns `SEE_THROUGH.test(node?.type ?? "") ? unwrap(node.expression) : node`.

*Source: [eslint.ts:1499](../../../../packages/vibestack/src/eslint.ts#L1499)*

### `calleeName(callee)`

The name a call is made by: `f` in `f()` and `x.f()`.

*Takes `callee`; returns text.*

Returns whether `(callee?.type` is `"MemberExpression" ? (callee.computed ? undefined : callee.property?.na…`.

*Source: [eslint.ts:1501](../../../../packages/vibestack/src/eslint.ts#L1501)*

### `callsOn(up, e, names)`

Whether `up` calls method `names` on `e`: `e.then(…)` for /^then$/.

*Takes `up`, `e`, and `names` (`RegExp`); returns yes/no flag.*

Returns whether the up's type is "MemberExpression" and the up's object is `e` and the up's computed is missing and `names.test(up.prope…`.

*Source: [eslint.ts:1503–1504](../../../../packages/vibestack/src/eslint.ts#L1503-L1504)*

### `named(node, names)`

A window property or a bare global, `top` or `window.top` for /^top$/; type-only wrappers are seen through.

*Takes `node` and `names` (`RegExp`); returns yes/no flag.*

Calls `unwrap(node)` (An expression without the type-only wrappers around it.), calls `unwrap(at?.object)` (An expression without the type-only wrappers around it.), and returns whether `at?.type === "Identifier" ? names.test(at.name) : at?.type === "MemberExpression"` and `!at.…`.

*Source: [eslint.ts:1506–1511](../../../../packages/vibestack/src/eslint.ts#L1506-L1511)*

### `variableAt(sourceCode, id)`

The variable a name refers to where it stands, or undefined for a global that no file declares.

*Takes `sourceCode` and `id`.*

- For let scope = sourceCode.getSco…; scope; scope = scope.upper:
  - Calls `scope.set.get(id.name)`.
  - Returns whether the variable's defs length exceeds `0 ? variable : undefined` if the variable exists.
- Returns nothing (`undefined`).

*Source: [eslint.ts:1513–1519](../../../../packages/vibestack/src/eslint.ts#L1513-L1519)*

### `known(sourceCode, node, loose?, depth?)`

The string an expression always holds: a string, a template or `+` chain of them, or a `const` given one; with `loose`, a template's other values read as empty.

*Takes `sourceCode`, `node`, optional `loose` (yes/no flag), and optional `depth` (number); returns optional text.*

```mermaid
flowchart TD
    s1(["known"])
    s2["unwrap(node)"]
    s1 --> s2
    s3{"the at's type is Literal?"}
    s2 --> s3
    s4["Return typeof at.value === string ? at.valu…"]
    s3 -- "Yes" --> s4
    s5{"the at's type is TemplateLiteral?"}
    s3 --> s5
    s6["Maps each item of at.expressions ((value: a…"]
    s5 -- "Yes" --> s6
    s7{"the at's type is BinaryExpression and the a…?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9{"the at's type is not Identifier or the dept…?"}
    s7 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["Set defs"]
    s9 --> s11
    s12["Set def"]
    s11 --> s12
    s13(["Return def?.type === Variable && def.paren…"])
    s12 --> s13
```

- Calls `unwrap(node)` (An expression without the type-only wrappers around it.).
- Returns whether `typeof at.value` is `"string" ? at.value : undefined` if the at's type is "Literal".
- When the at's type is "TemplateLiteral":
  - Transforms each item of the at's expressions.
  - Returns `values.includes(undefined) ? undefined : at.quasis.map((quasi: any, i: number) => (quasi.…`.
- When the at's type is "BinaryExpression" and the at's operator is "+":
  - Sets `[left, right]` to `[known(sourceCode, at.left, false, depth + 1), known(sourceCode, at.right, false, d…`.
  - Returns whether the left is missing or the right is `undefined ? undefined : left + right`.
- Returns nothing (`undefined`) if the at's type is not "Identifier" or the depth exceeds 8.
- Sets the defs to `variableAt(sourceCode, at)?.defs` (falling back to an empty list).
- Sets the def to the first item in the defs when the defs' length is 1, otherwise nothing (`undefined`).
- Returns whether the def's type is "Variable" and the def's parent kind is "const" and the def's node ID type is `"Identi…`.

*Source: [eslint.ts:1521–1536](../../../../packages/vibestack/src/eslint.ts#L1521-L1536)*

### `omitted(sourceCode, node)`

Whether an argument is left out: missing, `undefined` or `void 0`.

*Takes `sourceCode` and `node`; returns yes/no flag.*

Returns whether the node is missing or `(node.type === "Identifier" && node.name === "undefined" && !variab…`.

*Source: [eslint.ts:1538–1539](../../../../packages/vibestack/src/eslint.ts#L1538-L1539)*

### `readsOf(sourceCode, declaration, id)`

Where a name is read, when it is given its value once.

*Takes `sourceCode`, `declaration`, and `id`; returns list of any value.*

Finds the entry in `sourceCode.getDeclaredVariables(declaration)` `(v: any) => v.identifiers.includes(id)`, returns an empty list if the variable is missing or `variable.references.filter((r: any) => r.isWrite()).length > 1`, and transforms each item of `variable.references.filter((r: any) => r.isRead() && r.identifier !== id)`.

*Source: [eslint.ts:1541–1545](../../../../packages/vibestack/src/eslint.ts#L1541-L1545)*

### `functionReads(sourceCode, fn)`

Where a function declared or kept in a `const`, directly or through `useCallback`, is read; undefined when it is exported or nowhere read, so its callers are unknown.

*Takes `sourceCode` and `fn`; returns optional list of any value.*

- Sets the held to the function.
- If the function is not a FunctionDeclaration and the function's parent type is "CallExpression" and `fn.parent.arguments[0]` is the function and `KEEPS_CALLBACK.test(calleeNam…`, updates the held to the function's parent.
- Sets the at to the function when the function is a FunctionDeclaration, otherwise the held's parent.
- Sets the ID to the at's ID when the at's type is "FunctionDeclaration", otherwise whether the at's type is "VariableDeclarator" and `a…`.
- Returns nothing (`undefined`) if the ID is missing or `/^Export/.test((at.type` is `"VariableDeclarator" ? at.parent?.parent : at.parent)?.type ?? "")`.
- Calls `readsOf(sourceCode, at, id)` (Where a name is read, when it is given its value once.).
- Returns whether the reads' length exceeds `0 ? reads : undefined`.

*Source: [eslint.ts:1547–1555](../../../../packages/vibestack/src/eslint.ts#L1547-L1555)*

### `testedHere(up, e)`

Whether a value is tested: negated, compared, a condition, or the left side of `&&`, `||` or `??`.

*Takes `up` and `e`; returns yes/no flag.*

Returns whether the up's type is "UnaryExpression" and the up's operator is not "void" or the up's type is `"BinaryExpress…`.

*Source: [eslint.ts:1557–1558](../../../../packages/vibestack/src/eslint.ts#L1557-L1558)*

### `usedHere(up, e)`

Whether a value has a method or property used on it, other than its opener cleared.

*Takes `up` and `e`; returns yes/no flag.*

Returns whether the up's type is "MemberExpression" and the up's object is `e` and the up's computed is missing and `!callsOn(up, e, /^(…`.

*Source: [eslint.ts:1560–1561](../../../../packages/vibestack/src/eslint.ts#L1560-L1561)*

### `valueFlow(context)`

Where a value goes once it is made: whether it is thrown away, and whether it reaches a test or a use. Both follow it through type-only wrappers, `await`, the value of `&&`, `||`, `??`, `?:` and `,`, promise steps, and the callers of a function that returns it, by name too.

*Takes `context`; returns `{ dropped: (e: any, one?: boolean) => boolean; reaches: (e: any, end: (up: any, e: any) => boolean) => boolean; }`.*

- Sets the source code to the context's source code.
- Sets the services to the source code's parser services.
- Calls `services?.program?.getTypeChecker()`.
- Sets the followed to `new Set<any>()`.
- Sets the resolving to `new Set<any>()`.
- Helper **`handlerProperty(member)`:**
  - Returns true if the checker is missing or `!services.esTreeNodeToTSNodeMap?.has(member)`.
  - Calls `services.esTreeNodeToTSNodeMap.get(member)`.
  - Calls `checker.getSymbolAtLocation(at.name ?? at)`.
  - Sets the declarations to `symbol?.declarations` (falling back to an empty list).
  - Returns true if the declarations is empty or `declarations.some((d: any) => services.program.isSourceFileDefaultLibrary(d.getSourceFile()))`.
  - Calls `checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, at)).getCallSignat…`.
  - Returns `signatures.length > 0 && signatures.every((s: any) => checker.typeToString(checker.getRet…`.
- Helper **`slotDrops(fn)`:**
  - Sets the caller to the function's parent.
  - When the caller's type is "JSXExpressionContainer":
    - Sets the attribute to the caller's parent name when the caller's parent type is "JSXAttribute", otherwise nothing (`undefined`).
    - Delegates to `/^on(?:[A-Za-z]|$)/.test(attribute?.type === "JSXNamespacedName" ? attribute.namespace?…`.
  - If the caller's type is "AssignmentExpression" and the caller's right is the function and the caller's left type is "MemberExpression" and `/^on[a-z]+$/.test(caller.left…`, delegates to `handlerProperty(caller.left)`.
  - Returns false if the caller's type is not "CallExpression" or `!caller.arguments.includes(fn)`.
  - Calls `calleeName(caller.callee)` (The name a call is made by: `f` in `f()` and `x.f()`.).
  - Returns true if `DISCARDS_RESULT.test(name)`.
  - Returns false if the caller's callee type is not "MemberExpression".
  - Returns whether `caller.arguments[0]` is the function and `dropped(caller, false)` when the name is "map" or the name is "flatMap", otherwise returns whether the name is "finally" or the name is "then" or the name is "catch" and `dropped(caller)`.
- Helper **`returnDropped(fn)`:**
  - Returns true if `slotDrops(fn)`.
  - Calls `functionReads(sourceCode, fn)` (Where a function declared or kept in a `const`, directly or through `useCallback`, is read; undefined when it is exported or nowhere read, so its callers are unknown.).
  - Returns false if the reads is missing.
  - Returns true if the resolving already contains the function.
  - Adds the function to the resolving.
  - Runs with guaranteed cleanup:
    - Checks whether every item in the reads satisfies `slotDrops(id)` or `(id.parent?.type` is `"CallExpressi…`.
    Always afterwards: removes the function from the resolving.
- Helper **`dropped(e, one)`:**
  - Sets the up to the e's parent.
  - Returns true if the up's type is "ExpressionStatement".
  - Returns true if the up's type is "UnaryExpression" or the up's type is "BinaryExpression" or `((up?.type === "IfStatement" || up?.type === "WhileStatement" || up?.t…`.
  - If the up's type is "AwaitExpression" or `SEE_THROUGH.test(up?.type ?? "")`, delegates to `dropped(up, one)`.
  - Returns whether the up's operator is "&&" and the up's left is `e` or `dropped(up, one)` if the up's type is "LogicalExpression".
  - Returns whether the up's test is `e` or `dropped(up, one)` if the up's type is "ConditionalExpression".
  - Returns whether `up.expressions.at(-1)` is not `e` or `dropped(up, one)` if the up's type is "SequenceExpression".
  - If the up's type is "ArrowFunctionExpression" and the up's body is `e`, delegates to `returnDropped(up)`.
  - When the up's type is "ReturnStatement":
    - Sets the function to the up's parent.
    - While the function exists and `!FUNCTION.test(fn.type)`:
      - Updates the function to the function's parent.
    - Returns whether the function is present and the function is set and `returnDropped(fn)`.
  - Returns true if the one exists and `usedHere(up, e)`.
  - If `callsOn(up, e, /^(?:catch|finally)$/)`, delegates to `dropped(up.parent, one)`.
  - Returns false if `!callsOn(up, e, /^then$/)`.
  - Sets `[kept]` to the up's parent arguments.
  - If the kept is missing or the kept is an Identifier and the kept's name is "undefined" or the kept is a Literal and the kept's value is not set, delegates to `dropped(up.parent, one)`.
  - Returns whether `FUNCTION.test(kept.type)` and the kept's parameters is empty.
- Helper **`returns(fn, end)`:**
  - Sets the caller to the function's parent.
  - If the caller's type is "CallExpression" and `caller.arguments.includes(fn)` and `/^(?:then|catch)$/.test(calleeName(caller.callee))` and `caller.callee.t…`, delegates to `reaches(caller, end)`.
  - Returns false if `!FUNCTION.test(fn.type)` or the followed already contains the function.
  - Adds the function to the followed.
  - Runs with guaranteed cleanup:
    - Checks whether any item in `(functionReads(sourceCode, fn) ?? [])` satisfies `returns(id, end)` or `(id.parent?.type` is `"CallExpre…`.
    Always afterwards: removes the function from the followed.
- Helper **`reaches(e, end)`:**
  - Sets the up to the e's parent.
  - Returns true if `end(up, e)`.
  - If the up's type is "AwaitExpression" or `SEE_THROUGH.test(up?.type ?? "")`, delegates to `reaches(up, end)`.
  - If the up's type is "LogicalExpression" and the up's right is `e` or the up's type is "ConditionalExpression" and the up's test is not `e` or `(up?.type` is `"SequenceE…`, delegates to `reaches(up, end)`.
  - If `callsOn(up, e, /^(?:catch|finally)$/)`, delegates to `reaches(up.parent, end)`.
  - When `callsOn(up, e, /^then$/)`:
    - Sets `[next]` to the up's parent arguments.
    - If the next is missing or the next is an Identifier and the next's name is "undefined" or the next is a Literal and the next's value is not set, delegates to `reaches(up.parent, end)`.
    - Sets the parameter to `next.params[0]` when `FUNCTION.test(next.type)`, otherwise nothing (`undefined`).
    - Returns `param?.type === "Identifier" && readsOf(sourceCode, next, param).some((id) => reaches(id,…`.
  - If the up's type is "ArrowFunctionExpression" and the up's body is `e`, delegates to `returns(up, end)`.
  - When the up's type is "ReturnStatement":
    - Sets the function to the up's parent.
    - While the function exists and `!FUNCTION.test(fn.type)`:
      - Updates the function to the function's parent.
    - Returns whether `Boolean(fn)` and `returns(fn, end)`.
  - Returns whether the up's type is "VariableDeclarator" and the up's init is `e` and the up's ID type is "Identifier" and `rea…`.
- Returns `dropped` and `reaches`.

*Source: [eslint.ts:1568–1672](../../../../packages/vibestack/src/eslint.ts#L1568-L1672)*

### `opensWindow(sourceCode, node)`

Whether a call is the browser's `window.open`: `open`, `window.open`, `self.open` or `globalThis.open`, none of them a name the file declares.

*Takes `sourceCode` and `node`; returns yes/no flag.*

- Calls `unwrap(node.callee)` (An expression without the type-only wrappers around it.).
- Returns whether the callee's name is "open" and `!variableAt(sourceCode, callee)` if the callee's type is "Identifier".
- Returns false if the callee's type is not "MemberExpression" or `callee.computed` or the callee's property name is not "open".
- Calls `unwrap(callee.object)` (An expression without the type-only wrappers around it.).
- Returns whether the object's type is `"Identifier" ? /^(?:window|globalThis|self)$/.test(object.name)` and `!vari…`.

*Source: [eslint.ts:1674–1680](../../../../packages/vibestack/src/eslint.ts#L1674-L1680)*

### `featuresOf(sourceCode, node)`

The features a `window.open` call passes; undefined when a part not known could be a feature, where a template's part not after `=` is not known.

*Takes `sourceCode` and `node`; returns optional text.*

Calls `unwrap(node)` (An expression without the type-only wrappers around it.), sets the whole to `at?.type !== "TemplateLiteral" || at.expressions.every((value: any, i: number) => /…`, and returns `whole ? known(sourceCode, node, true) : undefined`.

*Source: [eslint.ts:1682–1686](../../../../packages/vibestack/src/eslint.ts#L1682-L1686)*

### `checkWindowOpen(context, flow, node)`

The `window.open` hazards: a window that can navigate this page thrown away, and noopener with a test or use of the window it makes null.

*Takes `context`, `flow` (`ReturnType<typeof valueFlow>`), and `node`.*

```mermaid
flowchart TD
    s1(["checkWindowOpen"])
    s2["Set source code"]
    s1 --> s2
    s3["Set arguments"]
    s2 --> s3
    s4{"!opensWindow(sourceCode, node) or args.slic…?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["Set [url, target, given]"]
    s4 --> s6
    s7{"/^_(?:self/parent/top)$/.test(known(sourceC…?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["Set third"]
    s7 --> s9
    s10["/noopener/noreferrer/.test(third === undefine…"]
    s9 --> s10
    s11["Set features"]
    s10 --> s11
    s12["flow.reaches(node, testedHere)"]
    s11 --> s12
    s13["flow.reaches(node, usedHere)"]
    s12 --> s13
    s14["Set blank"]
    s13 --> s14
    s15{"the blank exists and flow.reaches(node, (up…?"}
    s14 --> s15
    s16["Return void"]
    s15 -- "Yes" --> s16
    s17["Set keep"]
    s15 --> s17
    s18{"the severed exists and the tested exists or…?"}
    s17 --> s18
    s19["context.report({ node: third, message: test…"]
    s18 -- "Yes" --> s19
```

- Sets the source code to the context's source code.
- Sets the arguments to the node's arguments (falling back to an empty list).
- Returns if `!opensWindow(sourceCode, node)` or `args.slice(0, 3).some((a: any) => a.type === "SpreadElement")`.
- Sets `[url, target, given]` to the arguments.
- Returns if `/^_(?:self|parent|top)$/.test(known(sourceCode, target, true) ?? "")`.
- Sets the third to nothing (`undefined`) when `omitted(sourceCode, given)`, otherwise the given.
- Calls `/noopener|noreferrer/.test(third === undefined ? "" : known(sourceCode, third, true) ??…`.
- Sets the features to "" when the third is missing, otherwise `featuresOf(sourceCode, third)`.
- Calls `flow.reaches(node, testedHere)`.
- Calls `flow.reaches(node, usedHere)`.
- Sets the blank to whether the URL is missing or `/^(?:about:blank)?$/.test(known(sourceCode, url) ?? "-")`.
- Returns if the blank exists and `flow.reaches(node, (up, e) => usedHere(up, e) && up.property?.name === "document")`.
- Sets the keep to keep the window it returns, test it, and set its opener to null unless the popup p….
- When the severed exists and the tested exists or the used exists:
  - Calls `context.report({ node: third, message: tested ? `window.open with "noopener" or "norefe…`.
- Otherwise:
  - When the features is present and the severed is missing and `flow.dropped(node)`:
    - Sets the add to whether the third is missing or the features is `"" ? "pass \"noopener,noreferrer\" as its third…`.
    - Calls `unwrap(node.callee)` (An expression without the type-only wrappers around it.).
    - Calls `context.report({ node: callee.type === "Identifier" ? callee : callee.property, message…`.

*Source: [eslint.ts:1688–1716](../../../../packages/vibestack/src/eslint.ts#L1688-L1716)*

### `heldValue(sourceCode, node)`

The expression a value is, or the one a `const` given it once holds.

*Takes `sourceCode` and `node`.*

- Calls `unwrap(node)` (An expression without the type-only wrappers around it.).
- Returns the at if the at's type is not "Identifier".
- Sets the defs to `variableAt(sourceCode, at)?.defs` (falling back to an empty list).
- Sets the def to the first item in the defs when the defs' length is 1, otherwise nothing (`undefined`).
- Returns whether the def's type is "Variable" and the def's parent kind is "const" and the def's node ID type is `"Identi…`.

*Source: [eslint.ts:1718–1724](../../../../packages/vibestack/src/eslint.ts#L1718-L1724)*

### `frameWindow(context, node, depth?)`

Whether an expression is the window of a frame's parent, opener or top: read off the global object, kept in a `const` or destructured from it under any name, or one of several tried in turn.

*Takes `context`, `node`, and optional `depth` (number); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["frameWindow"])
    s2["unwrap(node)"]
    s1 --> s2
    s3{"the at's type is LogicalExpression and the …?"}
    s2 --> s3
    s4["Return frameWindow(context, at.left, depth …"]
    s3 -- "Yes" --> s4
    s5{"the at's type is MemberExpression and the a…?"}
    s3 --> s5
    s6["Return globalPart(context, at.object) === g…"]
    s5 -- "Yes" --> s6
    s7{"the at's type is not Identifier?"}
    s5 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9["Set bound"]
    s7 --> s9
    s10{"the bound exists and the bound's defaulted …?"}
    s9 --> s10
    s11["Return true"]
    s10 -- "Yes" --> s11
    s12{"the bound exists and the bound's defaulted …?"}
    s10 --> s12
    s13["Return true"]
    s12 -- "Yes" --> s13
    s14["named(at, FRAME_WINDOWS)"]
    s12 --> s14
```

- Calls `unwrap(node)` (An expression without the type-only wrappers around it.).
- Returns whether `frameWindow(context, at.left, depth - 1)` or `frameWindow(context, at.right, depth - 1)` if the at's type is "LogicalExpression" and the depth exceeds 0.
- Returns globalPart(context, at.object) === "global if the at's type is "MemberExpression" and the at's computed is missing and `FRAME_WINDOWS.test(at.property?.name ?? "")`.
- Returns false if the at's type is not "Identifier".
- Sets the bound to `constBinding(context, at)` when the depth exceeds 0 and `!isGlobal(context, at)`, otherwise nothing (`undefined`).
- Returns true if the bound exists and the bound's defaulted is missing and the bound's key is missing and `frameWindow(context, bound.init, depth - 1)`.
- Returns true if the bound exists and the bound's defaulted is missing and the bound's key is present and `FRAME_WINDOWS.test(bound.key)` and `globalPart(context, bound.init)` is "global".
- Delegates to `named(at, FRAME_WINDOWS)` (A window property or a bare global, `top` or `window.top` for /^top$/; type-only wrappers are seen through.).

*Source: [eslint.ts:1728–1737](../../../../packages/vibestack/src/eslint.ts#L1728-L1737)*

### `checkPostMessage(context, node)`

A message posted to `"*"` from a frame or popup, which any page that embeds or opened it reads; `"*"` as the fallback of `||` or `??` posts there whenever the first is missing.

*Takes `context` and `node`.*

- Calls `unwrap(node.callee)` (An expression without the type-only wrappers around it.).
- Returns if the callee's type is not "MemberExpression" or `callee.computed` or the callee's property name is not "postMessage" or `!frameWindow(context, callee.object)`.
- Helper **`tried(value, depth)`** — Calls `heldValue(context.sourceCode, value)` (The expression a value is, or the one a `const` given it once holds.), then returns whether the at's type is "LogicalExpression" and the at's operator is not "&&" and the depth is below `4 ? [...tried(at.left…`.
- Calls `heldValue(context.sourceCode, node.arguments?.[1])` (The expression a value is, or the one a `const` given it once holds.).
- Sets the origin to `given?.type === "ObjectExpression" ? given.properties.find((p: any) => p.type === "…`.
- Finds the entry in `tried(origin)` where `known(context.sourceCode, candidate)` is "*".
- If the any exists, calls `context.report({ node: any, message: "postMessage to \"*\" hands the message to whateve…`.

*Source: [eslint.ts:1739–1752](../../../../packages/vibestack/src/eslint.ts#L1739-L1752)*

### `said(sourceCode, node)`

The text an argument spells out, its unknown parts read as empty.

*Takes `sourceCode` and `node`; returns text.*

Returns whether the node's type is "BinaryExpression" and the node's operator is `"+" ? said(sourceCode, node.left) …`.

*Source: [eslint.ts:1756–1757](../../../../packages/vibestack/src/eslint.ts#L1756-L1757)*

### `makesError(node)`

Whether a call or `new` makes an error: its callee is a constructor named for one, `Error`, `…Error` or `…Exception`, not a function such as `setError` that only takes one.

*Takes `node`; returns yes/no flag.*

Returns whether `/^(?:NewExpression|CallExpression)$/.test(node?.type ?? "")` and `/^(?:[A-Z]\w*)?(?:Error|Ex…`.

*Source: [eslint.ts:1759](../../../../packages/vibestack/src/eslint.ts#L1759)*

### `namedStub(node)`

Whether a `new` makes an error whose class's name says it is not implemented, whatever its message: `NotImplementedError`, `Unimplemented`.

*Takes `node`; returns yes/no flag.*

Returns whether the node's type is "NewExpression" and `/^(?:Not(?:Yet)?Implemented|Unimplemented)(?:Error|Exce…`.

*Source: [eslint.ts:1761](../../../../packages/vibestack/src/eslint.ts#L1761)*

### `stubbed(sourceCode, node)`

Whether a node fails as a stub: an error made with a message saying it is not implemented or of a class named for one, `Effect.die` or `Effect.fail` with one, or such a message thrown.

*Takes `sourceCode` and `node`; returns yes/no flag.*

- When the node is a ThrowStatement:
  - Calls `unwrap(node.argument)` (An expression without the type-only wrappers around it.).
  - Returns whether `!makesError(thrown)` and `!namedStub(thrown)` and `STUB.test(said(sourceCode, /^(?:NewExpressio…`.
- Sets the callee to the node's callee.
- Sets the effect to whether the node is a CallExpression and the callee's type is "MemberExpression" and `!callee.co…`.
- Returns whether `namedStub(node)` or `((effect || makesError(node)) && STUB.test(said(sourceCode, node.argum…`.

*Source: [eslint.ts:1763–1771](../../../../packages/vibestack/src/eslint.ts#L1763-L1771)*

### `windowEval(sourceCode, node)`

Whether a member reads `eval` from the window, `window.eval` or `top["eval"]`, outside what no-eval sees.

*Takes `sourceCode` and `node`; returns yes/no flag.*

Returns false if `(node.computed ? node.property?.value : node.property?.name)` is not "eval", calls `unwrap(node.object)` (An expression without the type-only wrappers around it.), sets the frames to `/^(?:window|self|top|parent|frames)$/`, and returns whether the object's type is `"Identifier" ? frames.test(object.name)` and `!variableAt(sourceCode, objec…`.

*Source: [eslint.ts:1773–1778](../../../../packages/vibestack/src/eslint.ts#L1773-L1778)*

### `mergeVisitors(all)`

Visitors joined: where two handle the same node, both run.

*Takes `all` (list of `Visitors`); returns `Visitors`.*

- Sets the merged to an empty object.
- Walks through each visitors in the all:
  - Walks through each entry (`key` and `visit`) in `Object.entries(visitors)`:
    - Sets the before to the entry for the key in merged.
    - Updates `merged[key] = before ? (node) => { before(node); visit(node) } : visit`.
- Returns the merged.

*Source: [eslint.ts:1782–1789](../../../../packages/vibestack/src/eslint.ts#L1782-L1789)*

### `variableOf(sourceCode, name)`

The variable a name reads, found from where it is read outward.

*Takes `sourceCode` and `name`.*

- Calls `sourceCode.getScope(name)`.
- While the scope exists and the scope's set does not contain the name's name:
  - Updates the scope to the scope's upper.
- Delegates to `scope?.set.get(name.name)`.

*Source: [eslint.ts:1791–1795](../../../../packages/vibestack/src/eslint.ts#L1791-L1795)*

### `isGlobal(context, name)`

Whether a name reads the global of that name: nothing in the file declares it.

*Takes `context` and `name`; returns yes/no flag.*

Calls `variableOf(context.sourceCode, name)` (The variable a name reads, found from where it is read outward.), then returns whether the variable is missing or the variable's defs is empty.

*Source: [eslint.ts:1797–1800](../../../../packages/vibestack/src/eslint.ts#L1797-L1800)*

### `constBinding(context, name, except?)`

The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from.

*Takes `context`, `name`, and optional `except`; returns optional `{ init: any; key?: string; defaulted?: boolean; }`.*

```mermaid
flowchart TD
    s1(["constBinding"])
    s2["Set variable"]
    s1 --> s2
    s3["Set def"]
    s2 --> s3
    s4{"the def's type is not Variable or the def's…?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"the def's parent kind is not const and vari…?"}
    s4 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8{"the def's node ID is the def's name?"}
    s6 --> s8
    s9["Return { init: def.node.init }"]
    s8 -- "Yes" --> s9
    s10["Set property"]
    s8 --> s10
    s11["Set key"]
    s10 --> s11
    s12(["Return key ? { init: def.node.init, key, d…"])
    s11 --> s12
```

- Sets the variable to `variableOf(context.sourceCode, name)` when the name's type is "Identifier", otherwise nothing (`undefined`).
- Sets the def to `variable.defs[0]` when the variable's defs length is 1, otherwise nothing (`undefined`).
- Returns nothing (`undefined`) if the def's type is not "Variable" or the def's node init is missing.
- Returns nothing (`undefined`) if the def's parent kind is not "const" and `variable.references.some((reference: any) => reference.isWrite() && !reference.init && reference.identifier…`.
- Returns `{ init: def.node.init }` if the def's node ID is the def's name.
- Sets the property to `def.node.id.type === "ObjectPattern" && def.node.id.properties.find((p: any) => p.t…`.
- Sets the key to whether the property exists and `(property.computed ? extractStaticString(property.key) : property.key?.…`.
- Returns whether `key ? { init: def.node.init, key, defaulted: property.value?.type` is `"AssignmentPattern"…`.

*Source: [eslint.ts:1805–1814](../../../../packages/vibestack/src/eslint.ts#L1805-L1814)*

### `bare(node)`

An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.

*Takes `node`.*

Returns `/^(?:TSNonNullExpression|TSAsExpression|TSSatisfiesExpression|TSTypeAssertion|ChainExpres…`.

*Source: [eslint.ts:1816](../../../../packages/vibestack/src/eslint.ts#L1816)*

### `schedulingVisitors(found)`

Timers reached other than by name: a computed or quoted key, `Reflect.get`, a class component's lifecycle, `scheduler.wait` of node:timers/promises however it is imported or destructured.

*Takes `found` (list of any value); returns `Visitors`.*

- Sets the schedulers to `new Set<string>()`.
- Sets the modules to `new Set<string>()`.
- Helper **`banned(key)`** — Calls `BANNED_SCHEDULING.get(extractStaticString(key) ?? "")`, then if the message exists, appends `{ node: key, message }` to the found.
- **`ImportDeclaration(node)`:**
  - Returns if `!/^(?:node:)?timers\/promises$/.test(node.source?.value ?? "")`.
  - Walks through each specifier in `node.specifiers ?? []`:
    - When it is not an ImportSpecifier:
      - Adds its local name to the modules.
    - Otherwise:
      - If `(specifier.imported?.name ?? specifier.imported?.value)` is "scheduler", adds its local name to the schedulers.
- **`MemberExpression(node)`:**
  - If `node.computed`, calls `banned(node.property)`.
  - Sets the object to the node's object.
  - If `memberPropName(node)` is "wait" and `((object?.type === "Identifier" && schedulers.has(object.name)) || (object?.type === "MemberExpression" …`, appends `{ node: node.property, message: TIMER_MSG }` to the found.
- **`CallExpression(node)`** — Sets the callee to the node's callee, then if the callee's type is "MemberExpression" and the callee's object type is "Identifier" and the callee's object name is "Reflect" and `memberPropName(callee) =…`, calls `banned(node.arguments?.[1])`.
- **`"ObjectPattern > Property"(node)`** — If `node.computed` or the node's key type is not "Identifier", calls `banned(node.key)`.
- **`VariableDeclarator(node)`:**
  - Sets the init to the node's init argument when the node's init type is "AwaitExpression", otherwise `bare(node.init)`.
  - Sets the timers to whether `(init?.type` is `"ImportExpression" && /^(?:node:)?timers\/promises$/.test(extractSt…`.
  - Sets the scheduler to whether the init's type is "Identifier" and the schedulers already contains the init's name or `(init?.type` is `"Memb…`.
  - If the node's ID type is "Identifier" and the timers exists, adds the node's ID name to the modules.
  - If the node's ID type is "Identifier" and the scheduler exists, adds the node's ID name to the schedulers.
  - Returns if the node's ID type is not "ObjectPattern" or `!(timers || scheduler)`.
  - Walks through each property in the node's ID properties:
    - Sets the key to whether its type is `"Property" ? (property.computed ? extractStaticString(property.ke…`.
    - If the timers exists and the key is "scheduler" and its value type is "Identifier", adds its value name to the schedulers.
    - If the scheduler exists and the key is "wait", appends `{ node: property.key, message: TIMER_MSG }` to the found.
- **`"MethodDefinition, PropertyDefinition"(node)`** — Sets the name to the node's key name when the node's computed is missing and the node's key type is "Identifier", otherwise `extractStaticSt…`, then if the node's static is missing and `LIFECYCLE.test(name ?? "")` and `node.parent?.parent?.superClass`, appends `{ node: node.key, message: EFFECT_HOOK_MSG }` to the found.

*Source: [eslint.ts:1827–1875](../../../../packages/vibestack/src/eslint.ts#L1827-L1875)*

### `workspaceNames(root)`

The names of the packages of the workspace: what a test imports by one of them is the project's own code.

*Takes `root` (text); returns set of text.*

```mermaid
flowchart TD
    s1(["workspaceNames"])
    s2["workspaceNamesCache.get(root)"]
    s1 --> s2
    s3{"the names is missing?"}
    s2 --> s3
    s4["names = new Set()"]
    s3 -- "Yes" --> s4
    s5(["Return names"])
    s3 --> s5
```

- Looks up the root in the workspace names cache.
- When the names is missing:
  - Updates the names to `new Set()`.
  - Walks through each directory in `workspaceMemberDirs(root)`:
    - Tries the following:
      - Sets the name to `(JSON.parse(readFileSync(join(root, dir, "package.json"), "utf8")) as { name?: unkn…`.
      - If the name is a string, adds the name to the names.
      On failure:
        - Skips to the next iteration.
  - Saves the root in the workspace names cache.
- Returns the names.

*Source: [eslint.ts:1886–1899](../../../../packages/vibestack/src/eslint.ts#L1886-L1899)*

### `ownModule(specifier, own)`

Whether a module a test names is the project's own: a path, a `#` import, or a package of the workspace.

*Takes `specifier` and `own` (set of text); returns yes/no flag.*

Calls `bare(specifier?.type === "ImportExpression" ? specifier.source : specifier)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.), sets the named to extractStaticString(source) ?? extractDynamicPrefix(source) ?? ", sets the package to `named.split("/").slice(0, 2).join("/")` when the named starts with "@", otherwise `named.split("/")[0…`, and returns whether `/^(?:\.\.?)?\/|^#/.test(named)` or the own already contains the package.

*Source: [eslint.ts:1901–1906](../../../../packages/vibestack/src/eslint.ts#L1901-L1906)*

### `calleeChain(callee)`

The properties of a call's callee, root first, through the calls that make it: `it.skip.each([…])` gives it, skip, each.

*Takes `callee`; returns `{ root: any; links: { name: string | undefined; args?: any[]; }[]; }`.*

```mermaid
flowchart TD
    s1(["calleeChain"])
    s2["Set links"]
    s1 --> s2
    s3["bare(callee)"]
    s2 --> s3
    s4["Set arguments"]
    s3 --> s4
    s5["For ; ;"]
    s4 --> s5
    s6(["Return { root: at, links }"])
    s5 --> s6
```

- Sets the links to an empty list.
- Calls `bare(callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
- Sets the arguments to nothing (`undefined`).
- For ; ; :
  - When the at's type is "CallExpression":
    - Updates the arguments to the at's arguments.
    - Updates the at to `bare(at.callee)`.
    - Skips to the next iteration.
  - If the at's type is not "MemberExpression", exits the loop.
  - Calls `links.unshift({ name: memberPropName(at), ...(args ? { args } : {}) })`.
  - Updates the arguments to nothing (`undefined`).
  - Updates the at to `bare(at.object)`.
- Returns `{ root: at, links }`.

*Source: [eslint.ts:1908–1920](../../../../packages/vibestack/src/eslint.ts#L1908-L1920)*

### `unconditional(args)`

Whether a skip runs whatever happens: no argument, a note alone, or `true` first.

*Takes `args` (list of any value); returns yes/no flag.*

Sets the first to nothing (`undefined`) when the first item in the arguments is undefined, otherwise `bare(args[0])`, then returns whether the first is missing or `(first.type === "Literal" && (first.value === true || typeof first…`.

*Source: [eslint.ts:1922–1925](../../../../packages/vibestack/src/eslint.ts#L1922-L1925)*

### `atOnce(node, fn)`

Whether a call runs as soon as the function it is in does: its body, a statement of its body, or what that statement returns.

*Takes `node` and `fn`; returns yes/no flag.*

Sets the statement to whether the node's parent type is "ReturnStatement" or the node's parent type is `"ExpressionStateme…`, then returns whether the function's body is the node or `(Boolean(statement) && statement.parent?.type` is `"BlockStatement" &&…`.

*Source: [eslint.ts:1927–1930](../../../../packages/vibestack/src/eslint.ts#L1927-L1930)*

### `testsVisitors(context, root)`

What a test file may not do: compare a snapshot, mock the project's own code, skip a test or leave one unwritten, run on node:test.

*Takes `context` and `root` (text); returns `Visitors`.*

```mermaid
flowchart TD
    s1(["testsVisitors"])
    s2["Set vis"]
    s1 --> s2
    s3["Set vi spaces"]
    s2 --> s3
    s4["Set runners"]
    s3 --> s4
    s5["Set layers"]
    s4 --> s5
    s6["Set own imports"]
    s5 --> s6
    s7["workspaceNames(root)"]
    s6 --> s7
    s8["Set ownCode(specifier)"]
    s7 --> s8
    s9["Set runner(node, depth)"]
    s8 --> s9
    s10["Set isVi(node, depth)"]
    s9 --> s10
    s11["Set viMethod(callee)"]
    s10 --> s11
    s12["Set ownValue(node, depth)"]
    s11 --> s12
    s13["Set skipsAtOnce(node)"]
    s12 --> s13
    s14["service_impl"]
    s13 --> s14
```

- Sets the vis to `new Set(["vi", "vitest"])`.
- Sets the vi spaces to `new Set<string>()`.
- Sets the runners to `new Set<string>()`.
- Sets the layers to `new Set<string>()`.
- Sets the own imports to `new Set<string>()`.
- Calls `workspaceNames(root)` (The names of the packages of the workspace: what a test imports by one of them is the project's own code.).
- Helper **`ownCode(specifier)`** — Returns whether `ownModule(specifier, own)` and `!/(^|[\\/])test[\\/]/.test(relative(root, resolve(dirname(co…`.
- Helper **`runner(node, depth)`:**
  - Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Returns false if the at's type is not "Identifier".
  - Returns true if `RUNNERS.test(at.name)` or the runners already contains the at's name.
  - Sets the def to `variableOf(context.sourceCode, at)?.defs[0]`.
  - When the def's type is "Parameter" and `/Function/.test(def.node?.type)` and `def.node.params[0]` is the def's name:
    - Sets the call to the def's node parent.
    - Sets the chain to whether the call's type is "CallExpression" and `call.arguments.includes(def.node) ? calleeChain(…`.
    - Returns true if the chain exists and `((chain.root?.type === "Identifier" && layers.has(chain.root.name)) || (runner(chain.root, depth - 1) && chain.links.some((link) =…`.
  - Sets the bound to `constBinding(context, at)` when the depth exceeds 0, otherwise nothing (`undefined`).
  - Returns whether `Boolean(bound)` and `bound!.key === undefined` and `runner(calleeChain(bare(bound!.init)?.type …`.
- Helper **`isVi(node, depth)`:**
  - Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Returns whether the at's object type is "Identifier" and the vi spaces already contains the at's object name and `/^(?:vi|vitest)$/.tes…` if the at's type is "MemberExpression".
  - Returns false if the at's type is not "Identifier".
  - Sets the bound to nothing (`undefined`) when the vis already contains the at's name or the depth is at most 0, otherwise `constBinding(context, at)`.
  - Returns whether the vis already contains the at's name or `(bound?.key === undefined && Boolean(bound) && isVi(bound!.init, dept…`.
- Helper **`viMethod(callee)`:**
  - Calls `bare(callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Returns `isVi(at.object) ? memberPropName(at) : undefined` if the at's type is "MemberExpression".
  - Sets the bound to `constBinding(context, at)` when the at's type is "Identifier", otherwise nothing (`undefined`).
  - Returns whether the bound's key is not undefined and `isVi(bound.init) ? bound.key : undefined`.
- Helper **`ownValue(node, depth)`:**
  - Sets the at to the node's argument when the node's type is "AwaitExpression", otherwise `bare(node)`.
  - Branches on the at's type:
    When `"ImportExpression"`:
      - Delegates to `ownCode(at)`.
    When `"MemberExpression"`:
      - Delegates to `ownValue(at.object, depth)`.
    When `"LogicalExpression"`:
      - Returns whether `ownValue(at.left, depth)` or `ownValue(at.right, depth)`.
    When `"ConditionalExpression"`:
      - Returns whether `ownValue(at.consequent, depth)` or `ownValue(at.alternate, depth)`.
    When `"Identifier"`:
      - Returns true if the own imports already contains the at's name.
      - Sets the bound to `constBinding(context, at)` when the depth exceeds 0, otherwise nothing (`undefined`).
      - Returns whether `Boolean(bound)` and `ownValue(bound!.init, depth - 1)`.
    Default:
      - Returns false.
- Helper **`skipsAtOnce(node)`:**
  - Returns false if `!unconditional(node.arguments ?? [])`.
  - Sets the function to the node's parent.
  - While the function exists and `!FUNCTION.test(fn.type)`:
    - Updates the function to the function's parent.
  - Returns false if the function is missing or `!atOnce(node, fn)`.
  - Sets the parameter to `fn.params?.[0]`.
  - Calls `bare(node.callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Sets the named to whether `callee?.type === "Identifier" ? callee.name === "skip"` and the parameter's type is `"ObjectPa…`.
  - Returns whether `Boolean(named)` and the function's parent type is "CallExpression" and `fn.parent.arguments.includes(fn…`.
- **`ImportDeclaration(node)`:**
  - Sets the source to `node.source?.value`.
  - If the source is "node:test", calls `context.report({ node: node.source, message: NODE_TEST_MSG })`.
  - Walks through each specifier in `node.specifiers ?? []`:
    - Sets the imported to `specifier.imported?.name` (falling back to `specifier.imported?.value`).
    - If `TEST_LIBRARIES.test(source ?? "")` and it is not an ImportSpecifier, adds its local name to the vi spaces.
    - When `TEST_LIBRARIES.test(source ?? "")` and it is an ImportSpecifier:
      - If the imported is "vi" or the imported is "vitest", adds its local name to the vis.
      - If `RUNNERS.test(imported ?? "")`, adds its local name to the runners.
      - If the imported is "layer", adds its local name to the layers.
    - If `ownCode(node.source)`, adds its local name to the own imports.
- **`ImportExpression(node)`** — If `extractStaticString(node.source)` is "node:test", calls `context.report({ node: node.source, message: NODE_TEST_MSG })`.
- **`CallExpression(node)`:**
  - Calls `bare(node.callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Sets the name to `memberPropName(callee)` when the callee's type is "MemberExpression", otherwise nothing (`undefined`).
  - If the name exists and the snapshot matchers (`SNAPSHOT_MATCHERS`) already contains the name, calls `context.report({ node: callee.property, message: `No snapshots or screenshots: assert w…`.
  - Sets `[first]` to the node's arguments (falling back to an empty list).
  - Calls `viMethod(node.callee)`.
  - If `/^(?:mock|doMock|importMock)$/.test(method ?? "")` and `ownModule(first, own)`, calls `context.report({ node: first.type === "ImportExpression" ? first.source : first, messag…`.
  - If the method is "spyOn" and `ownValue(first)`, calls `context.report({ node: first, message: MOCK_MSG })`.
  - If `skipsAtOnce(node)`, calls `context.report({ node, message: SKIP_MSG })`.
  - Returns if the node's parent type is "CallExpression" and the node's parent callee is the node.
  - Calls `calleeChain(node.callee)` (The properties of a call's callee, root first, through the calls that make it: `it.skip.each([…])` gives it, skip, each.).
  - Returns if `!runner(chain.root)`.
  - Helper **`constant(link, value)`** — Returns whether the link's arguments length is 1 and `link.args[0].type` is "Literal" and `link.args[0].value` is the value.
  - Finds the entry in the chain's links whose name matches `"skip" || link.name === "todo" || (…`.
  - When the skipped exists:
    - Calls `context.report({ node: node.callee, message: skipped.name === "todo" ? TODO_MSG : SKIP_…`.
  - Otherwise:
    - If the node's arguments length is 1 and `extractStaticString(node.arguments[0])` is not undefined and `!chain.links.some((link) => link.args || /^(?:extend…`, calls `context.report({ node, message: TODO_MSG })`.

*Source: [eslint.ts:1932–2030](../../../../packages/vibestack/src/eslint.ts#L1932-L2030)*

### `nothing(node)`

Whether an expression is no value: `undefined`, `void 0`, `null` or `""`.

*Takes `node`; returns yes/no flag.*

Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.), then returns whether the at's type is "Identifier" and the at's name is "undefined" or `(at?.type` is `"Literal" && (at.…`.

*Source: [eslint.ts:2036–2039](../../../../packages/vibestack/src/eslint.ts#L2036-L2039)*

### `pipedInto(call)`

The stage a call is in a pipe of: what flows into it, `x` of `x.pipe(stage)` or of `pipe(x, stage)`.

*Takes `call`.*

Sets the pipe to the call's parent, returns nothing (`undefined`) if the pipe's type is not "CallExpression" or `!pipe.arguments.includes(call)`, calls `bare(pipe.callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.), and returns whether the callee's type is "MemberExpression" and `memberPropName(callee)` is `"pipe" ? callee.object …`.

*Source: [eslint.ts:2041–2046](../../../../packages/vibestack/src/eslint.ts#L2041-L2046)*

### `succeeded(context, fn)`

What a fallback function gives: `"dev"` of `() => Config.succeed("dev")`.

*Takes `context` and `fn`.*

Sets the body to `bare(fn.body)` when `/Function/.test(fn?.type ?? "")`, otherwise nothing (`undefined`), then returns whether the body's type is "CallExpression" and `/^(?:Config|Effect)\.succeed$/.test(dottedName(context…`.

*Source: [eslint.ts:2048–2051](../../../../packages/vibestack/src/eslint.ts#L2048-L2051)*

### `secretsVisitors(context)`

A known default for a secret read from the environment, and a secret that `import.meta.env` would compile into the page.

*Takes `context`; returns `Visitors`.*

- Calls `/(^|[\\/])test[\\/]|\.(?:test|spec)\.[^\\/]+$|(?:^|[\\/])(?:vitest|test)\.setup\.[^\\/]…`.
- Helper **`keyOf(member)`** — Returns `member.computed ? extractStaticString(member.property) : member.property?.name`.
- Helper **`keyName(property)`** — Returns whether `property.computed ? extractStaticString(property.key) : property.key?.type` is `"Identifie…`.
- Helper **`metaPart(node, depth)`:**
  - Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Returns "meta" if the at's type is "MetaProperty".
  - Returns whether `metaPart(at.object, depth)` is "meta" and `keyOf(at)` is `"env" ? "env" : undefined` if the at's type is "MemberExpression".
  - Returns `at.properties.some((property: any) => property.type === "SpreadElement" && metaPart(prope…` if the at's type is "ObjectExpression".
  - Sets the bound to `constBinding(context, at)` when the depth exceeds 0, otherwise nothing (`undefined`).
  - Sets the base to whether the bound exists and `metaPart(bound.init, depth - 1)`.
  - Returns whether `bound?.key === undefined ? base : base === "meta"` and the bound's key is `"env" ? "env" : undefi…`.
- Helper **`patternPart(pattern)`:**
  - Sets the parent to the pattern's parent.
  - If the parent's type is "VariableDeclarator" and the parent's ID is the pattern, delegates to `metaPart(parent.init)`.
  - Returns `metaPart(parent.right)` (falling back to `patternPart(parent)`) when the parent's type is "AssignmentPattern" and the parent's left is the pattern, otherwise returns whether the parent's type is "Property" and the parent's value is the pattern and the parent's parent type is `"Objec…`.
- Helper **`envObject(node, depth)`:**
  - Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Returns keyOf(at) === "env if the at's type is "MemberExpression".
  - Returns false if the at's type is not "Identifier".
  - Returns true if the at's name is "env".
  - Sets the bound to `constBinding(context, at)` when the depth exceeds 0, otherwise nothing (`undefined`).
  - Returns whether `Boolean(bound)` and `(bound!.key === undefined ? envObject(bound!.init, depth - 1) : bound!.…`.
- Helper **`envSecret(node, depth, except)`:**
  - Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - If the at's type is "CallExpression" and the at's arguments is empty and the at's callee type is "MemberExpression" and `SAME_TEXT.test(memberPropName(at.ca…`, delegates to `envSecret(at.callee.object, depth)`.
  - Returns `envSecret(at.left, depth)` (falling back to `envSecret(at.right, depth)`) if the at's type is "LogicalExpression" and the at's operator is "??" or the at's operator is "||".
  - Sets the name to `keyOf(at)` when the at's type is "MemberExpression" and `envObject(at.object)`, otherwise nothing (`undefined`).
  - Returns `SECRET_NAME.test(name) ? name : undefined` if the name is present.
  - Sets the def to `variableOf(context.sourceCode, at)?.defs[0]` when the at's type is "Identifier", otherwise nothing (`undefined`).
  - Returns whether the depth exceeds `0 ? envSecret(def.name.parent.right, depth - 1) : undefined` if the def's type is "Parameter" and the def's name parent type is "AssignmentPattern" and the def's name parent left is the def's name.
  - Sets the bound to `constBinding(context, at, except)` when the depth exceeds 0, otherwise nothing (`undefined`).
  - Returns nothing (`undefined`) when the bound is missing or `bound.defaulted`, otherwise returns whether the bound's key is `undefined ? envSecret(bound.init, depth - 1) : envObject(bound.init)` and `SEC…`.
- Helper **`tested(test, except)`:**
  - Calls `bare(test)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - When the at's type is "UnaryExpression" and `at.operator === "!"`:
    - Calls `tested(at.argument, except)`.
    - Returns whether the inner exists and `{ name: inner.name, set: !inner.set }`.
  - When the at's type is "BinaryExpression" and `/^[!=]==?$/.test(at.operator)`:
    - Sets the side to the at's left when `nothing(at.right)`, otherwise `nothing(at.left) ? at.right : undefined`.
    - Sets the name to whether the side exists and `envSecret(side, 3, except)`.
    - Returns whether `name === undefined ? undefined : { name, set: at.operator.startsWith("!") }`.
  - Calls `envSecret(at, 3, except)`.
  - Returns whether the name is `undefined ? undefined : { name, set: true }`.
- Helper **`noDefault(name, fallback)`:**
  - Returns if the in test exists or the name is missing.
  - Calls `bare(fallback)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - For let depth = 0; depth < 4; depth++:
    - When the value's type is "Identifier":
      - Calls `constBinding(context, value)` (The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from.).
      - Updates the value to whether the bound's key is `undefined ? bare(bound?.init) : undefined`.
    - Otherwise:
      - When the value's type is "CallExpression" and `/^(?:Redacted\.make|Secret\.fromString|Config\.succeed|Effect\.succeed)$/.test(dottedName(context, valu…`:
        - Updates the value to `bare(value.arguments[0])`.
      - Otherwise:
        - Exits the loop.
  - If the value's type is "Literal" and the value's value is a string and the value's value is not "" or `(value?.type` is `"TemplateLiteral" && value.quasis.…`, calls `context.report({ node: fallback, message: `No default for ${name}: a missing secret fai…`.
- Helper **`configSecret(node)`:**
  - Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Sets the callee to `bare(at.callee)` when the at's type is "CallExpression", otherwise nothing (`undefined`).
  - If the callee's type is "MemberExpression" and `memberPropName(callee)` is "pipe", delegates to `configSecret(callee.object)`.
  - Sets the name to `/^Config\.\w+$/.test(dottedName(context, callee) ?? "") ? extractStaticString(at.ar…`.
  - Returns whether the name is set and `SECRET_NAME.test(name) ? name : undefined`.
- Helper **`vite(name)`** — Returns whether the name is a string and `/^VITE_/.test(name)` and `SECRET_NAME.test(name)`.
- **`MemberExpression(node)`** — If `vite(keyOf(node))` and `metaPart(node.object)` is "env", calls `context.report({ node: node.property, message: VITE_SECRET_MSG })`.
- **`ObjectPattern(node)`:**
  - When `patternPart(node)` is "env":
    - Walks through each property in the node's properties:
      - If it is a Property and `vite(keyName(property))`, calls `context.report({ node: property.key, message: VITE_SECRET_MSG })`.
- **`LogicalExpression(node)`** — If the node's operator is "??" or the node's operator is "||", calls `noDefault(envSecret(node.left), node.right)`.
- **`AssignmentExpression(node)`** — If `node.operator === "??="` or `node.operator === "||="`, calls `noDefault(envSecret(node.left, 3, node.left), node.right)`.
- **`IfStatement(node)`:**
  - Sets the only to whether the node's consequent type is "BlockStatement" and the node's consequent body length is `1 ? n…`.
  - Sets the assigned to `bare(only.expression)` when the only's type is "ExpressionStatement", otherwise nothing (`undefined`).
  - Returns if the assigned's type is not "AssignmentExpression" or `assigned.operator !== "="` or `node.alternate`.
  - Calls `tested(node.test, assigned.left)`.
  - If the test exists and the test's set is missing and `envSecret(assigned.left, 3, assigned.left)` is the test's name, calls `noDefault(test.name, assigned.right)`.
- **`ConditionalExpression(node)`** — Calls `tested(node.test)`, then if the test exists and `envSecret(test.set ? node.consequent : node.alternate)` is the test's name, calls `noDefault(test.name, test.set ? node.alternate : node.consequent)`.
- **`CallExpression(node)`:**
  - Calls `dottedName(context, node.callee)` (What a callee or a value is called where it comes from, through `const` aliases, destructuring and imports and without a leading globalThis, window or self: `const { log } = console` makes `log` console.log.).
  - Returns if the name is neither "Config.withDefault" nor "Config.orElse".
  - Sets `[first, second]` to the node's arguments.
  - Sets the fallback to the second (falling back to the first).
  - Calls `noDefault(configSecret(second ? first : pipedInto(node)), name === "Config.orElse" ? su…`.
- **`VariableDeclarator(node)`:**
  - Returns if the node's ID type is not "ObjectPattern" or `!envObject(node.init)`.
  - Walks through each property in the node's ID properties:
    - Sets the name to `keyName(property)` when it is a Property, otherwise nothing (`undefined`).
    - If its value type is "AssignmentPattern" and the name is a string and `SECRET_NAME.test(name)`, calls `noDefault(name, property.value.right)`.

*Source: [eslint.ts:2053–2167](../../../../packages/vibestack/src/eslint.ts#L2053-L2167)*

### `quietConsoleRead(read)`

Whether a read of `console` emits no call to it: a member read, which no-console judges, a type, or a test's spy, which silences or watches it.

*Takes `read`; returns yes/no flag.*

- Sets the at to the read.
- While the at's parent type is "TSQualifiedName" and the at's parent left is `…`:
  - Updates the at to the at's parent.
- Sets the parent to the at's parent.
- Returns parent?.type === "TSTypeQuery" || parent?.type === "TSTypeReference when the at is not the read, otherwise returns whether the parent's type is "MemberExpression" and the parent's object is the read or the parent's type is `"TSTy…`.

*Source: [eslint.ts:2172–2179](../../../../packages/vibestack/src/eslint.ts#L2172-L2179)*

### `globalPart(context, node, depth?)`

What an expression is of the global object: the global itself, its console, or neither, through `const` aliases, destructuring, `as`, `!` and Reflect.get.

*Takes `context`, `node`, and optional `depth` (number); returns "global" or "console".*

```mermaid
flowchart TD
    s1(["globalPart"])
    s2["bare(node)"]
    s1 --> s2
    s3["Set part(base, key)"]
    s2 --> s3
    s4{"the at's type is Identifier?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the at's type is MemberExpression?"}
    s4 --> s6
    s7["part(globalPart(context, at.object, depth),…"]
    s6 -- "Yes" --> s7
    s8["Set reflect"]
    s6 --> s8
    s9(["Return reflect ? part(globalPart(context, …"])
    s8 --> s9
```

- Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
- Helper **`part(base, key)`** — Returns whether `base !== "global" ? undefined : key === "console" ? "console" : GLOBAL_OBJECT.test(key ??…`.
- When the at's type is "Identifier":
  - Returns whether `GLOBAL_OBJECT.test(at.name) ? "global" : at.name` is `"console" ? "console" : undefined` if `isGlobal(context, at)`.
  - Sets the bound to `constBinding(context, at)` when the depth exceeds 0, otherwise nothing (`undefined`).
  - Returns whether the bound is missing or `bound.defaulted ? undefined : bound.key` is `undefined ? globalPart(context, bou…`.
- If the at's type is "MemberExpression", delegates to `part(globalPart(context, at.object, depth), memberPropName(at))`.
- Sets the reflect to whether the at's type is "CallExpression" and the at's callee type is "MemberExpression" and `at.calle…`.
- Returns `reflect ? part(globalPart(context, at.arguments[0], depth), extractStaticString(at.argume…`.

*Source: [eslint.ts:2181–2192](../../../../packages/vibestack/src/eslint.ts#L2181-L2192)*

### `stackImport(context, node)`

A library outside the stack loaded with `import()`, which no-restricted-imports does not read.

*Takes `context` and `node`.*

Calls `extractStaticString(node.source)`, sets the outside to nothing (`undefined`) when the source is missing, otherwise `STACK_IMPORT_PATTERNS.find((pattern) => new RegE…`, and if the outside exists, calls `context.report({ node: node.source, message: outside.message })`.

*Source: [eslint.ts:2220–2224](../../../../packages/vibestack/src/eslint.ts#L2220-L2224)*

### `sameCounts(a?, b?)`

Whether two ratchet maps allow the same counts for the same files.

*Takes optional `a` (map from text to number) and optional `b` (map from text to number); returns yes/no flag.*

Returns whether `Object.keys(a).length` is `Object.keys(b).length` and `Object.entries(a).every(([file, count]…`.

*Source: [eslint.ts:2230–2231](../../../../packages/vibestack/src/eslint.ts#L2230-L2231)*

### `createCodePlugin(root, settings)`

*Takes `root` (text) and `settings` (`CodeSettings`); returns `{ rules: { comments: { meta: { type: "problem"; schema: { type: string; properties: { jsdoc: { type: string; }; left: { type: string; additionalProperties: { type: string; minimum…`.*

```mermaid
flowchart TD
    s1(["createCodePlugin"])
    s2["canonicalPath(root)"]
    s1 --> s2
    s3["(() = { try { return loadConfig(canonicalRoot…"]
    s2 --> s3
    s4["directivesFor(specDir)"]
    s3 --> s4
    s5["Set withinFunction(node)"]
    s4 --> s5
    s6["Set documented(context)"]
    s5 --> s6
    s7["Set isDocComment(context, comment)"]
    s6 --> s7
    s8["Set left schema"]
    s7 --> s8
    s9["Set reportOptions(context, node, kind)"]
    s8 --> s9
    s10["Set reportIfExcess(context, node, found, kind)"]
    s9 --> s10
    s11["Set comments rule"]
    s10 --> s11
    s12["Set effects rule"]
    s11 --> s12
    s13["Set tests rule"]
    s12 --> s13
    s14["Set secrets rule"]
    s13 --> s14
    s15["Set text(node)"]
    s14 --> s15
    s16["Set hazards rule"]
    s15 --> s16
    s17(["Return { rules: { comments: commentsRule, …"])
    s16 --> s17
```

- Calls `canonicalPath(root)`.
- Calls `(() => { try { return loadConfig(canonicalRoot).spec.dir } catch { return "spec" } })()`.
- Calls `directivesFor(specDir)`.
- Helper **`withinFunction(node)`** — Returns whether `Boolean(node)` and `(/Function/.test(String(node?.type ?? "")) || withinFunction(node?.paren…`.
- Helper **`documented(context)`** — Calls `relativePosixPath(canonicalRoot, context.cwd, context.filename)`, then delegates to `Boolean(settings.uiPackage && rel?.startsWith(`${settings.uiPackage}/src/components/`) …`.
- Helper **`isDocComment(context, comment)`** — Returns whether `documented(context)` and the comment is a Block and `String(comment.value).startsWith("*") …`.
- Sets the left schema to a `"object"` record with `additionalProperties` and `minimum`.
- Helper **`reportOptions(context, node, kind)`:**
  - Sets the given to `context.options[0]`.
  - Returns if the given is missing.
  - Sets the jsdoc to whether the kind is "commented" and `Boolean(given.jsdoc)` is not `documented(context)`.
  - Returns if the jsdoc is missing and `sameCounts(given.left, settings[kind])`.
  - Calls `context.report({ node, message: `${context.id} takes its options from vibestackConfig's…`.
- Helper **`reportIfExcess(context, node, found, kind)`:**
  - Calls `reportOptions(context, node, kind)`.
  - Sets the limits to the entry for the kind in settings.
  - When the limits is missing or `Object.keys(limits).length` is 0:
    - Walks through each problem in the found:
      - Calls `context.report(problem)`.
    - Returns.
  - Calls `relativePosixPath(canonicalRoot, context.cwd, context.filename)`.
  - Sets the allowed to the entry for the direction in limits when the direction exists and `Object.hasOwn(limits, rel)`, otherwise 0.
  - When the found's length exceeds the allowed:
    - Walks through each problem in the found:
      - Calls `context.report(problem)`.
  - Otherwise:
    - If the direction exists and the allowed exceeds 0 and the found's length is below the allowed, calls `context.report({ node, message: found.length === 0 ? `Stale ${kind} ratchet (${allowed}…`.
- Sets the comments rule to an object containing `meta`, `schema`, `properties`, and `jsdoc`.
- Sets the effects rule to an object containing `meta`, `schema`, `properties`, and `left`.
- Sets the tests rule to an object containing `meta`, `schema`, and `create`.
- Sets the secrets rule to an object containing `meta`, `schema`, and `create`.
- Helper **`text(node)`** — Returns whether the node's type is "Literal" and `typeof node.value === "string" ? node.value : node?.type === …`.
- Sets the hazards rule to an object containing `meta` and `schema`.
- Returns an object containing `rules`, `comments`, `effects`, `tests`, and `secrets`.

*Source: [eslint.ts:2233–2354](../../../../packages/vibestack/src/eslint.ts#L2233-L2354)*

### `isRuntime(source)`

Whether an import names a copy of the machine runtime, under any extension it resolves by: the rules hold every spelling to them.

*Takes `source`; returns yes/no flag.*

Returns whether the source is a string and `/(?:^|\/)_machine(?:\.[cm]?[jt]s)?$/.test(source)`.

*Source: [eslint.ts:2357](../../../../packages/vibestack/src/eslint.ts#L2357)*

### `isGenerated(source)`

Whether an import is of a generated module, whose `Valid…` types are checks.

*Takes `source`; returns yes/no flag.*

Returns whether the source is a string and `/(?:^|\/)gen\/[^/]+$/.test(source)`.

*Source: [eslint.ts:2367](../../../../packages/vibestack/src/eslint.ts#L2367)*

### `packageOf(file)`

The directory of the package a file is in: the nearest above it with a package.json.

*Takes `file` (text); returns text.*

```mermaid
flowchart TD
    s1(["packageOf"])
    s2["dirname(file)"]
    s1 --> s2
    s3["packageOfCache.get(start)"]
    s2 --> s3
    s4{"the cached is present?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["For let dir = start; ; dir = dirname(dir)"]
    s4 --> s6
```

- Calls `dirname(file)`.
- Looks up the start in the package of cache.
- Returns the cached if the cached is present.
- For let dir = start; ; dir = dirname(dir):
  - When `existsSync(join(dir, "package.json"))` or the directory is `dirname(dir)`:
    - If the package of cache's size exceeds `10_000`, calls `packageOfCache.clear()`.
    - Saves the start in the package of cache.
    - Returns the directory.

*Source: [eslint.ts:2390–2401](../../../../packages/vibestack/src/eslint.ts#L2390-L2401)*

### `isPackageGenFile(base, cwd, filename)`

*Takes `base` (text), `cwd` (text), and `filename` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isPackageGenFile"])
    s2["relativePosixPath(base, cwd, filename)"]
    s1 --> s2
    s3{"the direction exists and /^(?:(?:apps/packa…?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"the filename is missing or filename === inp…?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["canonicalPath(resolve(cwd, filename))"]
    s5 --> s7
    s8["packageOf(fileAbs)"]
    s7 --> s8
    s9{"!existsSync(join(pkgDir, package.json))?"}
    s8 --> s9
    s10["Return false"]
    s9 -- "Yes" --> s10
    s11["toPosix(posix.relative(toPosix(pkgDir), toPos…"]
    s9 --> s11
    s12["pkgRel.startsWith(gen/)"]
    s11 --> s12
```

- Calls `relativePosixPath(base, cwd, filename)`.
- Returns true if the direction exists and `/^(?:(?:apps|packages)\/[^/]+\/)?gen\//.test(rel)`.
- Returns false if the filename is missing or `filename === "<input>"` or `filename === "<text>"`.
- Calls `canonicalPath(resolve(cwd, filename))`.
- Calls `packageOf(fileAbs)` (The directory of the package a file is in: the nearest above it with a package.json.).
- Returns false if `!existsSync(join(pkgDir, "package.json"))`.
- Calls `toPosix(posix.relative(toPosix(pkgDir), toPosix(fileAbs)))`.
- Delegates to `pkgRel.startsWith("gen/")`.

*Source: [eslint.ts:2403–2412](../../../../packages/vibestack/src/eslint.ts#L2403-L2412)*

### `createRuntimeTypeMatcher(checker, symbolNames)`

*Takes `checker` and `symbolNames` (set of text); returns function returning yes/no flag.*

```mermaid
flowchart TD
    s1(["createRuntimeTypeMatcher"])
    s2["Set memo"]
    s1 --> s2
    s3["Set visiting"]
    s2 --> s3
    s4["Set inspect(type, depth)"]
    s3 --> s4
    s5(["Return inspect"])
    s4 --> s5
```

- Sets the memo to `new Map<object, Map<number, boolean>>()`.
- Sets the visiting to `new Set<object>()`.
- Helper **`inspect(type, depth)`:**
  - Returns false if the type is missing or the type is not an object.
  - Calls `memo.get(type)?.get(depth)`.
  - Returns the cached if the cached is present.
  - Returns false if the visiting already contains the type.
  - Adds the type to the visiting.
  - Sets the found to false.
  - Runs with guaranteed cleanup:
    - When `type.isUnion?.()` or `type.isIntersection?.()`:
      - Updates the found to `(type.types ?? []).some((member: any) => inspect(member, de…`.
    - Otherwise:
      - Calls `type.getSymbol?.()`.
      - When the sym exists and `symbolNames.has(sym.getName())` and `(sym.declarations ?? []).some((d: any) => isRuntime(d.getSourceFile().fileName))`:
        - Updates the found to true.
      - Otherwise:
        - When `(type.getBaseTypes?.() ?? []).some((base: any) => inspect(base, depth))`:
          - Updates the found to true.
        - Otherwise:
          - When the depth exceeds 0:
            - Walks through each property in `checker.getPropertiesOfType(type) as any[]`:
              - When `inspect(checker.getTypeOfSymbol(property), depth - 1)`:
                - Updates the found to true.
                - Exits the loop.
            - When the found is missing:
              - Calls `type.getNumberIndexType?.()`.
              - Calls `type.getStringIndexType?.()`.
              - If the number index exists and `inspect(numIdx, depth - 1)` or the string index exists and `inspect(strIdx, depth - 1)`, updates the found to true.
    Always afterwards: removes the type from the visiting.
  - When the found exists or the visiting's size is 0:
    - Looks up the type in the memo.
    - When the by depth is missing:
      - Updates the by depth to `new Map()`.
      - Saves the type in the memo.
    - Saves the depth in the by depth.
  - Returns the found.
- Returns the inspect.

*Source: [eslint.ts:2418–2462](../../../../packages/vibestack/src/eslint.ts#L2418-L2462)*

### `writtenDefinite(sourceCode, node)`

Whether a declaration marked definite has the `!` written before its type, as a parser that marks a loop's binding definite, VibeLang's `for try`, does not.

*Takes `sourceCode` and `node`; returns yes/no flag.*

Sets the annotation to the node's type annotation (falling back to `node.id?.typeAnnotation`), then returns whether the annotation is present and the annotation is set and `sourceCode.getTokenBefore(annotation)?…`.

*Source: [eslint.ts:2474–2477](../../../../packages/vibestack/src/eslint.ts#L2474-L2477)*

### `underLooseCasts(node)`

The value under casts to unknown or any, which pass a value through to a type it does not fit.

*Takes `node`.*

- Sets the inner to the node.
- While `(inner?.type === "TSAsExpression" || inner?.type === "TSTyp…`:
  - Updates the inner to the inner's expression.
- Returns the inner.

*Source: [eslint.ts:2483–2487](../../../../packages/vibestack/src/eslint.ts#L2483-L2487)*

### `fieldsCastHides(checker, literal, target, spreads)`

The required fields a cast of an object literal hides: those the closest member of the target type needs and the literal lacks. None when the literal fits a member, is empty, or either side is any, unknown or not an object.

*Takes `checker`, `literal`, `target`, and `spreads` (list of any value); returns list of text.*

```mermaid
flowchart TD
    s1(["fieldsCastHides"])
    s2{"literal.isUnion?.()?"}
    s1 --> s2
    s3["Return [...new Set((literal.types as any[])…"]
    s2 -- "Yes" --> s3
    s4["Set loose"]
    s2 --> s4
    s5["Set nullish"]
    s4 --> s5
    s6{"literal.flags & loose or spreads.some((spre…?"}
    s5 --> s6
    s7["Return []"]
    s6 -- "Yes" --> s7
    s8["Filters (target.isUnion?.() ? target.types : …"]
    s6 --> s8
    s9["Set fewest"]
    s8 --> s9
    s10["For each member in members"]
    s9 --> s10
    s11(["Return fewest ?? []"])
    s10 --> s11
```

- Returns `[...new Set((literal.types as any[]).flatMap((part) => fieldsCastHides(checker, part, tar…` if `literal.isUnion?.()`.
- Sets the loose to `checker.getAnyType().flags | checker.getUnknownType().flags`.
- Sets the nullish to `checker.getNullType().flags | checker.getUndefinedType().flags`.
- Returns an empty list if `literal.flags & loose` or `spreads.some((spread) => (spread.flags & loose) || spread.isTypeParameter?.())`.
- Filters `(target.isUnion?.() ? target.types : [target])` to items `(member: any) => !(member.flags & nullish)`.
- Sets the fewest to nothing (`undefined`).
- Walks through each member in the members:
  - Returns an empty list if `member.flags & loose` or `member.isTypeParameter?.()`.
  - Transforms each item of `(checker.getPropertiesOfType(member) as any[])
      .filter((field) => !(field.flags & OPTIONAL_FIELD) && !String(field.escapedName).startsWith("__") && !checker.getPropertyOfType(literal, field.getName()))`.
  - Returns an empty list if the missing is empty.
  - If the fewest is missing or the missing's length is below the fewest's length, updates the fewest to the missing.
- Returns the fewest (falling back to an empty list).

*Source: [eslint.ts:2490–2506](../../../../packages/vibestack/src/eslint.ts#L2490-L2506)*

### `hiddenFields(checker, map, node, target, prefix, depth)`

The required fields, by their path from the cast value, that an object literal, the literals of an array or the literals nested in one lack against the type each is cast to.

*Takes `checker`, `map`, `node`, `target`, `prefix` (text), and `depth` (number); returns list of text.*

```mermaid
flowchart TD
    s1(["hiddenFields"])
    s2["underLooseCasts(node)"]
    s1 --> s2
    s3["Set nullish"]
    s2 --> s3
    s4["Set present"]
    s3 --> s4
    s5["Set type"]
    s4 --> s5
    s6{"the depth exceeds 4?"}
    s5 --> s6
    s7["Return []"]
    s6 -- "Yes" --> s7
    s8{"the value's type is ArrayExpression?"}
    s6 --> s8
    s9["checker.isTupleType(type)"]
    s8 -- "Yes" --> s9
    s10{"the value's type is not ObjectExpression or…?"}
    s8 --> s10
    s11["Return []"]
    s10 -- "Yes" --> s11
    s12["Maps each item of value.properties.filter((p:…"]
    s10 --> s12
    s13["fieldsCastHides(checker, checker.getTypeAtLoc…"]
    s12 --> s13
    s14{"the missing is non-empty?"}
    s13 --> s14
    s15["Maps each item of missing ((field) = ${pref…"]
    s14 -- "Yes" --> s15
    s16["(value.properties as any[]).flatMap((property…"]
    s14 --> s16
```

- Calls `underLooseCasts(node)` (The value under casts to unknown or any, which pass a value through to a type it does not fit.).
- Sets the nullish to `checker.getNullType().flags | checker.getUndefinedType().flags`.
- Sets the present to `target.isUnion?.() ? (target.types as any[]).filter((member) => !(member.flags & nu…`.
- Sets the type to the first item in the present when the present's length is 1, otherwise the target.
- Returns an empty list if the depth exceeds 4.
- When the value's type is "ArrayExpression":
  - Calls `checker.isTupleType(type)`.
  - Returns an empty list if the tuple is missing and the type is not an array type.
  - Calls `checker.getTypeArguments(type)`.
  - Returns `[...new Set((value.elements as any[]).flatMap((item, index) => { const of = tuple ? check…`.
- Returns an empty list if the value's type is not "ObjectExpression" or the value's properties is empty or the map does not contain the value.
- Transforms each item of `value.properties.filter((p: any) => p.type === "SpreadElement" && map.has(p.argument))`.
- Calls `fieldsCastHides(checker, checker.getTypeAtLocation(map.get(value)), type, spreads)` (The required fields a cast of an object literal hides: those the closest member of the target type needs and the literal lacks. None when the literal fits a member, is empty, or either side is any, unknown or not an object.).
- If the missing is non-empty, transforms each item of the missing.
- Delegates to `(value.properties as any[]).flatMap((property) => { const key = property.type !== "Prop…`.

*Source: [eslint.ts:2509–2533](../../../../packages/vibestack/src/eslint.ts#L2509-L2533)*

### `dropsNullish(checker, from, target, member?)`

Whether a cast drops null or undefined from a value that may hold one, as a `!` does, without a check: the value, less null and undefined, already fits the target. A target that may itself hold undefined, a type parameter left open, passes only when `member` says the value is not a collection read or is one its collection was checked for.

*Takes `checker`, `from`, `target`, and optional `member` (yes/no flag); returns yes/no flag.*

- Sets the loose to `checker.getAnyType().flags | checker.getUnknownType().flags`.
- Sets the nullish to `checker.getNullType().flags | checker.getUndefinedType().flags | checker.getVoidTyp…`.
- Helper **`members(type)`** — Returns `type.isUnion?.() ? type.types : [type]`.
- Helper **`open(member)`:**
  - Returns false if `!member.isTypeParameter?.()` and `!(member.objectType && member.indexType)` and `!(member.checkType && member.extendsType)`.
  - Calls `checker.getBaseConstraintOfType(member)`.
  - Returns `!constraint || (constraint.flags & loose) !== 0 || members(constraint).some((part) => par…`.
- Returns false if `from.flags & loose` or `members(target).some((part) => (part.flags & (loose | nullish)) || (member && open(part)))`.
- Sets `[absent, present]` to `[members(from).filter((member) => member.flags & nullish), members(from).filter((me…`.
- Returns whether the absent is non-empty and the present is non-empty and `checker.isTypeAssignableTo(checker.getNonNulla…`.

*Source: [eslint.ts:2540–2552](../../../../packages/vibestack/src/eslint.ts#L2540-L2552)*

### `collectionRead(value)`

The callee of a value that reads one item from a collection, `c.get(k)`, `c.at(i)`, `c.pop()`, `c.shift()`, `c.find(f)` or `c.findLast(f)`.

*Takes `value`.*

Sets the callee to the value's callee when the value's type is "CallExpression", otherwise nothing (`undefined`), then returns whether the callee's type is "MemberExpression" and the callee's computed is missing and `COLLECTION_READS.has(callee.pr…`.

*Source: [eslint.ts:2557–2560](../../../../packages/vibestack/src/eslint.ts#L2557-L2560)*

### `membershipChecked(sourceCode, node, value)`

Whether a collection read is checked where it is made: `c.get(k)` where `c.has(k)` holds, or `c.pop()`, `c.shift()`, `c.at(0)` or `c.at(-1)` where `c.length` is above zero. It holds on the branch of an `if`, a `?:`, an `&&` or an `||` whose test implies it, in the body of a `while` or `for` whose test does, or after an earlier `if` whose test implies it does not and whose branch leaves with return, throw, continue or break, or fills the collection with `c.set(k, …)` or `c.push(…)`, when no code that runs between takes from that collection: a delete, clear, pop, shift or splice of it or a length set on it, there or in a function called there, and not in a string, a comment or a function only kept for later.

*Takes `sourceCode`, `node`, and `value`; returns yes/no flag.*

```mermaid
flowchart TD
    s1(["membershipChecked"])
    s2["collectionRead(value)"]
    s1 --> s2
    s3["Set squash(text)"]
    s2 --> s3
    s4["Set [name, args]"]
    s3 --> s4
    s5["Set keyed"]
    s4 --> s5
    s6["Set end"]
    s5 --> s6
    s7{"the keyed is missing and the end is missing?"}
    s6 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9["squash(sourceCode.getText(callee.object))"]
    s7 --> s9
    s10["Set same(at)"]
    s9 --> s10
    s11["Set call(at, method)"]
    s10 --> s11
    s12["Set length(at)"]
    s11 --> s12
    s13["Set zero"]
    s12 --> s13
    s14["Set polarity(test)"]
    s13 --> s14
    s15["Set says(test, outcome)"]
    s14 --> s15
    s16["Set takes(from)"]
    s15 --> s16
    s17["Set fills(statement)"]
    s16 --> s17
    s18["Set leaves(statement)"]
    s17 --> s18
    s19["For let at = node, parent = node.…; parent; a…"]
    s18 --> s19
    s20(["Return false"])
    s19 --> s20
```

- Calls `collectionRead(value)` (The callee of a value that reads one item from a collection, `c.get(k)`, `c.at(i)`, `c.pop()`, `c.shift()`, `c.find(f)` or `c.findLast(f)`.).
- Helper **`squash(text)`** — Delegates to `text.replace(/\s+/g, "")`.
- Sets `[name, args]` to `[callee?.property.name, (value?.arguments ?? []).map((arg: any) => squash(sourceCod…`.
- Sets the keyed to whether the name is "get" and the arguments' length is 1.
- Sets the end to whether the name is "pop" or the name is "shift" and the arguments is empty or the name is "at" and `(args…`.
- Returns false if the keyed is missing and the end is missing.
- Calls `squash(sourceCode.getText(callee.object))`.
- Helper **`same(at)`** — Returns whether `squash(sourceCode.getText(at))` is the object.
- Helper **`call(at, method)`** — Returns whether the at's type is "CallExpression" and the at's callee type is "MemberExpression" and `!at.callee.comp…`.
- Helper **`length(at)`** — Returns whether the at's type is "MemberExpression" and the at's computed is missing and the at's property name is "length" and `same(…`.
- Sets the zero (`ZERO`) to `{ ">": [0, true], "!==": [0, true], "!=": [0, true], ">=": [1, true], "===": [0, fa…`.
- Helper **`polarity(test)`:**
  - Returns whether `call(test, /^has$/)` and the test's arguments length is 1 and `squash(sourceCode.getText(test.argu…` if the keyed exists.
  - Returns true if `length(test)`.
  - Sets `[bound, above]` to whether the test is a BinaryExpression and `length(test.left)` and the test's right type is `"Liter…`.
  - Returns whether the bound is set and the test's right value is `bound ? above : undefined`.
- Helper **`says(test, outcome)`:**
  - If the test is a TSNonNullExpression or the test is a TSAsExpression or the test is a ChainExpression, delegates to `says(test.expression, outcome)`.
  - If the test is an UnaryExpression and `test.operator === "!"`, delegates to `says(test.argument, !outcome)`.
  - When the test is a LogicalExpression and the test's operator is "&&" or the test's operator is "||":
    - Sets `[left, right]` to `[says(test.left, outcome), says(test.right, outcome)]`.
    - Returns whether `outcome === (test.operator === "&&") ? left` (falling back to whether `right : left` is `right ? left : undefined`).
  - Sets the literal to whether the test is a BinaryExpression and `/^[!=]==?$/.test(test.operator) ? [test.left, t…`.
  - When the literal is at least 0:
    - Sets `[side, other]` to `[test.left, test.right]` when the literal is 0, otherwise `[test.right, test.left]`.
    - Delegates to `says(other, outcome === test.operator.startsWith("=") ? side.value : !side.value)`.
  - Calls `polarity(test)`.
  - Returns whether `at === undefined ? undefined : outcome === at`.
- Helper **`takes(from)`:**
  - Sets the to to `node.range[0]`.
  - Sets the methods to `/^(?:delete|clear)$/` when the keyed exists, otherwise `/^(?:pop|shift|splice)$/`.
  - Helper **`inside(at)`** — Returns whether the at exists and the at's type is a string and `at.range[1]` exceeds the from and `at.range[0]` is below the to.
  - Helper **`children(at)`** — Filters `(sourceCode.visitorKeys[at.type] ?? []).flatMap((key: string) => [at[key]].flat())` to items `inside`.
  - Sets the called to `new Set<string>()`.
  - Helper **`collect(at)`** — If the at is a CallExpression and the at's callee type is "Identifier" and `at.range[0]` is at least the from, adds the at's callee name to the called, then calls `children(at).forEach(collect)`.
  - Calls `collect(sourceCode.ast)`.
  - Helper **`runs(fn)`** — Returns whether `fn.range[0]` is below the from or `((fn.parent?.type === "CallExpression" || fn.parent?.type === "NewE…`.
  - Helper **`visit(at)`:**
    - Returns false if `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(at.type)` and `!runs(at)`.
    - Returns true if `at.range[0]` is at least the from and `(call(at, methods) || (!keyed && (at.type === "AssignmentExpression" ? length(at.left) : at.type === "UpdateExpressi…`.
    - Checks whether any item in `children(at)` `visit`.
  - Delegates to `visit(sourceCode.ast)`.
- Helper **`fills(statement)`** — Returns whether `statement?.type === "BlockStatement" ? statement.body.some(fills) : statement?.type === "…`.
- Helper **`leaves(statement)`** — Returns whether `/^(?:Return|Throw|Continue|Break)Statement$/.test(statement?.type ?? "")` or `(statement?.t…`.
- For let at = node, parent = node.…; parent; at = parent, parent = parent.…:
  - Sets the loop to whether the parent is a WhileStatement or the parent is a ForStatement and the at is `pare…`.
  - Sets the test to the parent's test when the loop exists, otherwise whether the parent is an IfStatement or the parent's type is `"ConditionalE…`.
  - Sets the outcome to true when the loop exists, otherwise whether the parent's type is `"LogicalExpression" ? { "&&": true, "||": false }[par…`.
  - Returns true if the test exists and the test is not the at and the outcome is present and `says(test, outcome)` is true and `!takes(test.range[1])`.
  - Returns false if `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(parent.type)`.
  - Sets the body to the parent's body when the parent is a BlockStatement or the parent is a Program, otherwise `paren…`.
  - Returns true if `body?.slice(0, body.indexOf(at)).some((statement: any) => statement.type === "IfStatement" && says(statement.test, false) === true && (leav…`.
- Returns false.

*Source: [eslint.ts:2570–2632](../../../../packages/vibestack/src/eslint.ts#L2570-L2632)*

### `checkedOutside(sourceCode, node, value)`

Whether a value cast inside a callback was checked by a condition around the callback: `if (x !== undefined) run(() => x as T)`.

*Takes `sourceCode`, `node`, and `value`; returns yes/no flag.*

```mermaid
flowchart TD
    s1(["checkedOutside"])
    s2["sourceCode.getText(value)"]
    s1 --> s2
    s3["Set mentions"]
    s2 --> s3
    s4["Set inner"]
    s3 --> s4
    s5["For let at = node.parent; at; at = at.parent"]
    s4 --> s5
    s6(["Return false"])
    s5 --> s6
```

- Calls `sourceCode.getText(value)`.
- Sets the mentions to `new RegExp(`(?:^|[^\\w$.])${text.replace(/[$()*+.?[\\\]^{|}]/g, "\\$&")}(?![\\w$])`)`.
- Sets the inner to false.
- For let at = node.parent; at; at = at.parent:
  - When `/^(?:Arrow)?Function(?:Expression|Declaration)$/.test(at.type)`:
    - Returns false if the inner exists and the at is a FunctionDeclaration.
    - Updates the inner to true.
    - Skips to the next iteration.
  - When the inner exists:
    - Sets the test to the at's test when the at is an IfStatement or the at is a ConditionalExpression, otherwise `at.typ…`.
    - Returns true if the test exists and `mentions.test(sourceCode.getText(test))`.
- Returns false.

*Source: [eslint.ts:2635–2646](../../../../packages/vibestack/src/eslint.ts#L2635-L2646)*

### `reportCast(context, node)`

Reports a cast that hides what a value lacks: null or undefined it may hold, dropped without a check, or a required field an object literal does not have. A cast to a proof, a checked value or a secret is machine/casts' to answer.

*Takes `context` and `node`.*

```mermaid
flowchart TD
    s1(["reportCast"])
    s2["Set services"]
    s1 --> s2
    s3["services?.program?.getTypeChecker()"]
    s2 --> s3
    s4["Set map"]
    s3 --> s4
    s5["Set target"]
    s4 --> s5
    s6{"the checker is missing or !map?.has(target)…?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["context.sourceCode.getText(target)"]
    s6 --> s8
    s9{"the written is const?"}
    s8 --> s9
    s10["Return void"]
    s9 -- "Yes" --> s10
    s11["underLooseCasts(node.expression)"]
    s9 --> s11
    s12["checker.getTypeFromTypeNode(map.get(target))"]
    s11 --> s12
    s13["Set from"]
    s12 --> s13
    s14{"the from exists and dropsNullish(checker, f…?"}
    s13 --> s14
    s15["Handle branch"]
    s14 -- "Yes" --> s15
    s16{"/\bSecret[A-Z0-9_]/.test(written) or [RUNTI…?"}
    s14 --> s16
    s17["Return void"]
    s16 -- "Yes" --> s17
    s18{"the map already contains the value and chec…?"}
    s16 --> s18
    s19["Return void"]
    s18 -- "Yes" --> s19
    s20["hiddenFields(checker, map, value, targetType,…"]
    s18 --> s20
    s21{"the missing is empty?"}
    s20 --> s21
    s22["Return void"]
    s21 -- "Yes" --> s22
    s23["Set named"]
    s21 --> s23
    s24["context.report({ node, message: This cast to …"]
    s23 --> s24
```

- Sets the services to the context's source code parser services.
- Calls `services?.program?.getTypeChecker()`.
- Sets the map to `services?.esTreeNodeToTSNodeMap`.
- Sets the target to the node's type annotation.
- Returns if the checker is missing or `!map?.has(target)` or `LOOSE_CAST.test(target.type)`.
- Calls `context.sourceCode.getText(target)`.
- Returns if the written is "const".
- Calls `underLooseCasts(node.expression)` (The value under casts to unknown or any, which pass a value through to a type it does not fit.).
- Calls `checker.getTypeFromTypeNode(map.get(target))`.
- Sets the from to `checker.getTypeAtLocation(map.get(value))` when the map already contains the value, otherwise nothing (`undefined`).
- When the from exists and `dropsNullish(checker, from, targetType, !collectionRead(value) || membershipChecked(context.sourceCode, node, value))`:
  - Sets the remedy to `checkedOutside(context.sourceCode, node, value) ? "the check around the callback do…`.
  - Calls `context.report({ node, message: `This cast to ${written} claims the value is there with…`.
  - Returns.
- Returns if `/\bSecret[A-Z0-9_]/.test(written)` or `[RUNTIME_BRAND_SYMBOLS, RUNTIME_CHECKED_SYMBOLS, RUNTIME_SECRET_SYMBOLS].some((symbols) => createRunti…`.
- Returns if the map already contains the value and `checker.isTypeAssignableTo(checker.getTypeAtLocation(map.get(value)), targetType)`.
- Calls `hiddenFields(checker, map, value, targetType, "", 0)` (The required fields, by their path from the cast value, that an object literal, the literals of an array or the literals nested in one lack against the type each is cast to.).
- Returns if the missing is empty.
- Sets the named to the first item in the missing when the missing's length is 1, otherwise ``${missing.slice(0, -1).join(", ")} and ${missi…`.
- Calls `context.report({ node, message: `This cast to ${written} hides that the object has no $…`.

*Source: [eslint.ts:2649–2675](../../../../packages/vibestack/src/eslint.ts#L2649-L2675)*

### `isRequireRuntime(node)`

*Takes `node`; returns yes/no flag.*

Returns whether the node's type is "CallExpression" and the node's optional is missing and the node's callee type is `"Identifier" &…`.

*Source: [eslint.ts:2677–2683](../../../../packages/vibestack/src/eslint.ts#L2677-L2683)*

### `runtimeImportNamed(node, name)`

*Takes `node` and `name` (text).*

Returns `isRuntime(node.source?.value) && (node.specifiers ?? []).find((specifier: any) => specifi…`.

*Source: [eslint.ts:2685–2686](../../../../packages/vibestack/src/eslint.ts#L2685-L2686)*

### `runtimeImportNamespaces(node)`

*Takes `node`; returns list of text.*

Returns `isRuntime(node.source?.value) ? (node.specifiers ?? []).filter((specifier: any) => specif…`.

*Source: [eslint.ts:2688–2690](../../../../packages/vibestack/src/eslint.ts#L2688-L2690)*

### `createMachineOnlyRule(canonicalRoot, what, where, message)`

*Takes `canonicalRoot` (optional text), `what` (text), `where` (function returning yes/no flag), and `message` (text); returns `{ meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?: undefined; ImportE…`.*

- **`create(context)`:**
  - Sets the base to the canonical root (falling back to `canonicalPath(context.cwd)`).
  - Returns an empty object if `where(base, context.cwd, context.filename)`.
  - Sets the spaces to `new Set<string>()`.
  - **`ImportDeclaration(node)`:**
    - Calls `runtimeImportNamed(node, what)`.
    - If the named exists, calls `context.report({ node: named, message })`.
    - Walks through each name in `runtimeImportNamespaces(node)`:
      - Adds the name to the spaces.
  - **`ExportNamedDeclaration(node)`:**
    - Returns if the node's source value is not a runtime.
    - Walks through each specifier in `node.specifiers ?? []`:
      - If it is an ExportSpecifier and `(specifier.local?.name ?? specifier.local?.value)` is the what, calls `context.report({ node: specifier, message })`.
  - **`ExportAllDeclaration(node)`** — If the node's source value is a runtime, calls `context.report({ node, message })`.
  - **`ImportExpression(node)`** — If `isRuntime(extractStaticString(node.source))`, calls `context.report({ node, message })`.
  - **`CallExpression(node)`** — If the node is a require runtime, calls `context.report({ node, message })`.
  - **`VariableDeclarator(node)`:**
    - Returns if the node's init type is not "Identifier" or the spaces does not contain the node's init name.
    - When the node's ID type is "Identifier":
      - Adds the node's ID name to the spaces.
      - Returns.
    - Returns if the node's ID type is not "ObjectPattern".
    - Walks through each property in `node.id.properties ?? []`:
      - Sets the key to whether `prop.type === "Property" ? (prop.computed ? (prop.key?.type === "Literal" ? String(…`.
      - If the key is the what, calls `context.report({ node: prop, message })`.
  - **`MemberExpression(node)`** — If the node's object type is "Identifier" and the spaces already contains the node's object name and `memberPropName(node)` is the what, calls `context.report({ node, message })`.

*Source: [eslint.ts:2692–2738](../../../../packages/vibestack/src/eslint.ts#L2692-L2738)*

### `importedName(def)`

What a name imported from Effect or node:console is called where it comes from: `import { log } from "effect/Effect"` makes `log` Effect.log, `import * as C from "node:console"` makes `C` console.

*Takes `def`; returns optional text.*

- Sets the source to `def.parent?.source?.value` when the def's type is "ImportBinding", otherwise nothing (`undefined`).
- Sets the module to "" when the source is "effect", otherwise `/^(?:node:)?console$/.test(source ?? "") ? "console" : /…`.
- Returns nothing (`undefined`) if the module is missing.
- Sets the imported to whether the def's node type is `"ImportSpecifier" ? def.node.imported?.name` (falling back to `def.node.imported?…`).
- Returns whether the imported is `undefined ? module` or `undefined : module ? `${module}.${imported}` : imported`.

*Source: [eslint.ts:2741–2747](../../../../packages/vibestack/src/eslint.ts#L2741-L2747)*

### `dottedName(context, node, seen?)`

What a callee or a value is called where it comes from, through `const` aliases, destructuring and imports and without a leading globalThis, window or self: `const { log } = console` makes `log` console.log.

*Takes `context`, `node`, and optional `seen` (set of any value); returns optional text.*

```mermaid
flowchart TD
    s1(["dottedName"])
    s2["bare(node)"]
    s1 --> s2
    s3{"the at's type is Identifier?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Set object"]
    s3 --> s5
    s6["Set property"]
    s5 --> s6
    s7(["Return property && (/^(?:globalThis/window…"])
    s6 --> s7
```

- Calls `bare(node)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
- When the at's type is "Identifier":
  - Sets the def to `variableOf(context.sourceCode, at)?.defs[0]`.
  - Calls `importedName(def)` (What a name imported from Effect or node:console is called where it comes from: `import { log } from "effect/Effect"` makes `log` Effect.log, `import * as C from "node:console"` makes `C` console.).
  - Returns the imported if the imported exists.
  - Sets the declarator to whether the def's type is "Variable" and the def's node parent kind is "const" and `def.node.init` and `!…`.
  - Returns the at's name if the declarator is missing.
  - Adds the declarator to the seen.
  - Returns `/^(?:Identifier|MemberExpression|ChainExpression)$/.test(declarator.init.type) ? dottedNa…` if the declarator's ID is the def's name.
  - Calls `constBinding(context, at)` (The declaration a name is bound by, alone, a `const` or a `let` never assigned again but by `except`: its declarator and, when it is destructured, the key it is read from.).
  - Sets the object to whether the bound's key is not undefined and `!bound.defaulted ? dottedName(context, bound.init, seen…`.
  - Returns `object ? (/^(?:globalThis|window|self)$/.test(object) ? bound!.key : `${object}.${bound!.…`.
- Sets the object to `dottedName(context, at.object, seen)` when the at's type is "MemberExpression", otherwise nothing (`undefined`).
- Sets the property to whether the object exists and `memberPropName(at)`.
- Returns whether the property exists and `(/^(?:globalThis|window|self)$/.test(object) ? property : `${object}.${proper…`.

*Source: [eslint.ts:2749–2766](../../../../packages/vibestack/src/eslint.ts#L2749-L2766)*

### `speaks(context, callee)`

Whether a callee speaks what it is given: a log, an annotation, a defect, String, or an error the platform prints, called with or without `new`.

*Takes `context` and `callee`; returns yes/no flag.*

Sets the name to dottedName(context, callee) ?? ", calls `bare(callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.), and returns whether `SPOKEN.test(name)` or `(BUILTIN_ERRORS.test(name) && (at?.type` is not `"Identifier" || at.name …`.

*Source: [eslint.ts:2768–2772](../../../../packages/vibestack/src/eslint.ts#L2768-L2772)*

### `fieldsOf(body)`

The fields of a one-line interface body, `name: SecretName; sent: number`, split where no bracket is open.

*Takes `body` (text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["fieldsOf"])
    s2["Set fields"]
    s1 --> s2
    s3["Set depth"]
    s2 --> s3
    s4["Set start"]
    s3 --> s4
    s5["For let i = 0; i = body.length; i++"]
    s4 --> s5
    s6(["Return fields"])
    s5 --> s6
```

- Sets the fields to `new Map<string, string>()`.
- Sets the depth to 0.
- Sets the start to 0.
- For let i = 0; i <= body.length; i++:
  - Sets `c` to the entry for `i` in body.
  - When `c` is "{" or `c` is "(" or `c` is "[" or `c === "<"`:
    - Increments the depth.
  - Otherwise:
    - When `c` is "}" or `c` is ")" or `c` is "]" or `c === ">"`:
      - Decrements the depth.
    - Otherwise:
      - When `c` is ";" and the depth is 0 or `i` is the body's length:
        - Calls `/^\s*(?:readonly\s+)?(\w+)\??\s*:\s*([\s\S]*?)\s*$/.exec(body.slice(start, i))`.
        - If the field exists, saves `field[1]!` in the fields.
        - Updates the start to `i + 1`.
- Returns the fields.

*Source: [eslint.ts:2777–2792](../../../../packages/vibestack/src/eslint.ts#L2777-L2792)*

### `genModule(file, source)`

What the generated module a file imports declares, read from its gen/<name>.ts; nothing when that cannot be read.

*Takes `file` (text) and `source` (text); returns optional `GenModule`.*

- Sets the target to ``${resolve(dirname(file), source).replace(/\.effect\.vibe$|\.[cm]?[jt]s$|\.vibe$/, …`.
- Tries the following:
  - Sets the mtime to `statSync(target).mtimeMs`.
  - Looks up the target in the gen module cache.
  - Returns the cached's module if the cached's mtime is the mtime.
  - Reads file `target`.
  - Sets the names to `new Set([...text.matchAll(/^export type (\w+) = Secret</gm)].map((match) => match[1…`.
  - Sets the fields to `new Map([...text.matchAll(/^export interface (\w+) \{(.*)\}\s*$/gm)].map((match) =>…`.
  - Sets the module to `names` and `fields`.
  - Saves the target in the gen module cache.
  - Returns the module.
  On failure:
    - Returns nothing (`undefined`).

*Source: [eslint.ts:2794–2809](../../../../packages/vibestack/src/eslint.ts#L2794-L2809)*

### `boundIn(name)`

Where a name in a pattern is bound: the type written on it or on the pattern it is in, or, without one, the outermost pattern; and the keys it is read by from there.

*Takes `name`; returns `{ type?: any; top: any; path: KeyPath; }`.*

```mermaid
flowchart TD
    s1(["boundIn"])
    s2["Set path"]
    s1 --> s2
    s3["Set at"]
    s2 --> s3
    s4["For ; ;"]
    s3 --> s4
```

- Sets the path to an empty list.
- Sets the at to the name.
- For ; ; :
  - Returns `{ type: at.typeAnnotation, top: at, path }` if `at.typeAnnotation`.
  - Sets the parent to the at's parent.
  - When the parent's type is "AssignmentPattern" and the parent's left is the at:
    - Updates the at to the parent.
  - Otherwise:
    - When the parent's type is "RestElement":
      - If the parent's parent type is "ObjectPattern" or the parent's parent type is "ArrayPattern", calls `path.unshift("...")`.
      - Updates the at to the parent.
    - Otherwise:
      - When the parent's type is "Property" and the parent's value is the at and the parent's parent type is "ObjectPattern":
        - Sets the key to `extractStaticString(parent.key)` when `parent.computed`, otherwise `parent.key?.name` (falling back to `parent.key?…`).
        - Returns `{ top: at, path: ["?"] }` if the key is missing.
        - Calls `path.unshift(String(key))`.
        - Updates the at to the parent's parent.
      - Otherwise:
        - When the parent's type is "ArrayPattern":
          - Calls `path.unshift(parent.elements.indexOf(at))`.
          - Updates the at to the parent.
        - Otherwise:
          - Returns `{ top: at, path }`.

*Source: [eslint.ts:2820–2840](../../../../packages/vibestack/src/eslint.ts#L2820-L2840)*

### `syntacticSecrets(context)`

Where a file has no types, as a `.vibe` file has not, what holds a secret by what it says: a name declared with a type its generated module declares secret, or a part of one read by its field or its index, a field of a state its generated module declares with one, a name bound to one by a declaration never assigned again, a value decoded through `Schemas.Secret…`, and a list or a record of one.

*Takes `context`; returns `{ holds: (node: any) => boolean; holdsAt: (node: any, path: KeyPath) => boolean; visitors: Visitors; }`.*

- Sets the imports to `new Map<string, { module: GenModule | undefined; name: string }>()`.
- Sets the spaces to `new Map<string, GenModule | undefined>()`.
- Sets the schemas to `new Map<string, GenModule | undefined>()`.
- Sets the aliases to `new Map<string, any>()`.
- Sets the interfaces to `new Map<string, any>()`.
- Helper **`secret(module, name)`** — Returns whether the name is set and `module ? module.names.has(name) : SECRET_TYPE.test(name)`.
- Helper **`genText(module, text, path, depth)`:**
  - Sets the list to `/^(?:readonly\s+)?(\w+)\[\]$/.exec(text)` (falling back to whether `/^(?:Readonly)?Array<(\w+)>$/.exec(text)`).
  - Returns whether the path is empty or `typeof path[0] === "number" ? genText(module, list[1]!, path.slice(1…` if the list exists.
  - If `/^\w+$/.test(text)`, delegates to `genAt(module, text, path, depth)`.
  - Returns `path.length === 0 && [...module.names, ...module.fields.keys()].some((name) => new RegExp…`.
- Helper **`genAt(module, name, path, depth)`:**
  - Returns whether the path is empty if `secret(module, name)`.
  - Calls `module?.fields.get(name)`.
  - Returns false if the fields is missing or the depth is at most 0.
  - If the path is empty, checks whether any item in `[...fields.values()]` satisfies `genText(module!, text, [], depth - 1)`.
  - Sets the text to `fields.get(path[0])` when `typeof path[0]` is "string", otherwise nothing (`undefined`).
  - Returns whether `path[0] === "..." ? genAt(module, name, path.slice(1), depth) : text !== undefined` and `gen…`.
- Helper **`members(list, path, depth)`:**
  - If the path is empty, checks whether any item in the list has type matches `"TSPropertySignature" && secret…`.
  - If the first item in the path is "...", delegates to `members(list, path.slice(1), depth)`.
  - Finds the entry in the list whose type matches `"TSPropertySignature" && (m.key?.name ?? …`.
  - Returns whether `Boolean(member)` and `secretAt(member.typeAnnotation, path.slice(1), depth)`.
- Helper **`element(type, path, depth)`** — Returns whether the path is empty or `typeof path[0]` is `"number" ? secretAt(type, path.slice(1), depth) :…`.
- Helper **`secretAt(type, path, depth)`:**
  - Returns false if the depth is below 0.
  - Branches on the type's type:
    When `"TSTypeAnnotation"`:
    When `"TSTypeOperator"`:
    When `"TSOptionalType"`:
    When `"TSNamedTupleMember"`:
      - Delegates to `secretAt(type.typeAnnotation ?? type.elementType, path, depth)`.
    When `"TSRestType"`:
      - Delegates to `secretAt(type.typeAnnotation, path[0] === "..." ? path.slice(1) : path, depth)`.
    When `"TSUnionType"`:
    When `"TSIntersectionType"`:
      - Checks whether any item in the type's types `(member: any) => secretAt(member, path, depth)`.
    When `"TSArrayType"`:
      - Returns whether the first item in the path is `"..." ? secretAt(type, path.slice(1), depth) : element(type.elementType, path…`.
    When `"TSTupleType"`:
      - If the path is empty or the first item in the path is "...", checks whether any item in the type's element types `(member: any) => secretAt(member, path.slice(1), depth)`.
      - Sets the at to whether `typeof path[0]` is `"number" ? type.elementTypes[path[0]]` (falling back to `type.elementTypes.at(-1…`).
      - Returns whether `Boolean(at)` and `secretAt(at?.type === "TSRestType" ? at.typeAnnotation : at, at?.type === …`.
    When `"TSTypeLiteral"`:
      - Delegates to `members(type.members, path, depth)`.
    When `"TSTypeReference"`:
      - Sets the name to the type's type name.
      - Sets the arguments to `(type.typeArguments ?? type.typeParameters)?.params` (falling back to an empty list).
      - If the name's type is "TSQualifiedName" and the name's left type is "Identifier" and the spaces already contains the name's left name, delegates to `genAt(spaces.get(name.left.name), name.right?.name, path)`.
      - Sets the local to the name's name when the name's type is "Identifier", otherwise nothing (`undefined`).
      - If the local is set and the imports already contains the local, delegates to `genAt(imports.get(local)!.module, imports.get(local)!.name, path)`.
      - If the local is set and the aliases already contains the local, delegates to `secretAt(aliases.get(local), path, depth - 1)`.
      - If the local is set and the interfaces already contains the local, delegates to `members(interfaces.get(local), path, depth - 1)`.
      - Sets the last to `name.right?.name` when the name's type is "TSQualifiedName", otherwise the local.
      - Returns false if `!HOLDERS.test(last ?? "")`.
      - If the path is empty, checks whether any item in the arguments `(arg: any) => secretAt(arg, [], depth)`.
      - If `SAME_SHAPE.test(last)`, delegates to `secretAt(args[0], path, depth)`.
      - Returns whether the first item in the path is `"..." ? secretAt(type, path.slice(1), depth) : element(args[0], path, depth)` when `LISTS.test(last)`, otherwise returns whether the last is "Record" and `typeof path[0]` is "string" and `secretAt(args[1], path.slice(1), dept…`.
    Default:
      - Returns false.
- Helper **`schemaOf(node)`:**
  - Returns false if the node's type is not "MemberExpression".
  - Sets the object to the node's object.
  - If the object's type is "Identifier" and the schemas already contains the object's name, delegates to `secret(schemas.get(object.name), memberPropName(node))`.
  - Returns whether the object's type is "MemberExpression" and `memberPropName(object)` is "Schemas" and `object.obj…`.
- Helper **`decoder(call)`** — Returns whether the call's type is "CallExpression" and the call's callee type is "MemberExpression" and `/^(?:decod…`.
- Helper **`unwrapped(node)`** — Returns whether the node's type is "AwaitExpression" or `(node?.type` is `"YieldExpression" && node.delegate) ?…`.
- Helper **`decoded(init, depth)`:**
  - Calls `bare(unwrapped(init))` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Returns false if the at's type is not "CallExpression" or the depth is at most 0.
  - Calls `bare(at.callee)` (An expression without what only the types see: `!`, `as`, `satisfies`, `?.`.).
  - Helper **`keeps(stage)`** — Delegates to `KEEPS_VALUE.test(dottedName(context, stage?.type === "CallExpression" ? stage.callee : …`.
  - Returns whether `at.arguments.every(keeps)` and `decoded(callee.object, depth - 1)` if the callee's type is "MemberExpression" and `memberPropName(callee)` is "pipe".
  - If `KEEPS_VALUE.test(dottedName(context, callee) ?? "")`, delegates to `decoded(at.arguments[0], depth - 1)`.
  - Sets the inner to the callee when the callee's type is "CallExpression", otherwise the at.
  - Returns whether the inner is not the at or the at's arguments length exceeds 1 if `decoder(inner)`.
  - Sets the bound to `constBinding(context, callee)` when the callee's type is "Identifier", otherwise nothing (`undefined`).
  - Returns whether the bound's key is undefined and `decoder(bare(bound?.init))`.
- Helper **`valueAt(node, path, depth)`:**
  - Calls `unwrapped(node)` (An expression with a type assertion taken off: `x as T`, `x satisfies T`, `x!`.).
  - Branches on the at's type:
    When `"Identifier"`:
      - Calls `variableOf(context.sourceCode, at)` (The variable a name reads, found from where it is read outward.).
      - Sets the def to `variable?.defs[0]`.
      - Returns false if the def is missing or the def's type is neither "Parameter" nor "Variable".
      - Calls `boundIn(def.name)` (Where a name in a pattern is bound: the type written on it or on the pattern it is in, or, without one, the outermost pattern; and the keys it is read by from there.).
      - Sets the full to `[...bound.path, ...path]`.
      - If `bound.type`, delegates to `secretAt(bound.type, full)`.
      - Sets the declarator to the def's node when the def is a Variable and the def's node ID is the bound's top, otherwise nothing (`undefined`).
      - Returns false if `!declarator?.init` or the depth is at most 0 or `full.includes("?")`.
      - Returns false when the def's parent kind is not "const" and `variable.references.some((reference: any) => reference.isWrite() && !reference.init)`, otherwise returns whether the full is empty and `decoded(declarator.init)` or `valueAt(declarator.init, full, depth -…`.
    When `"MemberExpression"`:
      - Sets the key to whether `at.computed ? (at.property?.type === "Literal" && typeof at.property.value === "num…`.
      - Returns whether the key is set and `valueAt(at.object, [key, ...path], depth)`.
    When `"ArrayExpression"`:
      - Returns `path.length === 0 ? at.elements.some((item: any) => valueAt(item, [], depth)) : typeof pa…`.
    When `"ObjectExpression"`:
      - Checks whether any item in the at's properties `(property: any) => property.type === "SpreadElement" ? valu…`.
    When `"Property"`:
      - Delegates to `valueAt(at.value, path, depth)`.
    When `"SpreadElement"`:
      - Delegates to `valueAt(at.argument, path, depth)`.
    When `"ConditionalExpression"`:
      - Returns whether `valueAt(at.consequent, path, depth)` or `valueAt(at.alternate, path, depth)`.
    When `"LogicalExpression"`:
      - Returns whether `valueAt(at.left, path, depth)` or `valueAt(at.right, path, depth)`.
    Default:
      - Returns false.
- Helper **`holds(node)`** — Delegates to `valueAt(node, [], 3)`.
- Helper **`holdsAt(node, path)`** — Delegates to `valueAt(node, path, 3)`.
- Helper **`declare(node)`:**
  - Sets the declared to the node's declaration when the node's type is "ExportNamedDeclaration", otherwise the node.
  - If the declared's type is "TSTypeAliasDeclaration", saves the declared's ID name in the aliases.
  - If the declared's type is "TSInterfaceDeclaration", saves the declared's ID name in the interfaces.
  - Returns if the declared's type is not "ImportDeclaration" or the declared's source value is not generated.
  - Calls `genModule(context.filename, declared.source.value)` (What the generated module a file imports declares, read from its gen/<name>.ts; nothing when that cannot be read.).
  - Walks through each specifier in `declared.specifiers ?? []`:
    - Sets the imported to `specifier.imported?.name` (falling back to `specifier.imported?.value`).
    - When it is an ImportNamespaceSpecifier:
      - Saves its local name in the spaces.
    - Otherwise:
      - When it is an ImportSpecifier and the imported is "Schemas":
        - Saves its local name in the schemas.
      - Otherwise:
        - If it is an ImportSpecifier, saves its local name in the imports.
- Sets the visitors to `{ Program(node) { for (const statement of node.body ?? []) declare(statement) }, }`.
- Returns `holds`, `holdsAt`, and `visitors`.

*Source: [eslint.ts:2847–2978](../../../../packages/vibestack/src/eslint.ts#L2847-L2978)*

### `typeArgumentsOf(checker, type)`

The type arguments of a generic type, `[A, E, R]` of an `Effect<A, E, R>`; none of another type.

*Takes `checker` and `type`; returns list of any value.*

Returns whether `checker.getTypeArguments` and `type?.objectFlags & 4 ? [...checker.getTypeArguments(type)] :…`.

*Source: [eslint.ts:2981](../../../../packages/vibestack/src/eslint.ts#L2981)*

### `parameterTypes(checker, type, at)`

The types of the parameters of the functions a contextual type allows, as `sink` sees them.

*Takes `checker`, `type`, and `at`; returns list of any value.*

Delegates to `(type ? (type.isUnion?.() ? type.types : [type]) : []) .flatMap((member: any) => checke…`.

*Source: [eslint.ts:2983–2985](../../../../packages/vibestack/src/eslint.ts#L2983-L2985)*

### `pipeStage(call)`

Whether a call is a stage of a pipe, `x.pipe(stage)` or `pipe(x, stage)`.

*Takes `call`; returns yes/no flag.*

Sets the pipe to the call's parent, then returns whether the pipe's type is "CallExpression" and `pipe.arguments.includes(call)` and `/^(?:pipe|.*\.pipe)$/…`.

*Source: [eslint.ts:2987–2990](../../../../packages/vibestack/src/eslint.ts#L2987-L2990)*

### `sinkTakesSecret(checker, services, secretIn, call, sink, name)`

Whether a function given as a value, a log or String, is called with a secret: what the call it is given to passes it, or, in a pipe, the value that flows into its stage, the `A` of an `Effect<A, E, R>` and never the failure or the services it needs. `Effect.orDie` speaks the failure, the `E`, as a defect.

*Takes `checker`, `services`, `secretIn` (function returning yes/no flag), `call`, `sink`, and `name` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["sinkTakesSecret"])
    s2["services.esTreeNodeToTSNodeMap.get(sink)"]
    s1 --> s2
    s3["parameterTypes(checker, checker.getContextual…"]
    s2 --> s3
    s4{"the name is Effect.orDie?"}
    s3 --> s4
    s5["Checks whether any item in given matches ((…"]
    s4 -- "Yes" --> s5
    s6{"given.some((type: any) = secretIn(type, 3))?"}
    s4 --> s6
    s7["Return true"]
    s6 -- "Yes" --> s7
    s8{"!pipeStage(call) or !given.every((type: any…?"}
    s6 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["Checks whether any item in parameterTypes(che…"]
    s8 --> s10
```

- Calls `services.esTreeNodeToTSNodeMap.get(sink)`.
- Calls `parameterTypes(checker, checker.getContextualType(at), at)` (The types of the parameters of the functions a contextual type allows, as `sink` sees them.).
- If the name is "Effect.orDie", checks whether any item in the given `(type: any) => secretIn(typeArgumentsOf(checker, type)[1], …`.
- Returns true if `given.some((type: any) => secretIn(type, 3))`.
- Returns false if `!pipeStage(call)` or `!given.every((type: any) => type.flags & 3)`.
- Checks whether any item in `parameterTypes(checker, checker.getContextualType(services.esTreeNodeToTSNodeMap.get(call)), at)
    .flatMap((type: any) => [type, ...typeArgumentsOf(checker, type).slice(0, 1)])` `(type: any) => secretIn(type, 3)`.

*Source: [eslint.ts:2996–3005](../../../../packages/vibestack/src/eslint.ts#L2996-L3005)*

### `createMachinePlugin(root?)`

What only the types cannot hold the machine runtime to, which each package imports from its own gen/_machine.ts (units.ts). A proof is made by generated code alone, and a sender by a module named `*.auth.*` alone; neither a proof, a receipt nor a sender is asserted with `as`; `parseSender`, which reads the sender a stored log recorded, is never given what a request carried; what a `declassifyTo<Sink>` function releases is named in a module named `*.egress.*` alone, and goes there into its sink alone; and a package imports no other package's copy, whose proofs and senders its own would not accept.

*Takes optional `root` (text); returns `{ rules: { proofs: { meta: { type: "problem"; schema: never[]; }; create(context: any): { ImportDeclaration?: undefined; ExportNamedDeclaration?: undefined; ExportAllDeclaration?:…`.*

- Sets the canonical root to `canonicalPath(root)` when the root exists, otherwise nothing (`undefined`).
- Helper **`within(node, visit)`:**
  - Returns false if the node is missing or the node's type is not a string.
  - Returns true if `visit(node)`.
  - Checks whether any item in `Object.entries(node)` `([key, value]) => key !== "parent" && (Array.isArray(value)…`.
- Calls `createMachineOnlyRule(canonicalRoot, "prove", (base, cwd, filename) => isPackageGenFile…`.
- Calls `createMachineOnlyRule(canonicalRoot, "authenticated", (base, cwd, filename) => { const …`.
- Sets the casts rule to an object containing `meta` and `schema`.
- Sets the requests rule to an object containing `meta` and `schema`.
- Sets the egress rule to an object containing `meta` and `schema`.
- Sets the own rule to an object containing `meta` and `schema`.
- Returns an object containing `rules`, `proofs`, `senders`, `casts`, and `requests`.

*Source: [eslint.ts:3015–3257](../../../../packages/vibestack/src/eslint.ts#L3015-L3257)*

### `machineRules(files, root?)`

The machine rules on `files`: what `vibestackConfig` applies to every script, for a project that writes its own config.

*Takes `files` (list of text) and optional `root` (text); returns `FlatConfig`.*

Returns an object containing `files`, `machine`, and `rules`.

*Source: [eslint.ts:3260–3266](../../../../packages/vibestack/src/eslint.ts#L3260-L3266)*

### `asConfigArray(value)`

*Takes `value`; returns list of `FlatConfig`.*

Returns an empty list when the value is missing, otherwise returns `Array.isArray(value) ? value as FlatConfig[] : [value as FlatConfig]`.

*Source: [eslint.ts:3268–3271](../../../../packages/vibestack/src/eslint.ts#L3268-L3271)*

### `mergeSettings(base, extra)`

*Takes `base` (optional map from text to any value) and `extra` (optional map from text to any value); returns optional map from text to any value.*

```mermaid
flowchart TD
    s1(["mergeSettings"])
    s2{"the extra is missing?"}
    s1 --> s2
    s3["Return base"]
    s2 -- "Yes" --> s3
    s4{"the base is missing?"}
    s2 --> s4
    s5["Return extra"]
    s4 -- "Yes" --> s5
    s6["Set merged"]
    s4 --> s6
    s7["For each [key, value] in Object.entries(extra)"]
    s6 --> s7
    s8(["Return merged"])
    s7 --> s8
```

- Returns the base if the extra is missing.
- Returns the extra if the base is missing.
- Sets the merged to `{ ...base }`.
- Walks through each entry (`key` and `value`) in `Object.entries(extra)`:
  - Sets the existing to the entry for the key in merged.
  - When the existing exists and the existing is an object and the existing is not an array and the value exists and the value is an object and the value is not an array:
    - Updates `merged[key] = { ...(existing as Record<string, unknown>), ...(value as Re…`.
  - Otherwise:
    - Updates `merged[key] = value`.
- Returns the merged.

*Source: [eslint.ts:3273–3289](../../../../packages/vibestack/src/eslint.ts#L3273-L3289)*

### `scopeEntries(entries, files, extra?)`

*Takes `entries` (list of `FlatConfig`), `files` (list of text), and optional `extra` (`Partial<FlatConfig>`); returns list of `FlatConfig`.*

Transforms each item of the entries.

*Source: [eslint.ts:3291–3305](../../../../packages/vibestack/src/eslint.ts#L3291-L3305)*

### `CLASSIC_HOOK_RULES`

| Key | Value |
| :--- | :--- |
| `react-hooks/rules-of-hooks` | "error" |
| `react-hooks/exhaustive-deps` | "warn" |

*Source: [eslint.ts:3307–3310](../../../../packages/vibestack/src/eslint.ts#L3307-L3310)*

### `createReactEntries(react, reactHooks, ignores?)`

*Takes `react`, `reactHooks`, and optional `ignores` (list of text); returns list of `FlatConfig`.*

- Calls `asConfigArray(react?.configs?.["recommended-type-checked"])`.
- Sets the hooks configs to `reactHooks ? [{ plugins: { "react-hooks": reactHooks }, rules: CLASSIC_HOOK_RULES }…`.
- Sets the combined to `[...reactConfigs, ...hooksConfigs]`.
- Calls `reactConfigs.reduce<Record<string, unknown>>((acc, c) => ({ ...acc, ...(c.rules ?? {}) …`.
- Sets the deduped to `reactHooks ? Object.fromEntries( (["rules-of-hooks", "exhaustive-deps"] as const) .…`.
- Delegates to `scopeEntries(combined, ["**/*.tsx"], { ...(ignores.length ? { ignores } : {}), rules: d…`.

*Source: [eslint.ts:3312–3327](../../../../packages/vibestack/src/eslint.ts#L3312-L3327)*

### `createVibestackVersionPlugin()`

*Returns `{ rules: { version: { meta: { type: "problem"; schema: { type: string; properties: { current: { type: string; }; latest: { type: string; }; mode: { type: string; }; movingLatestUr…`.*

- Helper **`evaluate(context)`:**
  - Sets the raw to `context.options?.[0]` (falling back to an empty object).
  - Returns nothing (`undefined`) if the raw's current is missing or the raw's latest is missing.
  - Sets the info to an object containing `mode`, `version`, and `isLocalLink`.
  - Calls `classifyVersionDrift(raw.current, raw.latest, { movingLatestUrl: raw.movingLatestUrl, z…`.
  - Returns `{ raw, info, drift, latest: raw.latest }`.
- Helper **`reportAtTop(context, node, message)`** — Calls `context.report({ node, loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 …`.
- Sets the version rule to an object containing `meta` and `schema`.
- Sets the major version rule to an object containing `meta` and `schema`.
- Returns an object containing `rules` and `version`.

*Source: [eslint.ts:3346–3410](../../../../packages/vibestack/src/eslint.ts#L3346-L3410)*

### `createVersionEntries(root, versionCheck, tsPlugin)`

*Takes `root` (text), `versionCheck` (yes/no flag or `VibestackVersionCheckOptions`), and `tsPlugin`; returns list of `FlatConfig`.*

```mermaid
flowchart TD
    s1(["createVersionEntries"])
    s2{"the version check is false?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["detectProjectVibestack(root)"]
    s2 --> s4
    s5{"the info's mode is authoring or the info's …?"}
    s4 --> s5
    s6["Return []"]
    s5 -- "Yes" --> s6
    s7["Set opts"]
    s5 --> s7
    s8["Set environment"]
    s7 --> s8
    s9{"info.isLocalLink and the environment's vibe…?"}
    s8 --> s9
    s10["Return []"]
    s9 -- "Yes" --> s10
    s11["Set major mode"]
    s9 --> s11
    s12["resolveLatestVersionSync({ ...(opts.cacheFile…"]
    s11 --> s12
    s13["Set rule options"]
    s12 --> s13
    s14["Set rules"]
    s13 --> s14
    s15["Set entry"]
    s14 --> s15
    s16{"tsPlugin?.parser and the ts plugin's parser…?"}
    s15 --> s16
    s17["entry.languageOptions = { parser: createGua…"]
    s16 -- "Yes" --> s17
    s18(["Return [entry]"])
    s16 --> s18
```

- Returns an empty list if the version check is false.
- Calls `detectProjectVibestack(root)`.
- Returns an empty list if the info's mode is "authoring" or the info's mode is "none" or the info's version is missing.
- Sets the opts to the version check when the version check is an object, otherwise an empty object.
- Sets the environment to the opts' environment (falling back to the process' environment).
- Returns an empty list if `info.isLocalLink` and the environment's vibestack check version is not "1" and the environment's vibestack latest version is missing.
- Sets the major mode to opts.major ?? "notice.
- Calls `resolveLatestVersionSync({ ...(opts.cacheFile ? { cacheFile: opts.cacheFile } : {}), en…`.
- Sets the rule options to an object containing `current`, `latest`, `mode`, and `movingLatestUrl`.
- Sets the rules to `{ "vibestack/version": ["error", ruleOptions], ...(majorMode === "warn" ? { "vibest…`.
- Sets the entry to an object containing `name`, `files`, `plugins`, and `vibestack`.
- If `tsPlugin?.parser` and the ts plugin's parser is an eslint parser, updates `entry.languageOptions = { parser: createGuardedParser(tsPlugin.parser), parserOptio…`.
- Returns `[entry]`.

*Source: [eslint.ts:3412–3453](../../../../packages/vibestack/src/eslint.ts#L3412-L3453)*

### `scopeToTsx(patterns)`

*Takes `patterns` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["scopeToTsx"])
    s2["Set out"]
    s1 --> s2
    s3["For each pattern in patterns"]
    s2 --> s3
    s4(["Return [...new Set(out)]"])
    s3 --> s4
```

- Sets the out to an empty list.
- Walks through each pattern in the patterns:
  - When the pattern ends with "/**":
    - Appends ``${pattern}/*.tsx`` to the out.
  - Otherwise:
    - When the pattern ends with "/**/*":
      - Appends ``${pattern}.tsx`` to the out.
    - Otherwise:
      - When `/\.\{[^}]*\}$/.test(pattern)`:
        - Appends `pattern.replace(/\.\{[^}]*\}$/, ".tsx")` to the out.
      - Otherwise:
        - When `/\.[a-z]+$/i.test(pattern)`:
          - If the pattern ends with ".tsx", appends the pattern to the out.
        - Otherwise:
          - Appends ``${pattern.replace(/\/+$/, "")}/**/*.tsx`` to the out.
- Returns `[...new Set(out)]`.

*Source: [eslint.ts:3460–3470](../../../../packages/vibestack/src/eslint.ts#L3460-L3470)*

### `IMAGE_ALT`

An image with no alt or aria-hidden.

| Key | Value |
| :--- | :--- |
| `selector` | "JSXOpeningElement[name.name='img']:not(:has(JSXAttribute[name.name… |
| `message` | "Give an img alt text that says what it shows, or alt=\"\" when it … |

*Source: [eslint.ts:3473–3476](../../../../packages/vibestack/src/eslint.ts#L3473-L3476)*

### `jsxName(name)`

The name of a JSX element or attribute as written: `a`, `Popover.Trigger`, `aria-label`.

*Takes `name`; returns text.*

Returns ``${jsxName(name.object)}.${name.property.name}`` if the name's type is "JSXMemberExpression", then returns ``${name.namespace.name}:${name.name.name}`` when the name's type is "JSXNamespacedName", otherwise returns name?.type === "JSXIdentifier" ? name.name : ".

*Source: [eslint.ts:3484–3488](../../../../packages/vibestack/src/eslint.ts#L3484-L3488)*

### `jsxAttribute(element, name)`

The attribute of a JSX element with this name.

*Takes `element` and `name` (text).*

Finds the entry in the element's opening element attributes `(attribute: any) => attribute.type === "JSXAttribute" && js…`.

*Source: [eslint.ts:3491–3493](../../../../packages/vibestack/src/eslint.ts#L3491-L3493)*

### `namesControl(children, icons)`

Whether JSX children give a screen reader something to say: text, an expression, an image with alt text, a labelled element, or a component that may render text and is no icon. Nothing under aria-hidden counts.

*Takes `children` (list of any value) and `icons` (set of text); returns yes/no flag.*

Checks whether any item in the children satisfies `{ if (child.type` is `"JSXText") return /\S/.test…`.

*Source: [eslint.ts:3496–3510](../../../../packages/vibestack/src/eslint.ts#L3496-L3510)*

### `namedElsewhere(element)`

Whether a button or link takes its name from elsewhere: as the slot child of asChild, as children passed as a prop, or as an element passed in a prop, which the component fills with its own children or a translation.

*Takes `element`; returns yes/no flag.*

```mermaid
flowchart TD
    s1(["namedElsewhere"])
    s2["Set parent"]
    s1 --> s2
    s3{"the parent's type is JSXElement and jsxAttr…?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"the parent's type is Property and the paren…?"}
    s3 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7["For let up = parent; up; up = up.parent"]
    s5 --> s7
    s8(["Return false"])
    s7 --> s8
```

- Sets the parent to the element's parent.
- Returns true if the parent's type is "JSXElement" and `jsxAttribute(parent, "asChild")`.
- Returns true if the parent's type is "Property" and the parent's value is the element and the parent's computed is missing and `(parent.key.name ?? parent.key.value)` is "children".
- For let up = parent; up; up = up.parent:
  - Returns true if the up is a JSXAttribute.
  - Returns false if `!["JSXExpressionContainer", "ObjectExpression", "ArrayExpression", "Property"].includes(up.type)`.
- Returns false.

*Source: [eslint.ts:3513–3522](../../../../packages/vibestack/src/eslint.ts#L3513-L3522)*

### `scopeToCn(patterns)`

*Takes `patterns` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["scopeToCn"])
    s2["Set out"]
    s1 --> s2
    s3["For each pattern in patterns"]
    s2 --> s3
    s4(["Return [...new Set(out)]"])
    s3 --> s4
```

- Sets the out to an empty list.
- Walks through each pattern in the patterns:
  - When the pattern ends with "/**":
    - Appends ``${pattern}/cn.ts`` to the out.
  - Otherwise:
    - When the pattern ends with "/**/*":
      - Appends ``${pattern.slice(0, -1)}cn.ts`` to the out.
    - Otherwise:
      - When `/\/\*\*\/\*\.\{[^}]*\}$/.test(pattern)`:
        - Appends `pattern.replace(/\/\*\*\/\*\.\{[^}]*\}$/, "/**/cn.ts")` to the out.
      - Otherwise:
        - If `!/\.[a-z]+$/i.test(pattern)`, appends ``${pattern.replace(/\/+$/, "")}/**/cn.ts`` to the out.
- Returns `[...new Set(out)]`.

*Source: [eslint.ts:3550–3559](../../../../packages/vibestack/src/eslint.ts#L3550-L3559)*

### `vibePattern(pattern)`

The `.vibe` and `.vibex` files beside what an `own` pattern names.

*Takes `pattern` (text); returns text.*

Returns `pattern.endsWith("/**") ? `${pattern}/*.{vibe,vibex}` : pattern.endsWith("/**/*") ? `${pa…`.

*Source: [eslint.ts:3562–3566](../../../../packages/vibestack/src/eslint.ts#L3562-L3566)*

### `refuseWeakened(extra)`

Refuses an `extra` entry that sets one of those rules to anything but an error.

*Takes `extra` (list of `FlatConfig`).*

- Walks through each entry in the extra:
  - Walks through each entry (`rule` and `setting`) in `Object.entries((entry?.rules ?? {}) as Record<string, unkno…`:
    - Sets the severity to the first item in the setting when the setting is an array, otherwise the setting.
    - Throws an error if `UNWEAKENED.test(rule)` and the severity is not "error" and the severity is not 2.

*Source: [eslint.ts:3570–3577](../../../../packages/vibestack/src/eslint.ts#L3570-L3577)*

### `vibestackConfig(options)`

Reusable ESLint flat-config preset for Vibestack repositories. Consumers pass the ESLint plugins installed in their own project, keeping `eslint.config.js` concise while enforcing stack rules, workspace boundaries, design-system tokens, code discipline, and barrel-only exports.

*Takes `options` (`VibestackConfigOptions`); returns list of `FlatConfig`.*

- Sets `{ root, plugins, design, extra = [] }` to the options.
- Calls `refuseWeakened(extra)` (Refuses an `extra` entry that sets one of those rules to anything but an error.).
- Sets the tsx to the options' tsx (falling back to `["packages/ui/**/*.{ts,tsx}", "apps/**/*.{ts,tsx}"]`).
- Sets the own to the options' own (falling back to `["apps/**", "packages/**"]`).
- Sets the UI package to options.uiPackage ?? "packages/ui.
- Sets the untyped to the options' untyped (falling back to `["*.{js,ts}", "**/alchemy.run.ts", "**/deploy/**", "**/.storyboo…`).
- Sets the commented to the options' commented (falling back to an empty object).
- Sets the scheduled to the options' scheduled (falling back to an empty object).
- Sets the js plugin to the plugins' js.
- Sets the ts plugin to the plugins' tseslint.
- Sets the vibe parser to the plugins' vibelang.
- Sets the gen ignores to `[...new Set(["gen/", "apps/*/gen/", "packages/*/gen/", ...workspaceMemberDirs(root)…`.
- Sets the entries to `[ { ignores: [...DEFAULT_IGNORES, ...genIgnores, ...(options.ignores ?? [])] }, { l…`.
- Sets the general rules to `{ "no-restricted-imports": ["error", { patterns: STACK_IMPORT_PATTERNS }], "no-rege…`.
- Sets the general entry to `{ files: CODE_FILES, rules: generalRules }`.
- When `plugins.boundaries`:
  - Updates `generalEntry.plugins = { boundaries: plugins.boundaries }`.
  - Updates `generalEntry.settings = { "boundaries/elements": [{ type: "package", pattern: ["pac…`.
  - Updates `generalRules["boundaries/dependencies"] = ["error", { default: "disallow", policies: [{ from: { eleme…`.
  - Updates `generalRules["boundaries/no-unknown-dep… = "error"`.
- Appends the general entry to the entries.
- Appends an object containing `files`, `languageOptions`, and `parserOptions` to the entries.
- Appends an object containing `ignores` and `rules` to the entries.
- When the vibe parser exists:
  - Calls `asConfigArray(tsPlugin?.configs?.disableTypeChecked)`.
  - Appends `...scopeEntries(disableTyped.length ? disableTyped : [{}], …` to the entries.
- Sets the no react to an object containing `regex`, `message`, and `contract`.
- Sets the no emulator to an object containing `regex` and `message`.
- Sets the shell files to `["**/*.{schema,contract}.ts", "**/test/drivers/**", "**/*.vibe"]`.
- Sets the app source to `["apps/*/src/**", "**/apps/*/src/**"]`.
- Sets the CLI source to `["apps/cli/src/**", "**/apps/cli/src/**"]`.
- Appends an object containing `files` and `rules` to the entries.
- If `plugins.react` or `plugins.reactHooks`, appends `...createReactEntries(plugins.react, plugins.reactHooks, un…` to the entries.
- If `tsPlugin?.configs?.disableTypeChecked` and `untyped.length`, appends `...scopeEntries(asConfigArray(tsPlugin.configs.disableTypeC…` to the entries.
- When `plugins.refresh` and `own.length`:
  - Calls `scopeToTsx(own)`.
  - If `refreshFiles.length`, appends `...scopeEntries(asConfigArray((plugins.refresh as any)?.con…` to the entries.
- When the design exists and `plugins.tailwind`:
  - Builds a temporary path alongside the destination.
  - When `existsSync(tokensFile)`:
    - Calls `parseTokens(JSON.parse(readFileSync(tokensFile, "utf8")))`.
    - Calls `designSystem({ tailwind: plugins.tailwind, tokens, entryPoint: join(root, design, "gene…`.
    - Calls `scopeToTsx(tsx)`.
    - Sets the tailwind files to `[...new Set([...tsxOnly, ...scopeToCn(tsx)])]`.
    - Walks through each entry in `dsConfigs as unknown as FlatConfig[]`:
      - Sets the only tsx to whether its files is an array and its files is non-empty and `entry.files.every((pattern)…`.
      - Sets the scoped files to the tsx only when the only tsx exists, otherwise the tailwind files.
      - If the scoped files is non-empty, appends `...scopeEntries([entry], scopedFiles, onlyTsx ? {} : { igno…` to the entries.
- If the UI package exists and `tsx.length`, appends an object containing `files`, `ignores`, `uiPackage`, and `plugins` to the entries.
- Appends `...extra` to the entries.
- Appends `machineRules([...TS_FILES, ...(vibeParser ? ["**/*.{vibe,vi…` to the entries.
- When `own.length`:
  - Calls `createCodePlugin(root, { commented, scheduled, uiPackage })`.
  - Sets the own vibe to `own.map(vibePattern)` when the vibe parser exists, otherwise an empty list.
  - If `tsPlugin?.parser` and the ts plugin's parser is an eslint parser, appends an object containing `files`, `ignores`, and `vibe` to the entries.
  - If the vibe parser exists, appends an object containing `files`, `languageOptions`, and `parser` to the entries.
  - Appends an object containing `files` and `plugins` to the entries.
  - If the UI package exists, appends an object containing `files`, `uiPackage`, and `ignores` to the entries.
- Appends `...createVersionEntries(root, options.versionCheck, tsPlugi…` to the entries.
- Delegates to `withWorkspaceBarrels(entries, { root, allowExports: options.allowExports, allowImports:…`.

*Source: [eslint.ts:3584–3727](../../../../packages/vibestack/src/eslint.ts#L3584-L3727)*
