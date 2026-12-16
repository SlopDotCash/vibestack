# graph.ts

*Source: [packages/studio/src/graph.ts](../../../../packages/studio/src/graph.ts) · TypeScript · rev `df5f5af48c09`*

## Types & Contracts

- **`RuleRole`** *(type)* — "domain" | "transition" | "always" | "step" | "sometimes" | "leadsTo" | "law" | "refines" | "helper" · [graph.ts:12–21](../../../../packages/studio/src/graph.ts#L12-L21)
- **`GraphNode`** *(interface)* — `id: string`, `label: string`, `initial?: boolean`, `goal?: string`, `invariants: string[]`, `predicate?: string` · [graph.ts:23–30](../../../../packages/studio/src/graph.ts#L23-L30)
- **`GraphEdge`** *(interface)* — `id: string`, `name: string`, `from: string`, `to: string`, `guard?: string`, `guardExpr?: string`, `condition?: string`, `sender?: string`, `params: { name: string; type: string }[]`, `story: string`, `ruleKey: string`, `ruleHeading: string`, `quint: string`, `liveness?: { rule: string; within?: number; fair?: string }`, `selfLoop?: boolean` · [graph.ts:32–48](../../../../packages/studio/src/graph.ts#L32-L48)
- **`RuleMeta`** *(interface)* — `key: string`, `story: string`, `heading: string`, `role: RuleRole`, `defs: string[]`, `transition?: { name: string; from?: string; to?: string; sender?: string; guard?: st…`, `exprPreview?: string`, `components: { id: string; name: string; file: string; symbols: string[] }[]`, `tests: string[]` · [graph.ts:50–60](../../../../packages/studio/src/graph.ts#L50-L60)
- **`StoryMeta`** *(interface)* — `key: string`, `title: string`, `states: string[]`, `transitions: string[]`, `counts: { transitions: number; invariants: number; goals: number; steps: number…`, `components: { id: string; name: string; file: string }[]`, `tests: string[]` · [graph.ts:62–70](../../../../packages/studio/src/graph.ts#L62-L70)
- **`SpecModelGraph`** *(interface)* — `file: string`, `module: string`, `stateType?: string`, `stateFields: { name: string; type: string }[]`, `roles: string[]`, `roleType?: string`, `projectionKind: "enum" | "projected" | "topology" | "library"`, `projectionLabel: string`, `statusField?: string`, `initial?: Record<string, unknown>`, `nodes: GraphNode[]`, `edges: GraphEdge[]`, `globalInvariants: { name: string; heading: string; expr: string; ruleKey: string }[]`, `stepRules: { name: string; heading: string; ruleKey: string }[]`, `goals: { name: string; heading: string; expr: string; ruleKey: string }[]`, `stories: Record<string, StoryMeta>`, `rules: Record<string, RuleMeta>`, `components: { id: string; name: string; file: string }[]`, `imports: string[]` · [graph.ts:72–92](../../../../packages/studio/src/graph.ts#L72-L92)
- **`SimResult`** *(interface)* — `available: boolean`, `module: string`, `state?: unknown`, `initial?: unknown`, `inv?: boolean`, `activeNode?: string`, `enabledEvents?: { name: string; allowed: boolean; sender?: string; sampleEvent?: Record…`, `error?: string` · [graph.ts:94–103](../../../../packages/studio/src/graph.ts#L94-L103)
- **`ParsedDef`** *(interface)* — `name: string`, `params: { name: string; type: string }[]`, `returnType?: string`, `body: string`, `story: string`, `ruleKey: string`, `ruleHeading: string`, `quint: string` · [graph.ts:105–114](../../../../packages/studio/src/graph.ts#L105-L114)
- **`ParsedVal`** *(interface)* — `name: string`, `type?: string`, `body: string`, `story: string`, `ruleKey: string`, `ruleHeading: string` · [graph.ts:116–123](../../../../packages/studio/src/graph.ts#L116-L123)
- **`ParsedType`** *(interface)* — `name: string`, `body: string`, `ruleKey: string` · [graph.ts:125–129](../../../../packages/studio/src/graph.ts#L125-L129)
- **`ParsedRuleBlock`** *(interface)* — `story: string`, `storyKey: string`, `heading: string`, `key: string`, `quint: string`, `defs: string[]` · [graph.ts:131–138](../../../../packages/studio/src/graph.ts#L131-L138)
- **`ParsedSpecData`** *(interface)* — `imports: string[]`, `types: ParsedType[]`, `enums: Map<string, string[]>`, `records: Map<string, { name: string; type: string }[]>`, `vals: ParsedVal[]`, `defs: ParsedDef[]`, `fairs: Map<string, string>`, `withins: Map<string, number>`, `ruleBlocks: ParsedRuleBlock[]` · [graph.ts:140–150](../../../../packages/studio/src/graph.ts#L140-L150)
- **`ProjectionContext`** *(interface)* — `parsed: ParsedSpecData`, `initialObj: Record<string, unknown> | undefined`, `transitions: ParsedDef[]`, `guards: Map<string, ParsedDef>`, `roles: string[]` · [graph.ts:509–515](../../../../packages/studio/src/graph.ts#L509-L515)
- **`ProjectionOutput`** *(interface)* — `nodes: GraphNode[]`, `edges: GraphEdge[]`, `globalInvariants: SpecModelGraph["globalInvariants"]`, `goals: SpecModelGraph["goals"]`, `projectionLabel: string` · [graph.ts:517–523](../../../../packages/studio/src/graph.ts#L517-L523)
- **`ProjectedSpec`** *(interface)* — `boolField: string`, `listField: string`, `ids: { tt: string; tf: string; ft: string; ff: string }` · [graph.ts:669–673](../../../../packages/studio/src/graph.ts#L669-L673)
- **`SimWorkerHandle`** *(interface)* — `worker: Worker`, `loadedUrls: Set<string>`, `loadedDeps: Map<string, string>`, `pending: Map<number, (result: SimResult) => void>`, `retiring: boolean` · [graph.ts:1195–1201](../../../../packages/studio/src/graph.ts#L1195-L1201)
- **`Simulator`** *(class)* — readonly `workers: Set<SimWorkerHandle>`, readonly `graphCache: Map<string, { hash: string; graph: SpecModelGraph; }>`, `activeWorker: SimWorkerHandle | undefined`, `requestId: number`, `closing: Promise<void> | undefined` · [graph.ts:1258–1398](../../../../packages/studio/src/graph.ts#L1258-L1398)

## Behavior

### `cap(s)`

*Takes `s` (`string`); returns `string`.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [graph.ts:156](../../../../packages/studio/src/graph.ts#L156)*

### `collapse(s)`

*Takes `s` (`string`); returns `string`.*

Delegates to `s.replace(/\s+/g, " ").trim()`.

*Source: [graph.ts:157](../../../../packages/studio/src/graph.ts#L157)*

### `normSpec(s)`

*Takes `s` (`string`); returns `string`.*

Delegates to `s.replace(/^\.\//, "")`.

*Source: [graph.ts:158](../../../../packages/studio/src/graph.ts#L158)*

### `specDirOf(root)`

The directory of the spec tree the check reads, from the project root: `spec/`, or the project's `spec.dir`. Each owner's specs are in it (SPEC.md, "One spec tree"). A configuration that cannot be read is the check's to report. @throws {never}

*Takes `root` (`string`); returns `string`.*

- Tries to returns `loadConfig(root).spec.dir`; if that fails, returns "spec".

*Source: [graph.ts:164–170](../../../../packages/studio/src/graph.ts#L164-L170)*

### `safeModuleName(file, specDir)`

*Takes `file` (`string`) and `specDir` (`string`); returns `string`.*

- Tries to delegates to `specName(file, specDir)`; if that fails, returns path.posix.basename(file, ".md").replace(/[^A-Za-z0-9_]/g, "_") || "spec.

*Source: [graph.ts:172–178](../../../../packages/studio/src/graph.ts#L172-L178)*

### `stripComments(text)`

*Takes `text` (`string`); returns `string`.*

- Sets the out to "".
- Sets the mode to "".
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
  - When the mode is "" and the ch is '"':
    - Updates the mode to '"'.
    - Updates `out += ch`.
  - Otherwise:
    - When the mode is "" and the ch is "/" and the next entry in the text is "/":
      - Updates the mode to "//".
      - Increments the i.
    - Otherwise:
      - When the mode is "" and the ch is "/" and the next entry in the text is "*":
        - Updates the mode to "/*".
        - Increments the i.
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
                - Increments the i.
              - Otherwise:
                - If the mode is "/*" and the ch is "\n", updates `out += "\n"`.
- Returns the out.

*Source: [graph.ts:180–199](../../../../packages/studio/src/graph.ts#L180-L199)*

### `skipQuotedString(text, openAt)`

*Takes `text` (`string`) and `openAt` (`number`); returns `number`.*

- For let i = openAt + 1; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
  - When the ch is "\\":
    - Increments the i.
    - Skips to the next iteration.
  - Returns the i if the ch is '"'.
- Returns `text.length - 1`.

*Source: [graph.ts:201–208](../../../../packages/studio/src/graph.ts#L201-L208)*

### `scanTopLevel(text, onTop)`

*Takes `text` (`string`) and `onTop` (`(index: number) => boolean | void`).*

- Sets the depth to 0.
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
  - When the ch is '"':
    - Updates the i to `skipQuotedString(text, i)`.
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

*Takes `text` (`string`) and `sep` (`string`); returns `string[]`.*

- Sets the parts to an empty list.
- Sets the start to 0.
- Sets the skip until to -1.
- Calls `scanTopLevel(text, (i) => { if (i < skipUntil || !text.startsWith(sep, i)) return; part…`.
- Calls `text.slice(start).trim()`.
- If the tail exists, appends the tail to the parts.
- Returns the parts.

*Source: [graph.ts:221–234](../../../../packages/studio/src/graph.ts#L221-L234)*

### `findMatching(text, openAt, open, close)`

*Takes `text` (`string`), `openAt` (`number`), `open` (`string`), and `close` (`string`); returns `number`.*

- Sets the depth to 0.
- For let i = openAt; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
  - When the ch is '"':
    - Updates the i to `skipQuotedString(text, i)`.
    - Skips to the next iteration.
  - When the ch is the open:
    - Increments the depth.
  - Otherwise:
    - When the ch is the close:
      - Decrements the depth.
      - Returns the i if the depth is 0.
- Returns -1.

*Source: [graph.ts:236–248](../../../../packages/studio/src/graph.ts#L236-L248)*

### `parseParams(raw)`

*Takes `raw` (`string`); returns `{ name: string; type: string; }[]`.*

Returns an empty list if `!raw.trim()`, then delegates to `splitTopLevel(raw, ",").flatMap((part) => { const at = part.indexOf(":"); if (at < 0) r…`.

*Source: [graph.ts:250–259](../../../../packages/studio/src/graph.ts#L250-L259)*

### `parseRecordFields(body)`

*Takes `body` (`string`); returns `{ name: string; type: string; }[] | undefined`.*

- Calls `body.trim()`.
- Returns nothing (`undefined`) if the trimmed does not start with "{" or the trimmed does not end with "}".
- Calls `trimmed.slice(1, -1).trim()`.
- Returns an empty list if the inner is missing.
- Sets the fields to an empty list.
- Walks through each part in `splitTopLevel(inner, ",")`:
  - Calls `part.indexOf(":")`.
  - When `!(at < 0)`:
    - Calls `part.slice(0, at).trim()`.
    - Calls `collapse(part.slice(at + 1))`.
    - If the name exists and the type exists, appends `name` and `type` to the fields.
- Returns the fields.

*Source: [graph.ts:261–275](../../../../packages/studio/src/graph.ts#L261-L275)*

### `parseEnumVariants(body)`

*Takes `body` (`string`); returns `string[] | undefined`.*

Calls `splitTopLevel(body, "|")`, then returns nothing (`undefined`) when the parts' length is below 2, otherwise returns `parts.every((p) => /^[A-Z][A-Za-z0-9_]*$/.test(p)) ? parts : undefined`.

*Source: [graph.ts:277–281](../../../../packages/studio/src/graph.ts#L277-L281)*

### `parseQuintValue(raw)`

*Takes `raw` (`string`).*

- Calls `raw.trim()`.
- Returns true if the text is "true".
- Returns false if the text is "false".
- If `/^-?\d+$/.test(text)`, parses the text as a number.
- If the text starts with '"' and the text ends with '"', delegates to `text.slice(1, -1)`.
- Returns the text if `/^[A-Z][A-Za-z0-9_]*$/.test(text)`.
- When the text starts with "List(" and `text.endsWith(")")`:
  - Calls `text.slice(5, -1).trim()`.
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- When the text starts with "Set(" and `text.endsWith(")")`:
  - Calls `text.slice(4, -1).trim()`.
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- When the text starts with "{" and the text ends with "}":
  - Sets the object to an empty object.
  - Walks through each part in `splitTopLevel(text.slice(1, -1), ",")`:
    - Calls `part.indexOf(":")`.
    - When `!(at < 0)`:
      - Calls `part.slice(0, at).trim()`.
      - Calls `part.slice(at + 1).trim()`.
      - If the key exists, updates `obj[key] = parseQuintValue(val)`.
  - Returns the object.
- Returns the text.

*Source: [graph.ts:283–310](../../../../packages/studio/src/graph.ts#L283-L310)*

### `splitDeclarations(code)`

*Takes `code` (`string`); returns `string[]`.*

- Calls `stripComments(code)`.
- Calls `clean.split("\n")`.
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
    - Sets the ch to the entry for the i in line.
    - When the ch is '"':
      - Updates the i to `skipQuotedString(line, i)`.
      - Skips to the next iteration.
    - When the ch is "(" or the ch is "[" or the ch is "{":
      - Increments the depth.
    - Otherwise:
      - If the ch is ")" or the ch is "]" or the ch is "}", updates the depth to `Math.max(0, depth - 1)`.
- If `current.length`, appends `current.join("\n").trim()` to the chunks.
- Delegates to `chunks.filter(Boolean)`.

*Source: [graph.ts:312–338](../../../../packages/studio/src/graph.ts#L312-L338)*

### `parseDeclChunk(chunk, block, out)`

*Takes `chunk` (`string`), `block` (`ParsedRuleBlock`), and `out` (`ParsedSpecData`).*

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
  - Appends `{ name, type: type?.trim(), body: body.trim(), story: block…` to the out's vals.
  - If the name starts with "fair_", saves `name.slice(5)` in the out's fairs.
  - When the name starts with "within_":
    - Parses `body.trim()` as a number.
    - If the n is a valid number, saves `name.slice(7)` in the out's withins.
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
- Calls `rest.slice(0, eqAt).trim()`.
- Sets the return type to `collapse(retRaw.slice(1))` when the ret raw starts with ":", otherwise nothing (`undefined`).
- Calls `rest.slice(eqAt + 1).trim()`.
- Appends the name to the block's defs.
- Appends `{ name, params, returnType, body, story: block.story, ruleK…` to the out's defs.

*Source: [graph.ts:340–389](../../../../packages/studio/src/graph.ts#L340-L389)*

### `parseSpecMarkdown(file, text)`

*Takes `file` (`string`) and `text` (`string`); returns `{ outline: ReturnType<typeof outlineOf>; parsed: ParsedSpecData; }`.*

- Calls `outlineOf(file, text)`.
- Sets the parsed to `{ imports: [], types: [], enums: new Map(), records: new Map(), vals: [], defs: [],…`.
- Walks through each story in the outline's stories:
  - Calls `story.title.trim()`.
  - Calls `storyKey(sTitle)`.
  - Walks through each rule in its rules:
    - Calls `rule.title.trim()`.
    - Calls `ruleKey(sTitle, rHeading)`.
    - Calls `itemsOf(rule.body).filter((i) => i.quint).map((i) => i.text).join("\n\n")`.
    - Sets the block to `{ story: sTitle, storyKey: sKey, heading: rHeading, key: rKey, quint, defs: [] }`.
    - Appends the block to the parsed's rule blocks.
    - When the quint exists:
      - Walks through each chunk in `splitDeclarations(quint)`:
        - Calls `parseDeclChunk(chunk, block, parsed)`.
- Returns `outline` and `parsed`.

*Source: [graph.ts:391–411](../../../../packages/studio/src/graph.ts#L391-L411)*

### `extractSender(guardBody, roles)`

*Takes `guardBody` (`string | undefined`) and `roles` (`string[]`); returns `string | undefined`.*

Returns nothing (`undefined`) if the guard body is missing, calls `guardBody.match(/\bby\s*==\s*([A-Z][A-Za-z0-9_]*)\b/)`, and returns `eq[1]` when the eq exists and the roles' length is missing or `roles.includes(eq[1])`, otherwise returns nothing (`undefined`).

*Source: [graph.ts:413–418](../../../../packages/studio/src/graph.ts#L413-L418)*

### `extractFromStates(guardBody, stateParam, statusField, variants)`

*Takes `guardBody` (`string | undefined`), `stateParam` (`string`), `statusField` (`string`), and `variants` (`string[]`); returns `string[] | undefined`.*

- Returns nothing (`undefined`) if the guard body is missing.
- Sets the escaped to ``${escapeRegex(stateParam)}\\.${escapeRegex(statusField)}``.
- Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*==\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…`.
- Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*!=\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…`.
- When `eqMatches.length`:
  - Calls `new RegExp(`not\\s*\\([^)]*\\b${escaped}\\s*==`).test(guardBody)`.
  - Returns `[...new Set(eqMatches)]` if the is negated is missing.
- When `neqMatches.length`:
  - Sets the blocked to `new Set(neqMatches)`.
  - Calls `variants.filter((v) => !blocked.has(v))`.
  - Returns the allowed if `allowed.length`.
- Returns nothing (`undefined`).

*Source: [graph.ts:420–437](../../../../packages/studio/src/graph.ts#L420-L437)*

### `parseIfExpr(expr)`

*Takes `expr` (`string`); returns `{ cond: string; thenBranch: string; elseBranch: string; } | undefined`.*

- Calls `expr.trim()`.
- Returns nothing (`undefined`) if the trimmed does not start with "if".
- Calls `trimmed.indexOf("(")`.
- Returns nothing (`undefined`) if the open is below 0.
- Calls `findMatching(trimmed, open, "(", ")")`.
- Returns nothing (`undefined`) if the close is below 0.
- Calls `collapse(trimmed.slice(open + 1, close))`.
- Calls `trimmed.slice(close + 1).trim()`.
- Sets the else at to -1.
- Calls `scanTopLevel(rest, (i) => { if (rest.startsWith("else", i) && (i === 0 || /\W/.test(res…`.
- Returns nothing (`undefined`) when the else at is below 0, otherwise returns `{ cond, thenBranch: rest.slice(0, elseAt).trim(), elseBranch: rest.slice(elseAt + 4).trim…`.

*Source: [graph.ts:439–457](../../../../packages/studio/src/graph.ts#L439-L457)*

### `extractFieldExpr(body, field)`

*Takes `body` (`string`) and `field` (`string`); returns `string | undefined`.*

- For let i = 0; i < body.length; i++:
  - When the entry for the i in body is "{":
    - Calls `findMatching(body, i, "{", "}")`.
    - Calls `body.slice(i + 1, close > i ? close : body.length)`.
    - Walks through each part in `splitTopLevel(inner, ",")`:
      - Calls `part.indexOf(":")`.
      - If `!(at < 0)`, if `part.slice(0, at).trim()` is the field, delegates to `part.slice(at + 1).trim()`.
- Returns nothing (`undefined`).

*Source: [graph.ts:459–471](../../../../packages/studio/src/graph.ts#L459-L471)*

### `extractTargetBranches(body, statusField, variants, enumParam?)`

*Takes `body` (`string`), `statusField` (`string`), `variants` (`string[]`), and optional `enumParam` (`string`); returns `{ to: string; condition?: string; isParam?: boolean; }[]`.*

- Calls `body.trim()`.
- Calls `parseIfExpr(trimmed)`.
- When the top if exists:
  - Calls `extractTargetBranches(topIf.thenBranch, statusField, variants, enumParam) .map((b) => (…`.
  - Calls `extractTargetBranches(topIf.elseBranch, statusField, variants, enumParam) .map((b) => (…`.
  - Returns `[...yes, ...no]`.
- Calls `extractFieldExpr(trimmed, statusField)`.
- Returns `[{ to: "__SELF__" }]` if the value is missing.
- Calls `parseIfExpr(value)`.
- When the value if exists:
  - Sets the out to an empty list.
  - Calls `valIf.thenBranch.trim()`.
  - Calls `valIf.elseBranch.trim()`.
  - If `variants.includes(t)`, appends `{ to: t, condition: valIf.cond }` to the out.
  - If `variants.includes(e)`, appends `{ to: e, condition: `not(${valIf.cond})` }` to the out.
  - Returns `out.length ? out : [{ to: "__SELF__" }]`.
- Calls `value.trim()`.
- Returns `[{ to: clean }]` if `variants.includes(clean)`.
- Returns `[{ to: "__PARAM__", isParam: true }]` when the enum parameter exists and the clean is the enum parameter, otherwise returns `[{ to: "__SELF__" }]`.

*Source: [graph.ts:473–498](../../../../packages/studio/src/graph.ts#L473-L498)*

### `extractScopedStates(expr, statusField, variants)`

*Takes `expr` (`string`), `statusField` (`string`), and `variants` (`string[]`); returns `string[]`.*

- Calls `expr.indexOf("implies")`.
- Returns an empty list if the implies at is below 0.
- Calls `expr.slice(0, impliesAt)`.
- Calls `[...lhs.matchAll(new RegExp(`\\.${escapeRegex(statusField)}\\s*==\\s*([A-Z][A-Za-z0-9_]…`.
- Returns `[...new Set(found)]`.

*Source: [graph.ts:500–507](../../../../packages/studio/src/graph.ts#L500-L507)*

### `collectGoals(defs, nodeMap?, targetOf?)`

*Takes `defs` (`ParsedDef[]`), optional `nodeMap` (`Map<string, GraphNode>`), and optional `targetOf` (`(expr: string) => { id: string; exact: boolean } | undefined`); returns `{ name: string; heading: string; expr: string; ruleKey: string; }[]`.*

- Sets the goals to an empty list.
- Walks through each def in the defs:
  - When `/^sometimes[A-Z]/.test(def.name)`:
    - Calls `collapse(def.body)`.
    - Appends `{ name: def.name, heading: def.ruleHeading, expr, ruleKey: …` to the goals.
    - Sets the hit to `targetOf(expr)` when the node map exists and the target of exists, otherwise nothing (`undefined`).
    - If the hit exists and `nodeMap?.has(hit.id)` and `hit.exact` or `!nodeMap.get(hit.id)!.goal`, updates `nodeMap.get(hit.id)!.goal = def.ruleHeading`.
- Returns the goals.

*Source: [graph.ts:525–541](../../../../packages/studio/src/graph.ts#L525-L541)*

### `makeEdge(tr, guardDef, roles, from, to, extra?)`

*Takes `tr` (`ParsedDef`), `guardDef` (`ParsedDef | undefined`), `roles` (`string[]`), `from` (`string`), `to` (`string`), and optional `extra` (`{ idSuffix?: string; condition?: string; liveness?: GraphEd…`); returns `GraphEdge`.*

- Sets the guard expr to `collapse(guardDef.body)` when the guard def exists, otherwise nothing (`undefined`).
- Calls `extractSender(guardExpr, roles)`.
- Calls `tr.params.slice(1).filter((p) => p.name !== "by")`.
- Sets the quint to ``${guardDef.quint}\n${tr.quint}`` when the guard def exists, otherwise the tr's quint.
- Returns whether `{ id: `${tr.name}:${from}-` exceeds `${to}${extra?.idSuffix ?? ""}`, name: tr.name, from, to, ...(g…`.

*Source: [graph.ts:543–571](../../../../packages/studio/src/graph.ts#L543-L571)*

### `buildEnumProjection(ctx, stateType, statusField, statusEnumType, variants)`

*Takes `ctx` (`ProjectionContext`), `stateType` (`string`), `statusField` (`string`), `statusEnumType` (`string`), and `variants` (`string[]`); returns `ProjectionOutput`.*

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
      - Appends `{ name: def.name, heading: def.ruleHeading, expr, ruleKey: …` to the global invariants.
- Calls `escapeRegex(statusField)`.
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const pureMatch = expr.match(new RegExp(…`.
- Sets the liveness by from to whether `new Map<string, { rule: string; within?: number }>()`.
- Walks through each def in the parsed's defs:
  - When `/^leadsTo[A-Z]/.test(def.name)`:
    - Walks through each st in `extractScopedStates(collapse(def.body), statusField, varian…`:
      - Saves the st in the liveness by from.
- Sets the from count by state to whether `new Map<string, number>()`.
- Walks through each u in the transitions:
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
  - Sets the from states to `extractFromStates(guardExpr, stateParam, statusField, variants) ?? extractFromState…`.
  - When `branches.some((b) => b.isParam)` and the enum parameter exists:
    - Calls `escapeRegex(stateParam)`.
    - Calls `escapeRegex(enumParam)`.
    - Calls `guardExpr?.match(new RegExp(`not\\s*\\(\\s*${sp}\\.${escapedStatus}\\s*==\\s*([A-Z]\\w*…`.
    - Calls `Boolean(guardExpr && new RegExp(`${sp}\\.${escapedStatus}\\s*!=\\s*${ep}`).test(guardEx…`.
    - Walks through each from in `fromStates ?? variants`:
      - Walks through each to in the variants:
        - If the no same exists and the from is not the to, if `!(forbid && forbid[1] === from && forbid[2] === to)`, appends `makeEdge(tr, guardDef, roles, from, to)` to the edges.
    - Skips to the next iteration.
  - Sets the sources to `fromStates ?? [initialStatus]`.
  - Walks through each from in the sources:
    - For let bi = 0; bi < branches.length; bi++:
      - Sets the branch to the entry for the bi in branches.
      - Sets the to to the from when the branch's to is "__SELF__", otherwise the branch's to.
      - Calls `parsed.fairs.get(tr.name)`.
      - Looks up the from in the liveness by from.
      - Sets the liveness to whether the live exists and the from is not the to and `(fair || fromCountByState.get(from)` is `1) ? { rule: live.ru…`.
      - Appends `makeEdge(tr, guardDef, roles, from, to, { idSuffix: branche…` to the edges.
- Returns `{ nodes: [...nodeMap.values()], edges, globalInvariants, goals, projectionLabel: `State e…`.

*Source: [graph.ts:573–667](../../../../packages/studio/src/graph.ts#L573-L667)*

### `projectedMeta(boolField, listField)`

*Takes `boolField` (`string`) and `listField` (`string`); returns `{ meta: ProjectedSpec; labels: Record<string, string>; }`.*

- Sets the is online to boolField === "online.
- Calls `["pending", "queue", "queued"].includes(listField)`.
- Sets the b true to "Online" when the is online exists, otherwise `cap(boolField)`.
- Sets the b false to "Offline" when the is online exists, otherwise ``Not ${boolField}``.
- Sets the l empty to "Synced" when the is queue exists, otherwise ``Empty ${listField}``.
- Sets the l some to "Queued" when the is queue exists, otherwise ``Has ${listField}``.
- Sets the IDs to whether the is online exists and `isQueue ? { tf: "online_synced", tt: "online_queued", ff: "offline_sync…`.
- Returns `{ meta: { boolField, listField, ids }, labels: { [ids.tf]: `${bTrue} · ${lEmpty}`, [ids.t…`.

*Source: [graph.ts:675–694](../../../../packages/studio/src/graph.ts#L675-L694)*

### `buildProjectedProjection(ctx, boolField, listField)`

*Takes `ctx` (`ProjectionContext`), `boolField` (`string`), and `listField` (`string`); returns `ProjectionOutput`.*

- Sets `{ parsed, initialObj, transitions, guar…` to the ctx.
- Calls `projectedMeta(boolField, listField)`.
- Sets the init bool to the entry for the bool field in initialObj when `typeof initialObj?.[boolField]` is "boolean", otherwise true.
- Sets the init list to whether `initialObj[listField].length` exceeds 0 when `Array.isArray(initialObj?.[listField])`, otherwise false.
- Sets the init ID to `(initList ? meta.ids.tt : meta.ids.tf)` when the init bool exists, otherwise `(initList ? meta.ids.ft : meta.…`.
- Sets the predicates to whether `{ [meta.ids.tf]: `${boolField} && ${listField}.length == 0`, [meta.ids.tt]: `${bool…`.
- Calls `[meta.ids.tf, meta.ids.tt, meta.ids.ff, meta.ids.ft].map((id) => ({ id, label: labels[i…`.
- Sets the node map to `new Map(nodes.map((n) => [n.id, n]))`.
- Calls `parsed.defs .filter((d) => /^always[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, he…`.
- Calls `escapeRegex(boolField)`.
- Calls `escapeRegex(listField)`.
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const negBool = new RegExp(`not\\s*\\(\\…`.
- Sets the edges to an empty list.
- Sets the ID for to `(b: boolean, nonEmpty: boolean) => (b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (n…`.
- Walks through each tr in the transitions:
  - Looks up its name in the guards.
  - Sets the guard expr to `collapse(guardDef.body)` when the guard def exists, otherwise nothing (`undefined`).
  - Sets the state parameter to tr.params[0]?.name ?? "c.
  - Calls `escapeRegex(stateParam)`.
  - Calls `Boolean(guardExpr && new RegExp(`(?:not\\s*\\(\\s*${sp}\\.${escBool}\\s*\\)|${sp}\\.${e…`.
  - Sets the request true to whether the request false is missing and `Boolean(guardExpr && new RegExp(`\\b${sp}\\.${escBool}\\b`).test(guard…`.
  - Sets the bool inputs to `[true]` when the request true exists, otherwise `reqFalse ? [false] : [true, false]`.
  - Calls `extractFieldExpr(tr.body, boolField)`.
  - Sets the next bool to `(b: boolean) => (boolAssign === "true" ? true : boolAssign === "false" ? false : b)`.
  - Sets the list assign to extractFieldExpr(tr.body, listField) ?? ".
  - Calls `/\.(?:append|concat)\s*\(/.test(listAssign)`.
  - Calls `/\b(?:without|drop|tail|take)\s*\(|\.select\s*\(|^List\(\s*\)$/.test(listAssign)`.
  - Sets the pairs to an empty list.
  - Walks through each b in the bool inputs:
    - Calls `nextBool(b)`.
    - When the adds list exists:
      - Appends `[idFor(b, false), idFor(nb, true)]` to the pairs.
      - If the b is missing, appends `[idFor(b, true), idFor(nb, true)]` to the pairs.
    - Otherwise:
      - When the removes list exists:
        - Appends `[idFor(b, true), idFor(nb, false)]` to the pairs.
      - Otherwise:
        - When the nb is not the b:
          - Appends `[idFor(b, false), idFor(nb, false)]` to the pairs.
        - Otherwise:
          - Appends `[idFor(b, false), idFor(nb, false)]` to the pairs.
  - For each `[from, to]` in `pairs`:
    - Appends `makeEdge(tr, guardDef, roles, from, to)` to the edges.
- Returns `{ nodes, edges, globalInvariants, goals, projectionLabel: `Projected: ${boolField} × ${li…`.

*Source: [graph.ts:696–768](../../../../packages/studio/src/graph.ts#L696-L768)*

### `chooseProjection(parsed, stateType, stateFields, guards)`

*Takes `parsed` (`ParsedSpecData`), `stateType` (`string | undefined`), `stateFields` (`{ name: string; type: string }[]`), and `guards` (`Map<string, ParsedDef>`); returns `{ kind: "enum"; statusField: string; enumType: string; variants: string[]; } | { kind: "projected"; boolField: string; listField: string; } | { kind: "topology"; } | { kind: "libr…`.*

- Calls `parsed.vals.some((v) => v.name === "initial")`.
- Returns `{ kind: "library" }` if the has initial is missing.
- Calls `stateFields.filter((f) => parsed.enums.has(f.type))`.
- Calls `[...guards.values()].map((g) => g.body)`.
- Sets the picked enum to `enumFields.find((f) => LIFECYCLE_FIELDS.has(f.name)) ?? enumFields.find((f) => guar…`.
- Returns `{ kind: "enum", statusField: pickedEnum.name, enumType: pickedEnum.type, variants: parsed…` if the picked enum exists.
- Calls `stateFields.filter((f) => f.type === "bool")`.
- Calls `stateFields.filter((f) => /^(?:List|Set)\[/.test(f.type))`.
- When `boolFields.length` and `listFields.length`:
  - Sets the bool field to `PRIMARY_BOOL_FIELDS.find((n) => boolFields.some((f) => f.name === n)) ?? boolFields…`.
  - Sets the list field to `PRIMARY_LIST_FIELDS.find((n) => listFields.some((f) => f.name === n)) ?? listFields…`.
  - Returns `{ kind: "projected", boolField, listField }`.
- Returns whether the state type exists or `hasInitial ? { kind: "topology" } : { kind: "library" }`.

*Source: [graph.ts:770–796](../../../../packages/studio/src/graph.ts#L770-L796)*

### `roleOfRule(block, transitions, guards)`

*Takes `block` (`ParsedRuleBlock`), `transitions` (`Set<string>`), and `guards` (`Set<string>`); returns `RuleRole`.*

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

*Takes `file` (`string`), `outline` (`ReturnType<typeof outlineOf>`), `parsed` (`ParsedSpecData`), `edges` (`GraphEdge[]`), `transitions` (`ParsedDef[]`), `guards` (`Map<string, ParsedDef>`), optional `components` (`ComponentIndex`), and optional `journeys` (`Citation[]`); returns `{ stories: Record<string, StoryMeta>; rules: Record<string, RuleMeta>; specComponents: { id: string; name: string; file: string; }[]; }`.*

- Calls `normSpec(file)`.
- Sets the all components to `components?.components ?? []`.
- Sets the spec comps map to whether `new Map<string, { id: string; name: string; file: string }>()`.
- Sets the comps by cited heading to whether `new Map<string, { id: string; name: string; file: string }[]>()`.
- Sets the same spec comps to an empty list.
- Walks through each c in the all components:
  - Sets the cited headings to whether `new Set<string>()`.
  - Walks through each cit in `c.citations ?? []`:
    - When `normSpec(cit.spec)` is the target file:
      - Adds its heading to the cited headings.
      - Looks up its heading in the comps by cited heading.
      - If the list is missing, saves its heading in the comps by cited heading.
      - Appends `{ id: c.id, name: c.name, file: c.source.file }` to the list.
  - Calls `Boolean(c.model && normSpec(c.model.spec) === targetFile)`.
  - When the model matches exists or the cited headings' size exceeds 0:
    - Saves its ID in the spec comps map.
    - Appends `{ id: c.id, name: c.name, file: c.source.file, citedHeading…` to the same spec comps.
- Sets the trans set to `new Set(transitions.map((t) => t.name))`.
- Sets the guard name set to `new Set([...guards.values()].map((g) => g.name))`.
- Sets the test files by heading to whether `new Map<string, Set<string>>()`.
- Walks through each c in `journeys ?? []`:
  - When `normSpec(c.spec)` is the target file:
    - Looks up its heading in the test files by heading.
    - If the set is missing, saves its heading in the test files by heading.
    - Calls `set.add(c.at.replace(/:\d+$/, ""))`.
- Sets the test files for to `(heading: string) => [...(testFilesByHeading.get(heading) ?? [])]`.
- Sets the first edge by rule key to whether `new Map<string, GraphEdge>()`.
- Sets the edges by story to whether `new Map<string, GraphEdge[]>()`.
- Walks through each e in the edges:
  - If `e.ruleKey` and the first edge by rule key does not contain its rule key, saves its rule key in the first edge by rule key.
  - When `e.story`:
    - Looks up its story in the edges by story.
    - If the list is missing, saves its story in the edges by story.
    - Appends the e to the list.
- Sets the heading counts to whether `new Map<string, number>()`.
- For each `{ heading }` in `parsed.ruleBlocks`:
  - Saves the heading in the heading counts.
- Sets the blocks by story key to whether `new Map<string, ParsedRuleBlock[]>()`.
- Sets the rules to an empty object.
- Walks through each block in the parsed's rule blocks:
  - Looks up its story key in the blocks by story key.
  - If the sb is missing, saves its story key in the blocks by story key.
  - Appends the block to the sb.
  - Calls `roleOfRule(block, transSet, guardNameSet)`.
  - Looks up its key in the first edge by rule key.
  - Sets the defs set to `new Set(block.defs)`.
  - Sets the linked comps to an empty list.
  - Walks through each c in the same spec comps:
    - Calls `c.citedHeadings.has(block.heading)`.
    - Sets the symbols to `c.uses.filter((sym) => defsSet.has(sym))` when its uses is non-empty, otherwise an empty list.
    - If the cites rule exists or the symbols is non-empty, appends `{ id: c.id, name: c.name, file: c.file, symbols }` to the linked comps.
  - Finds the entry in `block.quint.split("\n").map((l) => l.trim())` where the l exists and the l does not start with "//".
  - Updates `rules[block.key] = { key: block.key, story: block.story, heading: block.headin…`.
- Sets the stories to an empty object.
- Walks through each story in the outline's stories:
  - Calls `story.title.trim()`.
  - Calls `storyKey(title)`.
  - Sets the story blocks to `blocksByStoryKey.get(sKey) ?? []`.
  - Sets the story edges to `edgesByStory.get(title) ?? []`.
  - Sets the states to `[...new Set(storyEdges.flatMap((e) => [e.from, e.to]))]`.
  - Sets the trans names to `[...new Set(storyEdges.map((e) => e.name))]`.
  - Calls `storyBlocks.flatMap((b) => b.defs)`.
  - Sets the comp map to whether `new Map<string, { id: string; name: string; file: string }>()`.
  - Walks through each b in the story blocks:
    - Walks through each c in `rules[b.key]?.components ?? []`:
      - Saves its ID in the comp map.
  - Walks through each c in `compsByCitedHeading.get(title) ?? []`:
    - Saves its ID in the comp map.
  - Sets the tests to `[...new Set([...testFilesFor(title), ...storyBlocks.flatMap((b) => rules[b.key]?.te…`.
  - Updates `stories[sKey] = { key: sKey, title, states, transitions: transNames, counts…`.
- Returns `{ stories, rules, specComponents: [...specCompsMap.values()] }`.

*Source: [graph.ts:810–933](../../../../packages/studio/src/graph.ts#L810-L933)*

### `graphOfSpec(file, specDir, text, components?, journeys?)`

Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.

*Takes `file` (`string`), `specDir` (`string`), `text` (`string`), optional `components` (`ComponentIndex`), and optional `journeys` (`Citation[]`); returns `SpecModelGraph`.*

- Calls `safeModuleName(file, specDir)`.
- Calls `parseSpecMarkdown(file, text)`.
- Finds the entry in the parsed's vals whose name matches "initial".
- Sets the initial parsed to `parseQuintValue(initialVal.body)` when the initial value exists, otherwise nothing (`undefined`).
- Sets the initial object to whether the initial parsed exists and the initial parsed is an object and `!Array.isArray(initialParsed)…`.
- Sets the state type to `initialVal?.type`.
- When the state type is missing and the initial object exists:
  - Calls `Object.keys(initialObj).sort().join(",")`.
  - For each `[name, fields]` in `parsed.records`:
    - When `fields.map((f) => f.name).sort().join(",") === initKeys`:
      - Updates the state type to the name.
      - Exits the loop.
- Sets the state fields to whether the state type exists and `parsed.records.get(stateType)` or `[]`.
- Sets the output types to whether `new Set<string>()`.
- When the state type exists:
  - For each `[name, fields]` in `parsed.records`:
    - If the fields' length is 2 and `fields.some((f) => f.name === "state" && f.type === stateType)` and `fields.some((f) => f.name === "out")`, adds the name to the output types.
- Sets the rule prefix to `/^(?:always|sometimes|step|leadsTo|law|refines|can)[A-Z]/`.
- Sets the transitions to an empty list when the initial value is missing, otherwise `parsed.defs.filter((d) => { if (rulePrefix.test(d.name) || d.par…`.
- Sets the guards to whether `new Map<string, ParsedDef>()`.
- Walks through each tr in the transitions:
  - Finds the entry in the parsed's defs whose name matches ``can${cap(tr.name)}``.
  - If the g exists, saves its name in the guards.
- Sets the sender parameter to `transitions.flatMap((t) => t.params.filter((p) => p.name === "by"))[0]`.
- Sets the roles to whether `(senderParam && parsed.enums.get(senderParam.type)) ?? []`.
- Sets the role type to `senderParam?.type` when the roles is non-empty, otherwise nothing (`undefined`).
- Calls `parsed.defs .filter((d) => /^step[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, head…`.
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
- Returns `{ file, module, ...(stateType ? { stateType } : {}), stateFields, roles, ...(roleType ? {…`.

*Source: [graph.ts:936–1027](../../../../packages/studio/src/graph.ts#L936-L1027)*

### `safeContainedFile(realRoot, baseDir, candidate)`

*Takes `realRoot` (`string`), `baseDir` (`string`), and `candidate` (`string`); returns `string | undefined`.*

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

*Takes `root` (`string`) and `moduleName` (`string`); returns `string | undefined`.*

- Returns nothing (`undefined`) if `!/^[A-Za-z0-9_]+$/.test(moduleName)`.
- Sets the real root to nothing (`undefined`).
- Tries to updates the real root to `fs.realpathSync(root)`; if that fails, returns nothing (`undefined`).
- Sets the cache directory to ".spec-cache".
- Tries to updates the cache directory to `loadConfig(root).cacheDir`; if that fails, handles it with ``.
- Calls `path.join(root, cacheDir, "oracle")`.
- Calls `safeContainedFile(realRoot, oracleDir, path.join(oracleDir, `${moduleName}.ts`))`.
- Returns the from oracle if the from oracle exists.
- Calls `path.join(root, "gen")`.
- Calls `safeContainedFile(realRoot, directDir, path.join(directDir, `${moduleName}.ts`))`.
- Returns the direct if the direct exists.
- Sets the dirs to nothing (`undefined`).
- Tries to updates the dirs to `codeDirs(root)`; if that fails, updates the dirs to an empty list.
- Walks through each directory in the dirs:
  - When the directory exists:
    - Calls `path.join(root, dir, "gen")`.
    - Calls `safeContainedFile(realRoot, ownerGenDir, path.join(ownerGenDir, `${moduleName}.ts`))`.
    - Returns the found if the found exists.
- Returns nothing (`undefined`).

*Source: [graph.ts:1044–1068](../../../../packages/studio/src/graph.ts#L1044-L1068)*

### `failPending(handle, error)`

*Takes `handle` (`SimWorkerHandle`) and `error` (`string`).*

- Walks through each finish in `handle.pending.values()`:
  - Calls `finish({ available: false, module: "", error })`.

*Source: [graph.ts:1205–1207](../../../../packages/studio/src/graph.ts#L1205-L1207)*

### `computeGenModuleHash(genFile)`

*Takes `genFile` (`string`); returns `{ hash: string; deps: Map<string, string>; }`.*

- Sets the deps to whether `new Map<string, string>()`.
- Sets the parts to an empty list.
- Sets the walk to `(file: string) => { const abs = path.resolve(file); if (deps.has(abs)) return; cons…`.
- Calls `walk(genFile)`.
- Returns `{ hash: short(parts.join("\0")), deps }`.

*Source: [graph.ts:1209–1225](../../../../packages/studio/src/graph.ts#L1209-L1225)*

### `workerHasStaleDep(handle, deps)`

*Takes `handle` (`SimWorkerHandle`) and `deps` (`ReadonlyMap<string, string>`); returns `boolean`.*

- For each `[file, fileHash]` in `deps`:
  - Calls `handle.loadedDeps.get(file)`.
  - Returns true if the previous is set and the previous is not the file hash.
- Returns false.

*Source: [graph.ts:1227–1233](../../../../packages/studio/src/graph.ts#L1227-L1233)*

### `resolveActiveNode(graph, state)`

*Takes `graph` (`SpecModelGraph | undefined`) and `state`; returns `string | undefined`.*

- Returns nothing (`undefined`) if the graph is missing or the state is missing or the state is not an object or `Array.isArray(state)`.
- Sets the rec to the state.
- When the graph's projection kind is "enum" and `graph.statusField`:
  - Sets the v to `rec[graph.statusField]`.
  - Returns whether `typeof v` is `"string" ? v : undefined`.
- When the graph's projection kind is "projected":
  - Sets the bool field to `PRIMARY_BOOL_FIELDS.find((n) => typeof rec[n] === "boolean") ?? graph.stateFields.f…`.
  - Sets the list field to `PRIMARY_LIST_FIELDS.find((n) => Array.isArray(rec[n])) ?? graph.stateFields.find((f…`.
  - When the bool field exists and the list field exists:
    - Calls `projectedMeta(boolField, listField)`.
    - Calls `Boolean(rec[boolField])`.
    - Sets the non empty to whether `Array.isArray(rec[listField])` and `(rec[listField] as unknown[]).length` exceeds 0.
    - Returns `b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (nonEmpty ? meta.ids.ft : meta.ids.ff)`.
- Returns `graph.nodes[0]?.id` when the graph's projection kind is "topology", otherwise returns nothing (`undefined`).

*Source: [graph.ts:1235–1256](../../../../packages/studio/src/graph.ts#L1235-L1256)*

### `Simulator.close()`

Returns `this.closing ??= Promise.all(Array.from(this.workers, (handle) => { failPending(handle, "…`.

*Source: [graph.ts:1265–1273](../../../../packages/studio/src/graph.ts#L1265-L1273)*

### `Simulator.cachedSpecGraphForModule(root, specDir, moduleName)`

*Takes `root` (`string`), `specDir` (`string`), and `moduleName` (`string`); returns `SpecModelGraph | undefined`.*

- Sets the direction to ``${specDir}/${moduleName.replaceAll("__", "/")}``.
- For each `candidate` in `[`${rel}.md`, `${rel}/index.md`]`:
  - Calls `path.join(root, candidate)`.
  - When `fs.statSync(full, { throwIfNoEntry: false })?.isFile()`:
    - Calls `fs.readFileSync(full, "utf8")`.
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

*Takes `moduleUrl` (`string`) and `deps` (`ReadonlyMap<string, string>`); returns `SimWorkerHandle`.*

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
- Sets the handle to `{ worker, loadedUrls: new Set(), loadedDeps: new Map(), pending: new Map(), retirin…`.
- Calls `worker.on("message", (msg: { id: number; result: SimResult }) => { const resolve = hand…`.
- Sets the fail all to `(reason: string) => { if (this.activeWorker === handle) this.activeWorker = undefin…`.
- Calls `worker.on("error", (err: unknown) => failAll(err instanceof Error ? err.message : Strin…`.
- Calls `worker.on("exit", (code) => { this.workers.delete(handle); if (handle.pending.size > 0)…`.
- Updates `this.activeWorker = handle`.
- Calls `this.workers.add(handle)`.
- Returns the handle.

*Source: [graph.ts:1296–1337](../../../../packages/studio/src/graph.ts#L1296-L1337)*

### `Simulator.simulate(root, moduleName, body)`

*Takes `root` (`string`), `moduleName` (`string`), and `body` (`{ state?: unknown; event?: unknown; by?: unknown }`); asynchronously returns `Promise<SimResult>`.*

- Returns `{ available: false, module: moduleName, error: "simulation worker closed" }` if `this.closing`.
- Calls `locateGenModule(root, moduleName)`.
- Returns `{ available: false, module: moduleName }` if the gen file is missing.
- Tries the following:
  - Calls `computeGenModuleHash(genFile)`.
  - Sets the URL to ``${pathToFileURL(genFile).href}?h=${hash}``.
  - Calls `this.cachedSpecGraphForModule(root, specDirOf(root), moduleName)`.
  - Sets the unique edges to whether `new Map<string, GraphEdge>()`.
  - Walks through each edge in `graph?.edges ?? []`:
    - If the unique edges does not contain its name, saves its name in the unique edges.
  - Calls `this.getWorker(url, deps)`.
  - Calls `handle.loadedUrls.add(url)`.
  - For each `[file, fileHash]` in `deps`:
    - Saves the file in the handle's loaded deps.
  - Sets the ID to `++this.requestId`.
  - Sets the raw to `new Promise<SimResult>((resolve) => { let settled = false; const finish = (res: Sim…`.
  - Returns `{ ...raw, module: moduleName }` when the raw's available is missing, otherwise returns `{ ...raw, activeNode: resolveActiveNode(graph, raw.state) }`.
  If `error (e)` occurs:
    - Returns `{ available: false, module: moduleName, error: (e as Error).message }`.

*Source: [graph.ts:1339–1397](../../../../packages/studio/src/graph.ts#L1339-L1397)*
