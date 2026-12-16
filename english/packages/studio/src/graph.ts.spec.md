# graph.ts

*Source: [packages/studio/src/graph.ts](../../../../packages/studio/src/graph.ts) · TypeScript · rev `df5f5af48c09`*

## Data Shapes & Contracts

### `GraphNode` *(Data Shape)* · [graph.ts:23–30](../../../../packages/studio/src/graph.ts#L23-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **label** | text | required |
| **initial** | yes/no flag | optional |
| **goal** | text | optional |
| **invariants** | list of text | required |
| **predicate** | text | optional |

### `GraphEdge` *(Data Shape)* · [graph.ts:32–48](../../../../packages/studio/src/graph.ts#L32-L48)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **name** | text | required |
| **from** | text | required |
| **to** | text | required |
| **guard** | text | optional |
| **guardExpr** | text | optional |
| **condition** | text | optional |
| **sender** | text | optional |
| **params** | list of `{ name: string; type: string }` | required |
| **story** | text | required |
| **ruleKey** | text | required |
| **ruleHeading** | text | required |
| **quint** | text | required |
| **liveness** | `{ rule: string; within?: number; fair?: string }` | optional |
| **selfLoop** | yes/no flag | optional |

### `RuleMeta` *(Data Shape)* · [graph.ts:50–60](../../../../packages/studio/src/graph.ts#L50-L60)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | text | required |
| **story** | text | required |
| **heading** | text | required |
| **role** | `RuleRole` | required |
| **defs** | list of text | required |
| **transition** | `{ name: string; from?: string; to?: string; sender?: string; guard?: st…` | optional |
| **exprPreview** | text | optional |
| **components** | list of `{ id: string; name: string; file: string; symbols: string[] }` | required |
| **tests** | list of text | required |

### `StoryMeta` *(Data Shape)* · [graph.ts:62–70](../../../../packages/studio/src/graph.ts#L62-L70)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | text | required |
| **title** | text | required |
| **states** | list of text | required |
| **transitions** | list of text | required |
| **counts** | `{ transitions: number; invariants: number; goals: number; steps: number…` | required |
| **components** | list of `{ id: string; name: string; file: string }` | required |
| **tests** | list of text | required |

### `SpecModelGraph` *(Data Shape)* · [graph.ts:72–92](../../../../packages/studio/src/graph.ts#L72-L92)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **module** | text | required |
| **stateType** | text | optional |
| **stateFields** | list of `{ name: string; type: string }` | required |
| **roles** | list of text | required |
| **roleType** | text | optional |
| **projectionKind** | "enum", "projected", "topology", or "library" | required |
| **projectionLabel** | text | required |
| **statusField** | text | optional |
| **initial** | map from text to any value | optional |
| **nodes** | list of `GraphNode` | required |
| **edges** | list of `GraphEdge` | required |
| **globalInvariants** | list of `{ name: string; heading: string; expr: string; ruleKey: string }` | required |
| **stepRules** | list of `{ name: string; heading: string; ruleKey: string }` | required |
| **goals** | list of `{ name: string; heading: string; expr: string; ruleKey: string }` | required |
| **stories** | map from text to `StoryMeta` | required |
| **rules** | map from text to `RuleMeta` | required |
| **components** | list of `{ id: string; name: string; file: string }` | required |
| **imports** | list of text | required |

### `SimResult` *(Data Shape)* · [graph.ts:94–103](../../../../packages/studio/src/graph.ts#L94-L103)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **available** | yes/no flag | required |
| **module** | text | required |
| **state** | any value | optional |
| **initial** | any value | optional |
| **inv** | yes/no flag | optional |
| **activeNode** | text | optional |
| **enabledEvents** | `{ name: string; allowed: boolean; sender?: string; sampleEvent?: Record…` | optional |
| **error** | text | optional |

### `ParsedDef` *(Data Shape)* · [graph.ts:105–114](../../../../packages/studio/src/graph.ts#L105-L114)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **params** | list of `{ name: string; type: string }` | required |
| **returnType** | text | optional |
| **body** | text | required |
| **story** | text | required |
| **ruleKey** | text | required |
| **ruleHeading** | text | required |
| **quint** | text | required |

### `ParsedVal` *(Data Shape)* · [graph.ts:116–123](../../../../packages/studio/src/graph.ts#L116-L123)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **type** | text | optional |
| **body** | text | required |
| **story** | text | required |
| **ruleKey** | text | required |
| **ruleHeading** | text | required |

### `ParsedType` *(Data Shape)* · [graph.ts:125–129](../../../../packages/studio/src/graph.ts#L125-L129)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **body** | text | required |
| **ruleKey** | text | required |

### `ParsedRuleBlock` *(Data Shape)* · [graph.ts:131–138](../../../../packages/studio/src/graph.ts#L131-L138)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **story** | text | required |
| **storyKey** | text | required |
| **heading** | text | required |
| **key** | text | required |
| **quint** | text | required |
| **defs** | list of text | required |

### `ParsedSpecData` *(Data Shape)* · [graph.ts:140–150](../../../../packages/studio/src/graph.ts#L140-L150)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **imports** | list of text | required |
| **types** | list of `ParsedType` | required |
| **enums** | map from text to list of text | required |
| **records** | map from text to list of `{ name: string; type: string }` | required |
| **vals** | list of `ParsedVal` | required |
| **defs** | list of `ParsedDef` | required |
| **fairs** | map from text to text | required |
| **withins** | map from text to number | required |
| **ruleBlocks** | list of `ParsedRuleBlock` | required |

### `ProjectionContext` *(Data Shape)* · [graph.ts:509–515](../../../../packages/studio/src/graph.ts#L509-L515)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **parsed** | `ParsedSpecData` | required |
| **initialObj** | optional map from text to any value | required |
| **transitions** | list of `ParsedDef` | required |
| **guards** | map from text to `ParsedDef` | required |
| **roles** | list of text | required |

### `ProjectionOutput` *(Data Shape)* · [graph.ts:517–523](../../../../packages/studio/src/graph.ts#L517-L523)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **nodes** | list of `GraphNode` | required |
| **edges** | list of `GraphEdge` | required |
| **globalInvariants** | `SpecModelGraph["globalInvariants"]` | required |
| **goals** | `SpecModelGraph["goals"]` | required |
| **projectionLabel** | text | required |

### `ProjectedSpec` *(Data Shape)* · [graph.ts:669–673](../../../../packages/studio/src/graph.ts#L669-L673)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **boolField** | text | required |
| **listField** | text | required |
| **ids** | `{ tt: string; tf: string; ft: string; ff: string }` | required |

### `SimWorkerHandle` *(Data Shape)* · [graph.ts:1195–1201](../../../../packages/studio/src/graph.ts#L1195-L1201)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **worker** | `Worker` | required |
| **loadedUrls** | set of text | required |
| **loadedDeps** | map from text to text | required |
| **pending** | map from number to function returning nothing | required |
| **retiring** | yes/no flag | required |

### `Simulator` *(Class)* · [graph.ts:1258–1398](../../../../packages/studio/src/graph.ts#L1258-L1398)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **workers** | set of `SimWorkerHandle` | required, read-only |
| **graphCache** | map from text to `{ hash: string; graph: SpecModelGraph; }` | required, read-only |
| **activeWorker** | optional `SimWorkerHandle` | required |
| **requestId** | number | required |
| **closing** | optional async completion | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`RuleRole`** | type | `"domain" \| "transition" \| "always" \| "step" \| "sometimes" \| "leadsTo" \| "law" \| "refines" \| "helper"` | [graph.ts:12–21](../../../../packages/studio/src/graph.ts#L12-L21) |

## Behavior

### `cap(s)`

*Takes `s` (text); returns text.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [graph.ts:156](../../../../packages/studio/src/graph.ts#L156)*

### `collapse(s)`

*Takes `s` (text); returns text.*

Trims whitespace from `s.replace(/\s+/g, " ")`.

*Source: [graph.ts:157](../../../../packages/studio/src/graph.ts#L157)*

### `normSpec(s)`

*Takes `s` (text); returns text.*

Delegates to `s.replace(/^\.\//, "")`.

*Source: [graph.ts:158](../../../../packages/studio/src/graph.ts#L158)*

### `specDirOf(root)`

The directory of the spec tree the check reads, from the project root: `spec/`, or the project's `spec.dir`. Each owner's specs are in it (SPEC.md, "One spec tree"). A configuration that cannot be read is the check's to report. @throws {never}

*Takes `root` (text); returns text.*

- Tries to returns `loadConfig(root).spec.dir`; if that fails, returns "spec".

*Source: [graph.ts:164–170](../../../../packages/studio/src/graph.ts#L164-L170)*

### `safeModuleName(file, specDir)`

*Takes `file` (text) and `specDir` (text); returns text.*

- Tries to delegates to `specName(file, specDir)`; if that fails, returns path.posix.basename(file, ".md").replace(/[^A-Za-z0-9_]/g, "_") || "spec.

*Source: [graph.ts:172–178](../../../../packages/studio/src/graph.ts#L172-L178)*

### `stripComments(text)`

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["stripComments"])
    s2["Set out"]
    s1 --> s2
    s3["Set mode"]
    s2 --> s3
    s4["For let i = 0; i text.length; i++"]
    s3 --> s4
    s5(["Return out"])
    s4 --> s5
```

- Sets the out to "".
- Sets the mode to "".
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the mode is "" and the ch is '"':
    - Updates the mode to '"'.
    - Updates `out += ch`.
  - Otherwise:
    - When the mode is "" and the ch is "/" and the next entry in the text is "/":
      - Updates the mode to "//".
      - Increments `i`.
    - Otherwise:
      - When the mode is "" and the ch is "/" and the next entry in the text is "*":
        - Updates the mode to "/*".
        - Increments `i`.
      - Otherwise:
        - When the mode is "":
          - Updates `out += ch`.
        - Otherwise:
          - When the mode is '"':
            - Updates `out += ch`.
            - When the ch is "\\" and `i + 1` is below the text's length:
              - Updates `out += text[++i]`.
            - Otherwise:
              - If the ch is '"', updates the mode to "".
          - Otherwise:
            - When the mode is "//" and the ch is "\n":
              - Updates the mode to "".
              - Updates `out += "\n"`.
            - Otherwise:
              - When the mode is "/*" and the ch is "*" and the next entry in the text is "/":
                - Updates the mode to "".
                - Increments `i`.
              - Otherwise:
                - If the mode is "/*" and the ch is "\n", updates `out += "\n"`.
- Returns the out.

*Source: [graph.ts:180–199](../../../../packages/studio/src/graph.ts#L180-L199)*

### `skipQuotedString(text, openAt)`

*Takes `text` (text) and `openAt` (number); returns number.*

- For let i = openAt + 1; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is "\\":
    - Increments `i`.
    - Skips to the next iteration.
  - Returns `i` if the ch is '"'.
- Returns `text.length - 1`.

*Source: [graph.ts:201–208](../../../../packages/studio/src/graph.ts#L201-L208)*

### `scanTopLevel(text, onTop)`

*Takes `text` (text) and `onTop` (function returning yes/no flag or nothing).*

- Sets the depth to 0.
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is '"':
    - Updates `i` to `skipQuotedString(text, i)`.
    - Skips to the next iteration.
  - When the ch is "(" or the ch is "[" or the ch is "{":
    - Increments the depth.
  - Otherwise:
    - When the ch is ")" or the ch is "]" or the ch is "}":
      - Updates the depth to `Math.max(0, depth - 1)`.
    - Otherwise:
      - Returns if the depth is 0 and `onTop(i)` is true.

*Source: [graph.ts:210–219](../../../../packages/studio/src/graph.ts#L210-L219)*

### `splitTopLevel(text, sep)`

*Takes `text` (text) and `sep` (text); returns list of text.*

- Sets the parts to an empty list.
- Sets the start to 0.
- Sets the skip until to -1.
- Calls `scanTopLevel(text, (i) => { if (i < skipUntil || !text.startsWith(sep, i)) return; part…`.
- Trims whitespace from `text.slice(start)`.
- If the tail exists, appends the tail to the parts.
- Returns the parts.

*Source: [graph.ts:221–234](../../../../packages/studio/src/graph.ts#L221-L234)*

### `findMatching(text, openAt, open, close)`

*Takes `text` (text), `openAt` (number), `open` (text), and `close` (text); returns number.*

```mermaid
flowchart TD
    s1(["findMatching"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = openAt; i text.length; i++"]
    s2 --> s3
    s4(["Return -1"])
    s3 --> s4
```

- Sets the depth to 0.
- For let i = openAt; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the ch is '"':
    - Updates `i` to `skipQuotedString(text, i)`.
    - Skips to the next iteration.
  - When the ch is the open:
    - Increments the depth.
  - Otherwise:
    - When the ch is the close:
      - Decrements the depth.
      - Returns `i` if the depth is 0.
- Returns -1.

*Source: [graph.ts:236–248](../../../../packages/studio/src/graph.ts#L236-L248)*

### `parseParams(raw)`

*Takes `raw` (text); returns list of `{ name: string; type: string; }`.*

Returns an empty list if `!raw.trim()`, then delegates to `splitTopLevel(raw, ",").flatMap((part) => { const at = part.indexOf(":"); if (at < 0) r…`.

*Source: [graph.ts:250–259](../../../../packages/studio/src/graph.ts#L250-L259)*

### `parseRecordFields(body)`

*Takes `body` (text); returns optional list of `{ name: string; type: string; }`.*

```mermaid
flowchart TD
    s1(["parseRecordFields"])
    s2["Trims whitespace from body"]
    s1 --> s2
    s3{"the trimmed does not start with { or the tr…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Trims whitespace from trimmed.slice(1, -1)"]
    s3 --> s5
    s6{"the inner is missing?"}
    s5 --> s6
    s7["Return []"]
    s6 -- "Yes" --> s7
    s8["Set fields"]
    s6 --> s8
    s9["For each part in splitTopLevel(inner, ,)"]
    s8 --> s9
    s10(["Return fields"])
    s9 --> s10
```

- Trims whitespace from `body`.
- Returns nothing (`undefined`) if the trimmed does not start with "{" or the trimmed does not end with "}".
- Trims whitespace from `trimmed.slice(1, -1)`.
- Returns an empty list if the inner is missing.
- Sets the fields to an empty list.
- Walks through each part in `splitTopLevel(inner, ",")`:
  - Calls `part.indexOf(":")`.
  - When `!(at < 0)`:
    - Trims whitespace from `part.slice(0, at)`.
    - Calls `collapse(part.slice(at + 1))`.
    - If the name exists and the type exists, appends `name` and `type` to the fields.
- Returns the fields.

*Source: [graph.ts:261–275](../../../../packages/studio/src/graph.ts#L261-L275)*

### `parseEnumVariants(body)`

*Takes `body` (text); returns optional list of text.*

Calls `splitTopLevel(body, "|")`, then returns nothing (`undefined`) when the parts' length is below 2, otherwise returns `parts.every((p) => /^[A-Z][A-Za-z0-9_]*$/.test(p)) ? parts : undefined`.

*Source: [graph.ts:277–281](../../../../packages/studio/src/graph.ts#L277-L281)*

### `parseQuintValue(raw)`

*Takes `raw` (text).*

```mermaid
flowchart TD
    s1(["parseQuintValue"])
    s2["Trims whitespace from raw"]
    s1 --> s2
    s3{"the text is true?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"the text is false?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7{"/^-?\d+$/.test(text)?"}
    s5 --> s7
    s8["Number(text)"]
    s7 -- "Yes" --> s8
    s9{"the text starts with '' and the text ends w…?"}
    s7 --> s9
    s10["text.slice(1, -1)"]
    s9 -- "Yes" --> s10
    s11{"/^[A-Z][A-Za-z0-9_]*$/.test(text)?"}
    s9 --> s11
    s12["Return text"]
    s11 -- "Yes" --> s12
    s13{"the text starts with List( and text.endsWit…?"}
    s11 --> s13
    s14["Trims whitespace from text.slice(5, -1)"]
    s13 -- "Yes" --> s14
    s15{"the text starts with Set( and text.endsWith…?"}
    s13 --> s15
    s16["Trims whitespace from text.slice(4, -1)"]
    s15 -- "Yes" --> s16
    s17{"the text starts with { and the text ends wi…?"}
    s15 --> s17
    s18["Handle branch"]
    s17 -- "Yes" --> s18
    s19(["Return text"])
    s17 --> s19
```

- Trims whitespace from `raw`.
- Returns true if the text is "true".
- Returns false if the text is "false".
- If `/^-?\d+$/.test(text)`, parses the text as a number.
- If the text starts with '"' and the text ends with '"', delegates to `text.slice(1, -1)`.
- Returns the text if `/^[A-Z][A-Za-z0-9_]*$/.test(text)`.
- When the text starts with "List(" and `text.endsWith(")")`:
  - Trims whitespace from `text.slice(5, -1)`.
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- When the text starts with "Set(" and `text.endsWith(")")`:
  - Trims whitespace from `text.slice(4, -1)`.
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- When the text starts with "{" and the text ends with "}":
  - Sets the object to an empty object.
  - Walks through each part in `splitTopLevel(text.slice(1, -1), ",")`:
    - Calls `part.indexOf(":")`.
    - When `!(at < 0)`:
      - Trims whitespace from `part.slice(0, at)`.
      - Trims whitespace from `part.slice(at + 1)`.
      - If the key exists, updates `obj[key] = parseQuintValue(val)`.
  - Returns the object.
- Returns the text.

*Source: [graph.ts:283–310](../../../../packages/studio/src/graph.ts#L283-L310)*

### `splitDeclarations(code)`

*Takes `code` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["splitDeclarations"])
    s2["stripComments(code)"]
    s1 --> s2
    s3["Splits clean on \n"]
    s2 --> s3
    s4["Set chunks"]
    s3 --> s4
    s5["Set current"]
    s4 --> s5
    s6["Set depth"]
    s5 --> s6
    s7["Set base indent"]
    s6 --> s7
    s8["Set starts decl"]
    s7 --> s8
    s9["For each line in lines"]
    s8 --> s9
    s10{"current.length?"}
    s9 --> s10
    s11["Appends current.join(\n).trim() to chunks"]
    s10 -- "Yes" --> s11
    s12["Filters chunks (Boolean)"]
    s10 --> s12
```

- Calls `stripComments(code)`.
- Splits `clean` on "\n".
- Sets the chunks to an empty list.
- Sets the current to an empty list.
- Sets the depth to 0.
- Sets the base indent to nothing (`undefined`).
- Sets the starts decl to `/^\s*(?:import\s+|type\s+|const\s+|(?:pure\s+)?(?:def|val)\s+)/`.
- Walks through each line in the lines:
  - Sets the indent to `line.length - line.trimStart().length`.
  - When the depth is 0 and `startsDecl.test(line)` and the base indent is missing or the indent is at most the base indent:
    - If `current.length`, appends `current.join("\n").trim()` to the chunks.
    - Updates the current to `[line]`.
    - Updates the base indent to the indent.
  - Otherwise:
    - If `current.length` or `line.trim()`, appends the line to the current.
  - For let i = 0; i < line.length; i++:
    - Sets the ch to the entry for `i` in line.
    - When the ch is '"':
      - Updates `i` to `skipQuotedString(line, i)`.
      - Skips to the next iteration.
    - When the ch is "(" or the ch is "[" or the ch is "{":
      - Increments the depth.
    - Otherwise:
      - If the ch is ")" or the ch is "]" or the ch is "}", updates the depth to `Math.max(0, depth - 1)`.
- If `current.length`, appends `current.join("\n").trim()` to the chunks.
- Filters the chunks to items `Boolean`.

*Source: [graph.ts:312–338](../../../../packages/studio/src/graph.ts#L312-L338)*

### `parseDeclChunk(chunk, block, out)`

*Takes `chunk` (text), `block` (`ParsedRuleBlock`), and `out` (`ParsedSpecData`).*

```mermaid
flowchart TD
    s1(["parseDeclChunk"])
    s2["chunk.match(/^import\s+([A-Za-z_]\w*)/)"]
    s1 --> s2
    s3{"the imp exists?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["chunk.match(/^type\s+([A-Za-z_]\w*)\s*=\s*([\…"]
    s3 --> s5
    s6{"the type match exists?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["chunk.match(/^const\s+([A-Za-z_]\w*)\s*:/)"]
    s6 --> s8
    s9{"the const match exists?"}
    s8 --> s9
    s10["Appends constMatch[1] to block.defs"]
    s9 -- "Yes" --> s10
    s11["chunk.match(/^(?:pure\s+)?val\s+([A-Za-z_]\w*…"]
    s9 --> s11
    s12{"the value match exists?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["chunk.match(/^(?:pure\s+)?def\s+([A-Za-z_]\w*…"]
    s12 --> s14
    s15{"the def head is missing?"}
    s14 --> s15
    s16["Return void"]
    s15 -- "Yes" --> s16
    s17["chunk.indexOf((, defHead.index)"]
    s15 --> s17
    s18["findMatching(chunk, openParen, (, ))"]
    s17 --> s18
    s19{"the close paren is below 0?"}
    s18 --> s19
    s20["Return void"]
    s19 -- "Yes" --> s20
    s21["Set name"]
    s19 --> s21
    s22["parseParams(chunk.slice(openParen + 1, closeP…"]
    s21 --> s22
    s23["chunk.slice(closeParen + 1)"]
    s22 --> s23
    s24["rest.indexOf(=)"]
    s23 --> s24
    s25{"the eq at is below 0?"}
    s24 --> s25
    s26["Return void"]
    s25 -- "Yes" --> s26
```

- Calls `chunk.match(/^import\s+([A-Za-z_]\w*)/)`.
- When the imp exists:
  - If `!out.imports.includes(imp[1])`, appends `imp[1]` to the out's imports.
  - Returns.
- Calls `chunk.match(/^type\s+([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/)`.
- When the type match exists:
  - Sets `[, name, body]` to the type match.
  - Appends the name to the block's defs.
  - Appends `{ name, body: body.trim(), ruleKey: block.key }` to the out's types.
  - Calls `parseEnumVariants(body)`.
  - If the variants exists, saves the name in the out's enums.
  - Calls `parseRecordFields(body)`.
  - If the fields exists, saves the name in the out's records.
  - Returns.
- Calls `chunk.match(/^const\s+([A-Za-z_]\w*)\s*:/)`.
- When the const match exists:
  - Appends `constMatch[1]` to the block's defs.
  - Returns.
- Calls `chunk.match(/^(?:pure\s+)?val\s+([A-Za-z_]\w*)(?:\s*:\s*([^=]+?))?\s*=\s*([\s\S]+)$/)`.
- When the value match exists:
  - Sets `[, name, type, body]` to the value match.
  - Appends the name to the block's defs.
  - Appends an object containing `name`, `body`, and `story` to the out's vals.
  - If the name starts with "fair_", saves `name.slice(5)` in the out's fairs.
  - When the name starts with "within_":
    - Parses `body.trim()` as a number.
    - If `n` is finite, saves `name.slice(7)` in the out's withins.
  - Returns.
- Calls `chunk.match(/^(?:pure\s+)?def\s+([A-Za-z_]\w*)\s*\(/)`.
- Returns if the def head is missing.
- Calls `chunk.indexOf("(", defHead.index)`.
- Calls `findMatching(chunk, openParen, "(", ")")`.
- Returns if the close paren is below 0.
- Sets the name to `defHead[1]`.
- Calls `parseParams(chunk.slice(openParen + 1, closeParen))`.
- Calls `chunk.slice(closeParen + 1)`.
- Calls `rest.indexOf("=")`.
- Returns if the eq at is below 0.
- Trims whitespace from `rest.slice(0, eqAt)`.
- Sets the return type to `collapse(retRaw.slice(1))` when the ret raw starts with ":", otherwise nothing (`undefined`).
- Trims whitespace from `rest.slice(eqAt + 1)`.
- Appends the name to the block's defs.
- Appends an object containing `name`, `returnType`, and `story` to the out's defs.

*Source: [graph.ts:340–389](../../../../packages/studio/src/graph.ts#L340-L389)*

### `parseSpecMarkdown(file, text)`

*Takes `file` (text) and `text` (text); returns `{ outline: ReturnType<typeof outlineOf>; parsed: ParsedSpecData; }`.*

```mermaid
flowchart TD
    s1(["parseSpecMarkdown"])
    s2["outlineOf(file, text)"]
    s1 --> s2
    s3["Set parsed"]
    s2 --> s3
    s4["For each story in outline.stories"]
    s3 --> s4
    s5(["Return { outline, parsed }"])
    s4 --> s5
```

- Calls `outlineOf(file, text)`.
- Sets the parsed to an object containing `imports`, `types`, `enums`, `records`, and `vals`.
- Walks through each story in the outline's stories:
  - Trims whitespace from `story.title`.
  - Calls `storyKey(sTitle)`.
  - Walks through each rule in its rules:
    - Trims whitespace from `rule.title`.
    - Calls `ruleKey(sTitle, rHeading)`.
    - Joins `itemsOf(rule.body).filter((i) => i.quint).map((i) => i.text)` with "\n\n".
    - Sets the block to an object containing `story`, `storyKey`, `heading`, `key`, and `quint`.
    - Appends the block to the parsed's rule blocks.
    - When the quint exists:
      - Walks through each chunk in `splitDeclarations(quint)`:
        - Calls `parseDeclChunk(chunk, block, parsed)`.
- Returns `outline` and `parsed`.

*Source: [graph.ts:391–411](../../../../packages/studio/src/graph.ts#L391-L411)*

### `extractSender(guardBody, roles)`

*Takes `guardBody` (optional text) and `roles` (list of text); returns optional text.*

Returns nothing (`undefined`) if the guard body is missing, calls `guardBody.match(/\bby\s*==\s*([A-Z][A-Za-z0-9_]*)\b/)`, and returns `eq[1]` when the eq exists and the roles' length is missing or `roles.includes(eq[1])`, otherwise returns nothing (`undefined`).

*Source: [graph.ts:413–418](../../../../packages/studio/src/graph.ts#L413-L418)*

### `extractFromStates(guardBody, stateParam, statusField, variants)`

*Takes `guardBody` (optional text), `stateParam` (text), `statusField` (text), and `variants` (list of text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["extractFromStates"])
    s2{"the guard body is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set escaped"]
    s2 --> s4
    s5["Filters [...guardBody.matchAll(new RegExp(\\b…"]
    s4 --> s5
    s6["Filters [...guardBody.matchAll(new RegExp(\\b…"]
    s5 --> s6
    s7{"eqMatches.length?"}
    s6 --> s7
    s8["new RegExp(not\\s*\\([^)]*\\b${escaped}\\s*…"]
    s7 -- "Yes" --> s8
    s9{"neqMatches.length?"}
    s7 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Returns nothing (`undefined`) if the guard body is missing.
- Sets the escaped to ``${escapeRegex(stateParam)}\\.${escapeRegex(statusField)}``.
- Filters `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*==\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"))]
    .map((m) => m[1])` ((v) => variants.includes(v)).
- Filters `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*!=\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"))]
    .map((m) => m[1])` ((v) => variants.includes(v)).
- When `eqMatches.length`:
  - Calls `new RegExp(`not\\s*\\([^)]*\\b${escaped}\\s*==`).test(guardBody)`.
  - Returns `[...new Set(eqMatches)]` if the is negated is missing.
- When `neqMatches.length`:
  - Sets the blocked to `new Set(neqMatches)`.
  - Filters the variants to items where the blocked does not contain `v`.
  - Returns the allowed if `allowed.length`.
- Returns nothing (`undefined`).

*Source: [graph.ts:420–437](../../../../packages/studio/src/graph.ts#L420-L437)*

### `parseIfExpr(expr)`

*Takes `expr` (text); returns optional `{ cond: string; thenBranch: string; elseBranch: string; }`.*

```mermaid
flowchart TD
    s1(["parseIfExpr"])
    s2["Trims whitespace from expr"]
    s1 --> s2
    s3{"the trimmed does not start with if?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["trimmed.indexOf(()"]
    s3 --> s5
    s6{"the open is below 0?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["findMatching(trimmed, open, (, ))"]
    s6 --> s8
    s9{"the close is below 0?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["collapse(trimmed.slice(open + 1, close))"]
    s9 --> s11
    s12["Trims whitespace from trimmed.slice(close + 1)"]
    s11 --> s12
    s13["Set else at"]
    s12 --> s13
    s14["scanTopLevel(rest, (i) = { if (rest.startsWit…"]
    s13 --> s14
    s15{"the else at is below 0?"}
    s14 --> s15
    s16["Return undefined"]
    s15 -- "Yes" --> s16
    s17(["Return { cond, thenBranch: rest.slice(0, e…"])
    s15 --> s17
```

- Trims whitespace from `expr`.
- Returns nothing (`undefined`) if the trimmed does not start with "if".
- Calls `trimmed.indexOf("(")`.
- Returns nothing (`undefined`) if the open is below 0.
- Calls `findMatching(trimmed, open, "(", ")")`.
- Returns nothing (`undefined`) if the close is below 0.
- Calls `collapse(trimmed.slice(open + 1, close))`.
- Trims whitespace from `trimmed.slice(close + 1)`.
- Sets the else at to -1.
- Calls `scanTopLevel(rest, (i) => { if (rest.startsWith("else", i) && (i === 0 || /\W/.test(res…`.
- Returns nothing (`undefined`) when the else at is below 0, otherwise returns an object containing `cond` and `elseBranch`.

*Source: [graph.ts:439–457](../../../../packages/studio/src/graph.ts#L439-L457)*

### `extractFieldExpr(body, field)`

*Takes `body` (text) and `field` (text); returns optional text.*

- For let i = 0; i < body.length; i++:
  - When the entry for `i` in body is "{":
    - Calls `findMatching(body, i, "{", "}")`.
    - Calls `body.slice(i + 1, close > i ? close : body.length)`.
    - Walks through each part in `splitTopLevel(inner, ",")`:
      - Calls `part.indexOf(":")`.
      - If `!(at < 0)`, if `part.slice(0, at).trim()` is the field, trims whitespace from `part.slice(at + 1)`.
- Returns nothing (`undefined`).

*Source: [graph.ts:459–471](../../../../packages/studio/src/graph.ts#L459-L471)*

### `extractTargetBranches(body, statusField, variants, enumParam?)`

*Takes `body` (text), `statusField` (text), `variants` (list of text), and optional `enumParam` (text); returns list of `{ to: string; condition?: string; isParam?: boolean; }`.*

```mermaid
flowchart TD
    s1(["extractTargetBranches"])
    s2["Trims whitespace from body"]
    s1 --> s2
    s3["parseIfExpr(trimmed)"]
    s2 --> s3
    s4{"the top if exists?"}
    s3 --> s4
    s5["Maps each item of extractTargetBranches(top…"]
    s4 -- "Yes" --> s5
    s6["extractFieldExpr(trimmed, statusField)"]
    s4 --> s6
    s7{"the value is missing?"}
    s6 --> s7
    s8["Return [{ to: __SELF__ }]"]
    s7 -- "Yes" --> s8
    s9["parseIfExpr(value)"]
    s7 --> s9
    s10{"the value if exists?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Trims whitespace from value"]
    s10 --> s12
    s13{"variants.includes(clean)?"}
    s12 --> s13
    s14["Return [{ to: clean }]"]
    s13 -- "Yes" --> s14
    s15{"the enum parameter exists and the clean is …?"}
    s13 --> s15
    s16["Return [{ to: __PARAM__, isParam: true }]"]
    s15 -- "Yes" --> s16
    s17(["Return [{ to: __SELF__ }]"])
    s15 --> s17
```

- Trims whitespace from `body`.
- Calls `parseIfExpr(trimmed)`.
- When the top if exists:
  - Transforms each item of `extractTargetBranches(topIf.thenBranch, statusField, variants, enumParam)`.
  - Transforms each item of `extractTargetBranches(topIf.elseBranch, statusField, variants, enumParam)`.
  - Returns `[...yes, ...no]`.
- Calls `extractFieldExpr(trimmed, statusField)`.
- Returns `[{ to: "__SELF__" }]` if the value is missing.
- Calls `parseIfExpr(value)`.
- When the value if exists:
  - Sets the out to an empty list.
  - Trims whitespace from `valIf.thenBranch`.
  - Trims whitespace from `valIf.elseBranch`.
  - If `variants.includes(t)`, appends `{ to: t, condition: valIf.cond }` to the out.
  - If `variants.includes(e)`, appends `{ to: e, condition: `not(${valIf.cond})` }` to the out.
  - Returns `out.length ? out : [{ to: "__SELF__" }]`.
- Trims whitespace from `value`.
- Returns `[{ to: clean }]` if `variants.includes(clean)`.
- Returns `[{ to: "__PARAM__", isParam: true }]` when the enum parameter exists and the clean is the enum parameter, otherwise returns `[{ to: "__SELF__" }]`.

*Source: [graph.ts:473–498](../../../../packages/studio/src/graph.ts#L473-L498)*

### `extractScopedStates(expr, statusField, variants)`

*Takes `expr` (text), `statusField` (text), and `variants` (list of text); returns list of text.*

- Calls `expr.indexOf("implies")`.
- Returns an empty list if the implies at is below 0.
- Calls `expr.slice(0, impliesAt)`.
- Filters `[...lhs.matchAll(new RegExp(`\\.${escapeRegex(statusField)}\\s*==\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"))]
    .map((m) => m[1])` ((v) => variants.includes(v)).
- Returns `[...new Set(found)]`.

*Source: [graph.ts:500–507](../../../../packages/studio/src/graph.ts#L500-L507)*

### `collectGoals(defs, nodeMap?, targetOf?)`

*Takes `defs` (list of `ParsedDef`), optional `nodeMap` (map from text to `GraphNode`), and optional `targetOf` (optional function returning `{ id: string; exact: boolean }`); returns list of `{ name: string; heading: string; expr: string; ruleKey: string; }`.*

```mermaid
flowchart TD
    s1(["collectGoals"])
    s2["Set goals"]
    s1 --> s2
    s3["For each def in defs"]
    s2 --> s3
    s4(["Return goals"])
    s3 --> s4
```

- Sets the goals to an empty list.
- Walks through each def in the defs:
  - When `/^sometimes[A-Z]/.test(def.name)`:
    - Calls `collapse(def.body)`.
    - Appends an object containing `name`, `heading`, and `expr` to the goals.
    - Sets the hit to `targetOf(expr)` when the node map exists and the target of exists, otherwise nothing (`undefined`).
    - If the hit exists and `nodeMap?.has(hit.id)` and `hit.exact` or `!nodeMap.get(hit.id)!.goal`, updates `nodeMap.get(hit.id)!.goal = def.ruleHeading`.
- Returns the goals.

*Source: [graph.ts:525–541](../../../../packages/studio/src/graph.ts#L525-L541)*

### `makeEdge(tr, guardDef, roles, from, to, extra?)`

*Takes `tr` (`ParsedDef`), `guardDef` (optional `ParsedDef`), `roles` (list of text), `from` (text), `to` (text), and optional `extra` (`{ idSuffix?: string; condition?: string; liveness?: GraphEd…`); returns `GraphEdge`.*

- Sets the guard expr to `collapse(guardDef.body)` when the guard def exists, otherwise nothing (`undefined`).
- Calls `extractSender(guardExpr, roles)`.
- Filters `tr.params.slice(1)` to items where its name is not "by".
- Sets the quint to ``${guardDef.quint}\n${tr.quint}`` when the guard def exists, otherwise the tr's quint.
- Returns an object containing `id`, `from`, `to`, `name`, and `from`.

*Source: [graph.ts:543–571](../../../../packages/studio/src/graph.ts#L543-L571)*

### `buildEnumProjection(ctx, stateType, statusField, statusEnumType, variants)`

*Takes `ctx` (`ProjectionContext`), `stateType` (text), `statusField` (text), `statusEnumType` (text), and `variants` (list of text); returns `ProjectionOutput`.*

- Sets `{ parsed, initialObj, transitions, guar…` to the ctx.
- Sets the initial status to whether `typeof initialObj?.[statusField]` is "string" and `variants.includes(initialObj[statu…`.
- Sets the node map to `new Map<string, GraphNode>(variants.map((v) => [v, { id: v, label: v, ...(v === ini…`.
- Sets the global invariants to an empty list.
- Walks through each def in the parsed's defs:
  - When `/^always[A-Z]/.test(def.name)`:
    - Calls `collapse(def.body)`.
    - Calls `extractScopedStates(expr, statusField, variants)`.
    - When `scoped.length`:
      - Walks through each st in the scoped:
        - Appends the def's rule heading to `nodeMap.get(st)?.invariants`.
    - Otherwise:
      - Appends an object containing `name`, `heading`, and `expr` to the global invariants.
- Calls `escapeRegex(statusField)`.
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const pureMatch = expr.match(new RegExp(…`.
- Sets the liveness by from to `new Map<string, { rule: string; within?: number }>()`.
- Walks through each def in the parsed's defs:
  - When `/^leadsTo[A-Z]/.test(def.name)`:
    - Walks through each st in `extractScopedStates(collapse(def.body), statusField, varian…`:
      - Saves the st in the liveness by from.
- Sets the from count by state to `new Map<string, number>()`.
- Walks through each `u` in the transitions:
  - Calls `extractFromStates(guards.get(u.name)?.body, u.params[0]?.name ?? "s", statusField, vari…`.
  - When the u from exists:
    - Walks through each st in `new Set(uFrom)`:
      - Saves the st in the from count by state.
- Sets the edges to an empty list.
- Walks through each tr in the transitions:
  - Looks up its name in the guards.
  - Sets the guard expr to `collapse(guardDef.body)` when the guard def exists, otherwise nothing (`undefined`).
  - Sets the state parameter to tr.params[0]?.name ?? "s.
  - Sets the enum parameter to `tr.params.slice(1).find((p) => p.type === statusEnumType && p.name !== "by")?.name`.
  - Calls `extractTargetBranches(tr.body, statusField, variants, enumParam)`.
  - Sets the from states to `extractFromStates(guardExpr, stateParam, statusField, variants)` (falling back to `extractFromState…`).
  - When `branches.some((b) => b.isParam)` and the enum parameter exists:
    - Calls `escapeRegex(stateParam)`.
    - Calls `escapeRegex(enumParam)`.
    - Calls `guardExpr?.match(new RegExp(`not\\s*\\(\\s*${sp}\\.${escapedStatus}\\s*==\\s*([A-Z]\\w*…`.
    - Calls `Boolean(guardExpr && new RegExp(`${sp}\\.${escapedStatus}\\s*!=\\s*${ep}`).test(guardEx…`.
    - Walks through each from in `fromStates ?? variants`:
      - Walks through each to in the variants:
        - If the no same exists and the from is not the to, if `!(forbid && forbid[1] === from && forbid[2] === to)`, appends `makeEdge(tr, guardDef, roles, from, to)` to the edges.
    - Skips to the next iteration.
  - Sets the sources to the from states (falling back to `[initialStatus]`).
  - Walks through each from in the sources:
    - For let bi = 0; bi < branches.length; bi++:
      - Sets the branch to the entry for the bi in branches.
      - Sets the to to the from when the branch's to is "__SELF__", otherwise the branch's to.
      - Calls `parsed.fairs.get(tr.name)`.
      - Looks up the from in the liveness by from.
      - Sets the liveness to whether the live exists and the from is not the to and `(fair || fromCountByState.get(from)` is `1) ? { rule: live.ru…`.
      - Appends `makeEdge(tr, guardDef, roles, from, to, { idSuffix: branche…` to the edges.
- Returns an object containing `nodes`, `edges`, and `goals`.

*Source: [graph.ts:573–667](../../../../packages/studio/src/graph.ts#L573-L667)*

### `projectedMeta(boolField, listField)`

*Takes `boolField` (text) and `listField` (text); returns `{ meta: ProjectedSpec; labels: Record<string, string>; }`.*

- Sets the is online to boolField === "online.
- Calls `["pending", "queue", "queued"].includes(listField)`.
- Sets the b true to "Online" when the is online exists, otherwise `cap(boolField)`.
- Sets the b false to "Offline" when the is online exists, otherwise ``Not ${boolField}``.
- Sets the l empty to "Synced" when the is queue exists, otherwise ``Empty ${listField}``.
- Sets the l some to "Queued" when the is queue exists, otherwise ``Has ${listField}``.
- Sets the IDs to whether the is online exists and `isQueue ? { tf: "online_synced", tt: "online_queued", ff: "offline_sync…`.
- Returns an object containing `meta`, `boolField`, `ids`, `labels`, and `bTrue`.

*Source: [graph.ts:675–694](../../../../packages/studio/src/graph.ts#L675-L694)*

### `buildProjectedProjection(ctx, boolField, listField)`

*Takes `ctx` (`ProjectionContext`), `boolField` (text), and `listField` (text); returns `ProjectionOutput`.*

```mermaid
flowchart TD
    s1(["buildProjectedProjection"])
    s2["Set { parsed, initialObj, transitions, guar…"]
    s1 --> s2
    s3["projectedMeta(boolField, listField)"]
    s2 --> s3
    s4["Set init bool"]
    s3 --> s4
    s5["Set init list"]
    s4 --> s5
    s6["Set init ID"]
    s5 --> s6
    s7["Set predicates"]
    s6 --> s7
    s8["Maps each item of [meta.ids.tf, meta.ids.tt, …"]
    s7 --> s8
    s9["Set node map"]
    s8 --> s9
    s10["Maps each item of parsed.defs .filter((d) = /…"]
    s9 --> s10
    s11["escapeRegex(boolField)"]
    s10 --> s11
    s12["escapeRegex(listField)"]
    s11 --> s12
    s13["collectGoals(parsed.defs, nodeMap, (expr) = {…"]
    s12 --> s13
    s14["Set edges"]
    s13 --> s14
    s15["Set idFor(b, nonEmpty)"]
    s14 --> s15
    s16["For each tr in transitions"]
    s15 --> s16
    s17(["Return { nodes, edges, globalInvariants, g…"])
    s16 --> s17
```

- Sets `{ parsed, initialObj, transitions, guar…` to the ctx.
- Calls `projectedMeta(boolField, listField)`.
- Sets the init bool to the entry for the bool field in initialObj when `typeof initialObj?.[boolField]` is "boolean", otherwise true.
- Sets the init list to whether `initialObj[listField].length` exceeds 0 when `initialObj?.[listField]` is an array, otherwise false.
- Sets the init ID to `(initList ? meta.ids.tt : meta.ids.tf)` when the init bool exists, otherwise `(initList ? meta.ids.ft : meta.…`.
- Sets the predicates to an object containing `boolField` and `listField`.
- Transforms each item of `[meta.ids.tf, meta.ids.tt, meta.ids.ff, meta.ids.ft]`.
- Sets the node map to `new Map(nodes.map((n) => [n.id, n]))`.
- Transforms each item of `parsed.defs
    .filter((d) => /^always[A-Z]/.test(d.name))`.
- Calls `escapeRegex(boolField)`.
- Calls `escapeRegex(listField)`.
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const negBool = new RegExp(`not\\s*\\(\\…`.
- Sets the edges to an empty list.
- Helper **`idFor(b, nonEmpty)`** — Returns `b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (nonEmpty ? meta.ids.ft : meta.ids.ff)`.
- Walks through each tr in the transitions:
  - Looks up its name in the guards.
  - Sets the guard expr to `collapse(guardDef.body)` when the guard def exists, otherwise nothing (`undefined`).
  - Sets the state parameter to tr.params[0]?.name ?? "c.
  - Calls `escapeRegex(stateParam)`.
  - Calls `Boolean(guardExpr && new RegExp(`(?:not\\s*\\(\\s*${sp}\\.${escBool}\\s*\\)|${sp}\\.${e…`.
  - Sets the request true to whether the request false is missing and `Boolean(guardExpr && new RegExp(`\\b${sp}\\.${escBool}\\b`).test(guard…`.
  - Sets the bool inputs to `[true]` when the request true exists, otherwise `reqFalse ? [false] : [true, false]`.
  - Calls `extractFieldExpr(tr.body, boolField)`.
  - Helper **`nextBool(b)`** — Returns whether `boolAssign === "true" ? true : boolAssign === "false" ? false : b`.
  - Sets the list assign to extractFieldExpr(tr.body, listField) ?? ".
  - Calls `/\.(?:append|concat)\s*\(/.test(listAssign)`.
  - Calls `/\b(?:without|drop|tail|take)\s*\(|\.select\s*\(|^List\(\s*\)$/.test(listAssign)`.
  - Sets the pairs to an empty list.
  - Walks through each `b` in the bool inputs:
    - Calls `nextBool(b)`.
    - When the adds list exists:
      - Appends `[idFor(b, false), idFor(nb, true)]` to the pairs.
      - If `b` is missing, appends `[idFor(b, true), idFor(nb, true)]` to the pairs.
    - Otherwise:
      - When the removes list exists:
        - Appends `[idFor(b, true), idFor(nb, false)]` to the pairs.
      - Otherwise:
        - When the nb is not `b`:
          - Appends `[idFor(b, false), idFor(nb, false)]` to the pairs.
        - Otherwise:
          - Appends `[idFor(b, false), idFor(nb, false)]` to the pairs.
  - Walks through each entry (`from` and `to`) in the pairs:
    - Appends `makeEdge(tr, guardDef, roles, from, to)` to the edges.
- Returns an object containing `nodes`, `globalInvariants`, `projectionLabel`, and `boolField`.

*Source: [graph.ts:696–768](../../../../packages/studio/src/graph.ts#L696-L768)*

### `chooseProjection(parsed, stateType, stateFields, guards)`

*Takes `parsed` (`ParsedSpecData`), `stateType` (optional text), `stateFields` (list of `{ name: string; type: string }`), and `guards` (map from text to `ParsedDef`); returns `{ kind: "enum"; statusField: string; enumType: string; variants: string[]; } | { kind: "projected"; boolField: string; listField: string; } | { kind: "topology"; } | { kind: "libr…`.*

```mermaid
flowchart TD
    s1(["chooseProjection"])
    s2["Checks whether any item in parsed.vals matche…"]
    s1 --> s2
    s3{"the has initial is missing?"}
    s2 --> s3
    s4["Return { kind: library }"]
    s3 -- "Yes" --> s4
    s5["Filters stateFields ((f) = parsed.enums.has(f…"]
    s3 --> s5
    s6["Maps each item of [...guards.values()] ((g) =…"]
    s5 --> s6
    s7["Set picked enum"]
    s6 --> s7
    s8{"the picked enum exists?"}
    s7 --> s8
    s9["Return { kind: enum, statusField: pickedEnu…"]
    s8 -- "Yes" --> s9
    s10["Filters stateFields ((f) = f.type === bool)"]
    s8 --> s10
    s11["Filters stateFields ((f) = /^(?:List/Set)\[/.…"]
    s10 --> s11
    s12{"boolFields.length and listFields.length?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return stateType // hasInitial ? { kind: t…"])
    s12 --> s14
```

- Checks whether any item in the parsed's vals has name matches "initial".
- Returns a `"library"` record if the has initial is missing.
- Filters the state fields to items where the parsed's enums already contains its type.
- Extracts each item's body from `[...guards.values()]`.
- Sets the picked enum to `enumFields.find((f) => LIFECYCLE_FIELDS.has(f.name))` (falling back to `enumFields.find((f) => guar…`).
- Returns a `"enum"` record with `statusField`, `enumType` and `variants` if the picked enum exists.
- Filters the state fields to items whose type matches "bool".
- Filters the state fields to items where `/^(?:List|Set)\[/.test(f.type)`.
- When `boolFields.length` and `listFields.length`:
  - Sets the bool field to `PRIMARY_BOOL_FIELDS.find((n) => boolFields.some((f) => f.name === n))` (falling back to `boolFields…`).
  - Sets the list field to `PRIMARY_LIST_FIELDS.find((n) => listFields.some((f) => f.name === n))` (falling back to `listFields…`).
  - Returns a `"projected"` record with `boolField`.
- Returns whether the state type exists or `hasInitial ? { kind: "topology" } : { kind: "library" }`.

*Source: [graph.ts:770–796](../../../../packages/studio/src/graph.ts#L770-L796)*

### `roleOfRule(block, transitions, guards)`

*Takes `block` (`ParsedRuleBlock`), `transitions` (set of text), and `guards` (set of text); returns `RuleRole`.*

```mermaid
flowchart TD
    s1(["roleOfRule"])
    s2{"block.defs.some((d) = transitions.has(d) //…?"}
    s1 --> s2
    s3["Return transition"]
    s2 -- "Yes" --> s3
    s4{"block.defs.some((d) = /^always[A-Z]/.test(d…?"}
    s2 --> s4
    s5["Return always"]
    s4 -- "Yes" --> s5
    s6{"block.defs.some((d) = /^step[A-Z]/.test(d))?"}
    s4 --> s6
    s7["Return step"]
    s6 -- "Yes" --> s7
    s8{"block.defs.some((d) = /^sometimes[A-Z]/.tes…?"}
    s6 --> s8
    s9["Return sometimes"]
    s8 -- "Yes" --> s9
    s10{"block.defs.some((d) = /^leadsTo[A-Z]/.test(…?"}
    s8 --> s10
    s11["Return leadsTo"]
    s10 -- "Yes" --> s11
    s12{"block.defs.some((d) = /^law[A-Z]/.test(d))?"}
    s10 --> s12
    s13["Return law"]
    s12 -- "Yes" --> s13
    s14{"block.defs.some((d) = /^refines[A-Z]/.test(…?"}
    s12 --> s14
    s15["Return refines"]
    s14 -- "Yes" --> s15
    s16{"the block's story is Domain or block.defs.i…?"}
    s14 --> s16
    s17["Return domain"]
    s16 -- "Yes" --> s17
    s18(["Return helper"])
    s16 --> s18
```

- Returns "transition" if `block.defs.some((d) => transitions.has(d) || guards.has(d))`.
- Returns "always" if `block.defs.some((d) => /^always[A-Z]/.test(d))`.
- Returns "step" if `block.defs.some((d) => /^step[A-Z]/.test(d))`.
- Returns "sometimes" if `block.defs.some((d) => /^sometimes[A-Z]/.test(d))`.
- Returns "leadsTo" if `block.defs.some((d) => /^leadsTo[A-Z]/.test(d))`.
- Returns "law" if `block.defs.some((d) => /^law[A-Z]/.test(d))`.
- Returns "refines" if `block.defs.some((d) => /^refines[A-Z]/.test(d))`.
- Returns "domain" when the block's story is "Domain" or `block.defs.includes("initial")` or `/^type\s+/m.test(block.quint)`, otherwise returns "helper".

*Source: [graph.ts:798–808](../../../../packages/studio/src/graph.ts#L798-L808)*

### `enrichMeta(file, outline, parsed, edges, transitions, guards, components?, journeys?)`

*Takes `file` (text), `outline` (`ReturnType<typeof outlineOf>`), `parsed` (`ParsedSpecData`), `edges` (list of `GraphEdge`), `transitions` (list of `ParsedDef`), `guards` (map from text to `ParsedDef`), optional `components` (`ComponentIndex`), and optional `journeys` (list of `Citation`); returns `{ stories: Record<string, StoryMeta>; rules: Record<string, RuleMeta>; specComponents: { id: string; name: string; file: string; }[]; }`.*

- Calls `normSpec(file)`.
- Sets the all components to `components?.components` (falling back to an empty list).
- Sets the spec comps map to `new Map<string, { id: string; name: string; file: string }>()`.
- Sets the comps by cited heading to `new Map<string, { id: string; name: string; file: string }[]>()`.
- Sets the same spec comps to an empty list.
- Walks through each `c` in the all components:
  - Sets the cited headings to `new Set<string>()`.
  - Walks through each cit in `c.citations ?? []`:
    - When `normSpec(cit.spec)` is the target file:
      - Adds its heading to the cited headings.
      - Looks up its heading in the comps by cited heading.
      - If the list is missing, saves its heading in the comps by cited heading.
      - Appends `{ id: c.id, name: c.name, file: c.source.file }` to the list.
  - Calls `Boolean(c.model && normSpec(c.model.spec) === targetFile)`.
  - When the model matches exists or the cited headings' size exceeds 0:
    - Saves its ID in the spec comps map.
    - Appends an object containing `id`, `name`, and `file` to the same spec comps.
- Sets the trans set to `new Set(transitions.map((t) => t.name))`.
- Sets the guard name set to `new Set([...guards.values()].map((g) => g.name))`.
- Sets the test files by heading to `new Map<string, Set<string>>()`.
- Walks through each `c` in `journeys ?? []`:
  - When `normSpec(c.spec)` is the target file:
    - Looks up its heading in the test files by heading.
    - If the set is missing, saves its heading in the test files by heading.
    - Calls `set.add(c.at.replace(/:\d+$/, ""))`.
- Helper **`testFilesFor(heading)`** — Returns `[...(testFilesByHeading.get(heading) ?? [])]`.
- Sets the first edge by rule key to `new Map<string, GraphEdge>()`.
- Sets the edges by story to `new Map<string, GraphEdge[]>()`.
- Walks through each `e` in the edges:
  - If `e.ruleKey` and the first edge by rule key does not contain its rule key, saves its rule key in the first edge by rule key.
  - When `e.story`:
    - Looks up its story in the edges by story.
    - If the list is missing, saves its story in the edges by story.
    - Appends `e` to the list.
- Sets the heading counts to `new Map<string, number>()`.
- Walks through each item in the parsed's rule blocks:
  - Saves the heading in the heading counts.
- Sets the blocks by story key to `new Map<string, ParsedRuleBlock[]>()`.
- Sets the rules to an empty object.
- Walks through each block in the parsed's rule blocks:
  - Looks up its story key in the blocks by story key.
  - If the sb is missing, saves its story key in the blocks by story key.
  - Appends the block to the sb.
  - Calls `roleOfRule(block, transSet, guardNameSet)`.
  - Looks up its key in the first edge by rule key.
  - Sets the defs set to `new Set(block.defs)`.
  - Sets the linked comps to an empty list.
  - Walks through each `c` in the same spec comps:
    - Calls `c.citedHeadings.has(block.heading)`.
    - Sets the symbols to `c.uses.filter((sym) => defsSet.has(sym))` when its uses is non-empty, otherwise an empty list.
    - If the cites rule exists or the symbols is non-empty, appends an object containing `id`, `name`, `file`, and `symbols` to the linked comps.
  - Finds the entry in `block.quint.split("\n").map((l) => l.trim())` where `l` exists and `l` does not start with "//".
  - Updates `rules[block.key] = { key: block.key, story: block.story, heading: block.headin…`.
- Sets the stories to an empty object.
- Walks through each story in the outline's stories:
  - Trims whitespace from `story.title`.
  - Calls `storyKey(title)`.
  - Sets the story blocks to `blocksByStoryKey.get(sKey)` (falling back to an empty list).
  - Sets the story edges to `edgesByStory.get(title)` (falling back to an empty list).
  - Sets the states to `[...new Set(storyEdges.flatMap((e) => [e.from, e.to]))]`.
  - Sets the trans names to `[...new Set(storyEdges.map((e) => e.name))]`.
  - Calls `storyBlocks.flatMap((b) => b.defs)`.
  - Sets the comp map to `new Map<string, { id: string; name: string; file: string }>()`.
  - Walks through each `b` in the story blocks:
    - Walks through each `c` in `rules[b.key]?.components ?? []`:
      - Saves its ID in the comp map.
  - Walks through each `c` in `compsByCitedHeading.get(title) ?? []`:
    - Saves its ID in the comp map.
  - Sets the tests to `[...new Set([...testFilesFor(title), ...storyBlocks.flatMap((b) => rules[b.key]?.te…`.
  - Updates `stories[sKey] = { key: sKey, title, states, transitions: transNames, counts…`.
- Returns an object containing `stories` and `specComponents`.

*Source: [graph.ts:810–933](../../../../packages/studio/src/graph.ts#L810-L933)*

### `graphOfSpec(file, specDir, text, components?, journeys?)`

Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.

*Takes `file` (text), `specDir` (text), `text` (text), optional `components` (`ComponentIndex`), and optional `journeys` (list of `Citation`); returns `SpecModelGraph`.*

```mermaid
flowchart TD
    s1(["graphOfSpec"])
    s2["safeModuleName(file, specDir)"]
    s1 --> s2
    s3["parseSpecMarkdown(file, text)"]
    s2 --> s3
    s4["Finds the matching item in parsed.vals ((v) =…"]
    s3 --> s4
    s5["Set initial parsed"]
    s4 --> s5
    s6["Set initial object"]
    s5 --> s6
    s7["Set state type"]
    s6 --> s7
    s8{"the state type is missing and the initial o…?"}
    s7 --> s8
    s9["Joins Object.keys(initialObj).sort() with ,"]
    s8 -- "Yes" --> s9
    s10["Set state fields"]
    s8 --> s10
    s11["Set output types"]
    s10 --> s11
    s12{"the state type exists?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["Set rule prefix"]
    s12 --> s14
    s15["Set transitions"]
    s14 --> s15
    s16["Set guards"]
    s15 --> s16
    s17["For each tr in transitions"]
    s16 --> s17
    s18["Set sender parameter"]
    s17 --> s18
    s19["Set roles"]
    s18 --> s19
    s20["Set role type"]
    s19 --> s20
    s21["Maps each item of parsed.defs .filter((d) = /…"]
    s20 --> s21
    s22["chooseProjection(parsed, stateType, stateFiel…"]
    s21 --> s22
    s23["Set ctx"]
    s22 --> s23
    s24["Set nodes"]
    s23 --> s24
    s25["Set edges"]
    s24 --> s25
```

- Calls `safeModuleName(file, specDir)`.
- Calls `parseSpecMarkdown(file, text)`.
- Finds the entry in the parsed's vals whose name matches "initial".
- Sets the initial parsed to `parseQuintValue(initialVal.body)` when the initial value exists, otherwise nothing (`undefined`).
- Sets the initial object to whether the initial parsed exists and the initial parsed is an object and `!Array.isArray(initialParsed)…`.
- Sets the state type to `initialVal?.type`.
- When the state type is missing and the initial object exists:
  - Joins `Object.keys(initialObj).sort()` with ",".
  - Walks through each entry (`name` and `fields`) in the parsed's records:
    - When `fields.map((f) => f.name).sort().join(",") === initKeys`:
      - Updates the state type to the name.
      - Exits the loop.
- Sets the state fields to whether the state type exists and `parsed.records.get(stateType)` or `[]`.
- Sets the output types to `new Set<string>()`.
- When the state type exists:
  - Walks through each entry (`name` and `fields`) in the parsed's records:
    - If the fields' length is 2 and `fields.some((f) => f.name === "state" && f.type === stateType)` and `fields.some((f) => f.name === "out")`, adds the name to the output types.
- Sets the rule prefix to `/^(?:always|sometimes|step|leadsTo|law|refines|can)[A-Z]/`.
- Sets the transitions to an empty list when the initial value is missing, otherwise `parsed.defs.filter((d) => { if (rulePrefix.test(d.name) || d.par…`.
- Sets the guards to `new Map<string, ParsedDef>()`.
- Walks through each tr in the transitions:
  - Finds the entry in the parsed's defs whose name matches ``can${cap(tr.name)}``.
  - If `g` exists, saves its name in the guards.
- Sets the sender parameter to `transitions.flatMap((t) => t.params.filter((p) => p.name === "by"))[0]`.
- Sets the roles to whether the sender parameter exists and `parsed.enums.get(senderParam.type)` (falling back to an empty list).
- Sets the role type to `senderParam?.type` when the roles is non-empty, otherwise nothing (`undefined`).
- Transforms each item of `parsed.defs
    .filter((d) => /^step[A-Z]/.test(d.name))`.
- Calls `chooseProjection(parsed, stateType, stateFields, guards)`.
- Sets the ctx to `parsed`, `initialObj`, `transitions`, `guards`, and `roles`.
- Sets the nodes to an empty list.
- Sets the edges to an empty list.
- Sets the global invariants to nothing (`undefined`).
- Sets the goals to nothing (`undefined`).
- Sets the projection label to "Library (no state machine)".
- Sets the status field to nothing (`undefined`).
- When the proj is an enum:
  - Updates the status field to the proj's status field.
  - Updates `{ nodes, edges, globalInvariants, goals… = buildEnumProjection( ctx, stateType ?? "State", proj.status…`.
- Otherwise:
  - When the proj is a projected:
    - Updates `{ nodes, edges, globalInvariants, goals… = buildProjectedProjection( ctx, proj.boolField, proj.listFie…`.
  - Otherwise:
    - When the proj is a topology:
      - Sets the hub ID to stateType ?? "State.
      - Updates the projection label to ``Action topology: ${hubId}``.
      - Updates the global invariants to `parsed.defs.filter((d) => /^always[A-Z]/.test(d.name)) .map…`.
      - Updates the goals to `collectGoals(parsed.defs)`.
      - Updates the nodes to `[{ id: hubId, label: hubId, initial: true, invariants: glob…`.
      - Updates the edges to `transitions.map((tr) => makeEdge(tr, guards.get(tr.name), r…`.
    - Otherwise:
      - Updates the global invariants to `parsed.defs.filter((d) => /^always[A-Z]/.test(d.name)) .map…`.
      - Updates the goals to `collectGoals(parsed.defs)`.
- Calls `enrichMeta(file, outline, parsed, edges, transitions, guards, components, journeys)`.
- Returns an object containing `file`, `stateType`, and `stateFields`.

*Source: [graph.ts:936–1027](../../../../packages/studio/src/graph.ts#L936-L1027)*

### `safeContainedFile(realRoot, baseDir, candidate)`

*Takes `realRoot` (text), `baseDir` (text), and `candidate` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["safeContainedFile"])
    s2{"!fs.existsSync(baseDir) or !fs.existsSync(c…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set real base"]
    s2 --> s4
    s5["Set real candidate"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7{"the real base is not the real root and the …?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9{"the real candidate is not the real base and…?"}
    s7 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11(["Return fs.statSync(realCandidate, { throwI…"])
    s9 --> s11
```

- Returns nothing (`undefined`) if `!fs.existsSync(baseDir)` or `!fs.existsSync(candidate)`.
- Sets the real base to nothing (`undefined`).
- Sets the real candidate to nothing (`undefined`).
- Tries the following:
  - Updates the real base to `fs.realpathSync(baseDir)`.
  - Updates the real candidate to `fs.realpathSync(candidate)`.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`) if the real base is not the real root and the real base does not start with `${realRoot}${path.sep}`.
- Returns nothing (`undefined`) when the real candidate is not the real base and the real candidate does not start with `${realBase}${path.sep}`, otherwise returns `fs.statSync(realCandidate, { throwIfNoEntry: false })?.isFile() ? realCandidate : undefin…`.

*Source: [graph.ts:1029–1042](../../../../packages/studio/src/graph.ts#L1029-L1042)*

### `locateGenModule(root, moduleName)`

*Takes `root` (text) and `moduleName` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["locateGenModule"])
    s2{"!/^[A-Za-z0-9_]+$/.test(moduleName)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set real root"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Set cache directory"]
    s5 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
    s8["Builds path from root / cacheDir / oracle"]
    s7 --> s8
    s9["safeContainedFile(realRoot, oracleDir, path.j…"]
    s8 --> s9
    s10{"the from oracle exists?"}
    s9 --> s10
    s11["Return fromOracle"]
    s10 -- "Yes" --> s11
    s12["Builds path from root / gen"]
    s10 --> s12
    s13["safeContainedFile(realRoot, directDir, path.j…"]
    s12 --> s13
    s14{"the direct exists?"}
    s13 --> s14
    s15["Return direct"]
    s14 -- "Yes" --> s15
    s16["Set dirs"]
    s14 --> s16
    s17["Protected scope + error handlers"]
    s16 --> s17
    s18["For each dir in dirs"]
    s17 --> s18
    s19(["Return undefined"])
    s18 --> s19
```

- Returns nothing (`undefined`) if `!/^[A-Za-z0-9_]+$/.test(moduleName)`.
- Sets the real root to nothing (`undefined`).
- Tries to updates the real root to `fs.realpathSync(root)`; if that fails, returns nothing (`undefined`).
- Sets the cache directory to ".spec-cache".
- Tries to updates the cache directory to `loadConfig(root).cacheDir`; if that fails, handles it with ``.
- Builds a temporary path alongside the destination.
- Calls `safeContainedFile(realRoot, oracleDir, path.join(oracleDir, `${moduleName}.ts`))`.
- Returns the from oracle if the from oracle exists.
- Builds a temporary path alongside the destination.
- Calls `safeContainedFile(realRoot, directDir, path.join(directDir, `${moduleName}.ts`))`.
- Returns the direct if the direct exists.
- Sets the dirs to nothing (`undefined`).
- Tries to updates the dirs to `codeDirs(root)`; if that fails, updates the dirs to an empty list.
- Walks through each directory in the dirs:
  - When the directory exists:
    - Builds a temporary path alongside the destination.
    - Calls `safeContainedFile(realRoot, ownerGenDir, path.join(ownerGenDir, `${moduleName}.ts`))`.
    - Returns the found if the found exists.
- Returns nothing (`undefined`).

*Source: [graph.ts:1044–1068](../../../../packages/studio/src/graph.ts#L1044-L1068)*

### `failPending(handle, error)`

*Takes `handle` (`SimWorkerHandle`) and `error` (text).*

- Walks through each finish in `handle.pending.values()`:
  - Calls `finish({ available: false, module: "", error })`.

*Source: [graph.ts:1205–1207](../../../../packages/studio/src/graph.ts#L1205-L1207)*

### `computeGenModuleHash(genFile)`

*Takes `genFile` (text); returns `{ hash: string; deps: Map<string, string>; }`.*

```mermaid
flowchart TD
    s1(["computeGenModuleHash"])
    s2["Set deps"]
    s1 --> s2
    s3["Set parts"]
    s2 --> s3
    s4["Set walk(file)"]
    s3 --> s4
    s5["walk(genFile)"]
    s4 --> s5
    s6(["Return { hash: short(parts.join(\0)), deps…"])
    s5 --> s6
```

- Sets the deps to `new Map<string, string>()`.
- Sets the parts to an empty list.
- Helper **`walk(file)`:**
  - Resolves path from `file`.
  - Returns if the deps already contains the abs.
  - Reads file `abs`.
  - Saves the abs in the deps.
  - Appends ``${abs}\0${text}`` to the parts.
  - Walks through each match in `text.matchAll(/(?:^|\n)\s*(?:import|export)\s+[\s\S]*?\bfro…`:
    - Resolves path from `path.dirname(abs)` / `match[1]`.
    - If `fs.existsSync(target)`, calls `walk(target)`.
- Calls `walk(genFile)`.
- Returns `{ hash: short(parts.join("\0")), deps }`.

*Source: [graph.ts:1209–1225](../../../../packages/studio/src/graph.ts#L1209-L1225)*

### `workerHasStaleDep(handle, deps)`

*Takes `handle` (`SimWorkerHandle`) and `deps` (`ReadonlyMap<string, string>`); returns yes/no flag.*

- Walks through each entry (`file` and `fileHash`) in the deps:
  - Calls `handle.loadedDeps.get(file)`.
  - Returns true if the previous is set and the previous is not the file hash.
- Returns false.

*Source: [graph.ts:1227–1233](../../../../packages/studio/src/graph.ts#L1227-L1233)*

### `resolveActiveNode(graph, state)`

*Takes `graph` (optional `SpecModelGraph`) and `state`; returns optional text.*

```mermaid
flowchart TD
    s1(["resolveActiveNode"])
    s2{"the graph is missing or the state is missin…?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set rec"]
    s2 --> s4
    s5{"the graph's projection kind is enum and gra…?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7{"the graph's projection kind is projected?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9{"the graph's projection kind is topology?"}
    s7 --> s9
    s10["Return graph.nodes[0]?.id"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Returns nothing (`undefined`) if the graph is missing or the state is missing or the state is not an object or the state is an array.
- Sets the rec to the state.
- When the graph's projection kind is "enum" and `graph.statusField`:
  - Sets `v` to `rec[graph.statusField]`.
  - Returns whether `typeof v` is `"string" ? v : undefined`.
- When the graph's projection kind is "projected":
  - Sets the bool field to `PRIMARY_BOOL_FIELDS.find((n) => typeof rec[n] === "boolean")` (falling back to `graph.stateFields.f…`).
  - Sets the list field to `PRIMARY_LIST_FIELDS.find((n) => Array.isArray(rec[n]))` (falling back to `graph.stateFields.find((f…`).
  - When the bool field exists and the list field exists:
    - Calls `projectedMeta(boolField, listField)`.
    - Calls `Boolean(rec[boolField])`.
    - Sets the non empty to whether the entry for the list field in rec is an array and `(rec[listField] as unknown[]).length` exceeds 0.
    - Returns `b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (nonEmpty ? meta.ids.ft : meta.ids.ff)`.
- Returns `graph.nodes[0]?.id` when the graph's projection kind is "topology", otherwise returns nothing (`undefined`).

*Source: [graph.ts:1235–1256](../../../../packages/studio/src/graph.ts#L1235-L1256)*

### `Simulator.close()`

Returns its closing (falling back to `= Promise.all(Array.from(this.workers, (handle) => { failPending(handle, "…`).

*Source: [graph.ts:1265–1273](../../../../packages/studio/src/graph.ts#L1265-L1273)*

### `Simulator.cachedSpecGraphForModule(root, specDir, moduleName)`

*Takes `root` (text), `specDir` (text), and `moduleName` (text); returns optional `SpecModelGraph`.*

```mermaid
flowchart TD
    s1(["Simulator.cachedSpecGraphForModule"])
    s2["Set direction"]
    s1 --> s2
    s3["For each candidate in [${rel}.md, ${rel}/inde…"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Sets the direction to ``${specDir}/${moduleName.replaceAll("__", "/")}``.
- For each `candidate` in `[`${rel}.md`, `${rel}/index.md`]`:
  - Builds a temporary path alongside the destination.
  - When `fs.statSync(full, { throwIfNoEntry: false })?.isFile()`:
    - Reads file `full`.
    - Sets the key to ``${specDir}\0${full}``.
    - Calls `short(text)`.
    - Calls `this.graphCache.get(key)`.
    - Returns the hit's graph if the hit exists and the hit's hash is the hash.
    - Calls `graphOfSpec(candidate, specDir, text)` (Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.).
    - When the this's graph cache size is at least the sim graph cache limit (`SIM_GRAPH_CACHE_LIMIT`):
      - Sets the oldest to `this.graphCache.keys().next().value`.
      - If the oldest is present, removes the oldest from its graph cache.
    - Saves the key in its graph cache.
    - Returns the graph.
- Returns nothing (`undefined`).

*Source: [graph.ts:1275–1294](../../../../packages/studio/src/graph.ts#L1275-L1294)*

### `Simulator.getWorker(moduleUrl, deps)`

*Takes `moduleUrl` (text) and `deps` (`ReadonlyMap<string, string>`); returns `SimWorkerHandle`.*

```mermaid
flowchart TD
    s1(["Simulator.getWorker"])
    s2{"this.activeWorker?"}
    s1 --> s2
    s3["workerHasStaleDep(this.activeWorker, deps)"]
    s2 -- "Yes" --> s3
    s4{"this.activeWorker?"}
    s2 --> s4
    s5["Return this.activeWorker"]
    s4 -- "Yes" --> s5
    s6["Set worker"]
    s4 --> s6
    s7["worker.unref()"]
    s6 --> s7
    s8["Set handle"]
    s7 --> s8
    s9["Set worker.on(message)"]
    s8 --> s9
    s10["Set failAll(reason)"]
    s9 --> s10
    s11["worker.on(error, (err: unknown) = failAll(err…"]
    s10 --> s11
    s12["Set worker.on(exit)"]
    s11 --> s12
    s13["this.activeWorker = handle"]
    s12 --> s13
    s14["this.workers.add(handle)"]
    s13 --> s14
    s15(["Return handle"])
    s14 --> s15
```

- When `this.activeWorker`:
  - Calls `workerHasStaleDep(this.activeWorker, deps)`.
  - Sets the over limit to whether the this's active worker loaded urls does not contain the module URL and the this's active worker loaded urls size exceeds `…`.
  - When the stale dep exists or the over limit exists and the this's active worker pending size is 0:
    - Sets the old to its active worker.
    - Updates `this.activeWorker = undefined`.
    - When the old's pending size is 0:
      - Reads `void old.worker.terminate().catch(() => undefined)`.
    - Otherwise:
      - Updates `old.retiring = true`.
- Returns its active worker if `this.activeWorker`.
- Sets the worker to `new Worker(SIM_WORKER_CODE, { eval: true })`.
- Calls `worker.unref()`.
- Sets the handle to an object containing `worker`, `loadedDeps`, and `pending`.
- Helper **`worker.on("message")`:**
  - Calls `handle.pending.get(msg.id)`.
  - When the resolve exists:
    - Removes the message's ID from the handle's pending.
    - Calls `resolve(msg.result)`.
  - If `handle.retiring` and the handle's pending size is 0, reads `void handle.worker.terminate().catch(() => undefined)`.
- Helper **`failAll(reason)`** — If its active worker is the handle, updates `this.activeWorker = undefined`, then calls `failPending(handle, reason)`.
- Calls `worker.on("error", (err: unknown) => failAll(err instanceof Error ? err.message : Strin…`.
- Helper **`worker.on("exit")`:**
  - Removes the handle from its workers.
  - If the handle's pending size exceeds 0, calls `failAll(`simulation worker exited (${code})`)`.
  - If its active worker is the handle, updates `this.activeWorker = undefined`.
- Updates `this.activeWorker = handle`.
- Calls `this.workers.add(handle)`.
- Returns the handle.

*Source: [graph.ts:1296–1337](../../../../packages/studio/src/graph.ts#L1296-L1337)*

### `Simulator.simulate(root, moduleName, body)`

*Takes `root` (text), `moduleName` (text), and `body` (`{ state?: unknown; event?: unknown; by?: unknown }`); asynchronously returns `SimResult`.*

```mermaid
flowchart TD
    s1(["Simulator.simulate"])
    s2{"this.closing?"}
    s1 --> s2
    s3["Return { available: false, module: moduleNa…"]
    s2 -- "Yes" --> s3
    s4["locateGenModule(root, moduleName)"]
    s2 --> s4
    s5{"the gen file is missing?"}
    s4 --> s5
    s6["Return { available: false, module: moduleNa…"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Returns an object containing `available`, `module`, and `error` if `this.closing`.
- Calls `locateGenModule(root, moduleName)`.
- Returns `{ available: false, module: moduleName }` if the gen file is missing.
- Tries the following:
  - Calls `computeGenModuleHash(genFile)`.
  - Sets the URL to ``${pathToFileURL(genFile).href}?h=${hash}``.
  - Calls `this.cachedSpecGraphForModule(root, specDirOf(root), moduleName)`.
  - Sets the unique edges to `new Map<string, GraphEdge>()`.
  - Walks through each edge in `graph?.edges ?? []`:
    - If the unique edges does not contain its name, saves its name in the unique edges.
  - Calls `this.getWorker(url, deps)`.
  - Calls `handle.loadedUrls.add(url)`.
  - Walks through each entry (`file` and `fileHash`) in the deps:
    - Saves the file in the handle's loaded deps.
  - Sets the ID to `++this.requestId`.
  - Sets the raw to `new Promise<SimResult>((resolve) => { let settled = false; const finish = (res: Sim…`.
  - Returns `{ ...raw, module: moduleName }` when the raw's available is missing, otherwise returns `{ ...raw, activeNode: resolveActiveNode(graph, raw.state) }`.
  If `error (e)` occurs:
    - Returns an object containing `available`, `module`, and `error`.

*Source: [graph.ts:1339–1397](../../../../packages/studio/src/graph.ts#L1339-L1397)*
