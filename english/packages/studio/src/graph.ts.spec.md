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

Returns the result of `s.replace(/\s+/g, " ").trim()`.

*Source: [graph.ts:157](../../../../packages/studio/src/graph.ts#L157)*

### `normSpec(s)`

*Takes `s` (`string`); returns `string`.*

Returns the result of `s.replace(/^\.\//, "")`.

*Source: [graph.ts:158](../../../../packages/studio/src/graph.ts#L158)*

### `specDirOf(root)`

The directory of the spec tree the check reads, from the project root: `spec/`, or the project's `spec.dir`. Each owner's specs are in it (SPEC.md, "One spec tree"). A configuration that cannot be read is the check's to report. @throws {never}

*Takes `root` (`string`); returns `string`.*

- Tries to returns `loadConfig(root).spec.dir`; if that fails, returns `"spec"`.

*Source: [graph.ts:164–170](../../../../packages/studio/src/graph.ts#L164-L170)*

### `safeModuleName(file, specDir)`

*Takes `file` (`string`) and `specDir` (`string`); returns `string`.*

- Tries to returns the result of `specName(file, specDir)`; if that fails, returns `path.posix.basename(file, ".md").replace(/[^A-Za-z0-9_]/g, "_") || "spec"`.

*Source: [graph.ts:172–178](../../../../packages/studio/src/graph.ts#L172-L178)*

### `stripComments(text)`

*Takes `text` (`string`); returns `string`.*

- Sets `out` to `""`.
- Sets `mode` to `""`.
- **For let i = 0; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `mode` is "" and `ch` is '"':
    - Updates `mode = '"'`.
    - Updates `out += ch`.
  - **Otherwise:**
    - **If** `mode` is "" and `ch` is "/" and `text[i + 1]` is "/":
      - Updates `mode = "//"`.
      - Increments `i`.
    - **Otherwise:**
      - **If** `mode` is "" and `ch` is "/" and `text[i + 1]` is "*":
        - Updates `mode = "/*"`.
        - Increments `i`.
      - **Otherwise:**
        - **If** `mode` is "":
          - Updates `out += ch`.
        - **Otherwise:**
          - **If** `mode` is '"':
            - Updates `out += ch`.
            - **If** `ch` is "\\" and `i + 1` is below `text.length`:
              - Updates `out += text[++i]`.
            - **Otherwise:**
              - If `ch` is '"', updates `mode = ""`.
          - **Otherwise:**
            - **If** `mode` is "//" and `ch` is "\n":
              - Updates `mode = ""`.
              - Updates `out += "\n"`.
            - **Otherwise:**
              - **If** `mode` is "/*" and `ch` is "*" and `text[i + 1]` is "/":
                - Updates `mode = ""`.
                - Increments `i`.
              - **Otherwise:**
                - If `mode` is "/*" and `ch` is "\n", updates `out += "\n"`.
- Returns `out`.

*Source: [graph.ts:180–199](../../../../packages/studio/src/graph.ts#L180-L199)*

### `skipQuotedString(text, openAt)`

*Takes `text` (`string`) and `openAt` (`number`); returns `number`.*

- **For let i = openAt + 1; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is "\\":
    - Increments `i`.
    - Skips to the next iteration.
  - Returns `i` if `ch` is '"'.
- Returns `text.length - 1`.

*Source: [graph.ts:201–208](../../../../packages/studio/src/graph.ts#L201-L208)*

### `scanTopLevel(text, onTop)`

*Takes `text` (`string`) and `onTop` (`(index: number) => boolean | void`).*

- Sets `depth` to `0`.
- **For let i = 0; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is '"':
    - Updates `i = skipQuotedString(text, i)`.
    - Skips to the next iteration.
  - **If** `ch` is "(" or `ch` is "[" or `ch` is "{":
    - Increments `depth`.
  - **Otherwise:**
    - **If** `ch` is ")" or `ch` is "]" or `ch` is "}":
      - Updates `depth = Math.max(0, depth - 1)`.
    - **Otherwise:**
      - Returns if `depth` is `0` and `onTop(i)` is `true`.

*Source: [graph.ts:210–219](../../../../packages/studio/src/graph.ts#L210-L219)*

### `splitTopLevel(text, sep)`

*Takes `text` (`string`) and `sep` (`string`); returns `string[]`.*

- Sets `parts` to `[]`.
- Sets `start` to `0`.
- Sets `skipUntil` to `-1`.
- Calls `scanTopLevel(text, (i) => { if (i < skipUntil || !text.startsWith(sep, i)) return; part…`.
- Calls `text.slice(start).trim()` (as `tail`).
- If `tail`, appends `tail` to `parts`.
- Returns `parts`.

*Source: [graph.ts:221–234](../../../../packages/studio/src/graph.ts#L221-L234)*

### `findMatching(text, openAt, open, close)`

*Takes `text` (`string`), `openAt` (`number`), `open` (`string`), and `close` (`string`); returns `number`.*

- Sets `depth` to `0`.
- **For let i = openAt; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `ch` is '"':
    - Updates `i = skipQuotedString(text, i)`.
    - Skips to the next iteration.
  - **If** `ch` is `open`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `ch` is `close`:
      - Decrements `depth`.
      - Returns `i` if `depth` is `0`.
- Returns `-1`.

*Source: [graph.ts:236–248](../../../../packages/studio/src/graph.ts#L236-L248)*

### `parseParams(raw)`

*Takes `raw` (`string`); returns `{ name: string; type: string; }[]`.*

Returns `[]` if `!raw.trim()`, then returns the result of `splitTopLevel(raw, ",").flatMap((part) => { const at = part.indexOf(":"); if (at < 0) r…`.

*Source: [graph.ts:250–259](../../../../packages/studio/src/graph.ts#L250-L259)*

### `parseRecordFields(body)`

*Takes `body` (`string`); returns `{ name: string; type: string; }[] | undefined`.*

- Calls `body.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` does not start with `"{"` or `trimmed` does not end with `"}"`.
- Calls `trimmed.slice(1, -1).trim()` (as `inner`).
- Returns `[]` if `inner` is missing or false.
- Sets `fields` to `[]`.
- **For each `part` in `splitTopLevel(inner, ",")`:**
  - Calls `part.indexOf(":")` (as `at`).
  - If `at` is below `0`, skips to the next iteration.
  - Calls `part.slice(0, at).trim()` (as `name`).
  - Calls `collapse(part.slice(at + 1))` (as `type`).
  - If `name` and `type`, appends `{ name, type }` to `fields`.
- Returns `fields`.

*Source: [graph.ts:261–275](../../../../packages/studio/src/graph.ts#L261-L275)*

### `parseEnumVariants(body)`

*Takes `body` (`string`); returns `string[] | undefined`.*

Calls `splitTopLevel(body, "|")` (as `parts`), returns `undefined` if `parts.length` is below `2`, and returns `parts.every((p) => /^[A-Z][A-Za-z0-9_]*$/.test(p)) ? parts : undefined`.

*Source: [graph.ts:277–281](../../../../packages/studio/src/graph.ts#L277-L281)*

### `parseQuintValue(raw)`

*Takes `raw` (`string`).*

- Calls `raw.trim()` (as `text`).
- Returns `true` if `text` is "true".
- Returns `false` if `text` is "false".
- If `/^-?\d+$/.test(text)`, returns the result of `Number(text)`.
- If `text` starts with `'"'` and `text` ends with `'"'`, returns the result of `text.slice(1, -1)`.
- Returns `text` if `/^[A-Z][A-Za-z0-9_]*$/.test(text)`.
- **If** `text` starts with `"List("` and `text.endsWith(")")`:
  - Calls `text.slice(5, -1).trim()` (as `inner`).
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- **If** `text` starts with `"Set("` and `text.endsWith(")")`:
  - Calls `text.slice(4, -1).trim()` (as `inner`).
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- **If** `text` starts with `"{"` and `text` ends with `"}"`:
  - Sets `obj` to `{}`.
  - **For each `part` in `splitTopLevel(text.slice(1, -1), ",")`:**
    - Calls `part.indexOf(":")` (as `at`).
    - If `at` is below `0`, skips to the next iteration.
    - Calls `part.slice(0, at).trim()` (as `key`).
    - Calls `part.slice(at + 1).trim()` (as `val`).
    - If `key`, updates `obj[key] = parseQuintValue(val)`.
  - Returns `obj`.
- Returns `text`.

*Source: [graph.ts:283–310](../../../../packages/studio/src/graph.ts#L283-L310)*

### `splitDeclarations(code)`

*Takes `code` (`string`); returns `string[]`.*

- Calls `stripComments(code)` (as `clean`).
- Calls `clean.split("\n")` (as `lines`).
- Sets `chunks` to `[]`.
- Sets `current` to `[]`.
- Sets `depth` to `0`.
- Sets `baseIndent` to `undefined`.
- Sets `startsDecl` to `/^\s*(?:import\s+|type\s+|const\s+|(?:pure\s+)?(?:def|val)\s+)/`.
- **For each `line` in `lines`:**
  - Sets `indent` to `line.length - line.trimStart().length`.
  - **If** `depth` is `0` and `startsDecl.test(line)` and `baseIndent` is missing or `indent` is at most `baseIndent`:
    - If `current.length`, appends `current.join("\n").trim()` to `chunks`.
    - Updates `current = [line]`.
    - Updates `baseIndent = indent`.
  - **Otherwise:**
    - If `current.length` or `line.trim()`, appends `line` to `current`.
  - **For let i = 0; i < line.length; i++:**
    - Sets `ch` to `line[i]`.
    - **If** `ch` is '"':
      - Updates `i = skipQuotedString(line, i)`.
      - Skips to the next iteration.
    - **If** `ch` is "(" or `ch` is "[" or `ch` is "{":
      - Increments `depth`.
    - **Otherwise:**
      - If `ch` is ")" or `ch` is "]" or `ch` is "}", updates `depth = Math.max(0, depth - 1)`.
- If `current.length`, appends `current.join("\n").trim()` to `chunks`.
- Returns the result of `chunks.filter(Boolean)`.

*Source: [graph.ts:312–338](../../../../packages/studio/src/graph.ts#L312-L338)*

### `parseDeclChunk(chunk, block, out)`

*Takes `chunk` (`string`), `block` (`ParsedRuleBlock`), and `out` (`ParsedSpecData`).*

- Calls `chunk.match(/^import\s+([A-Za-z_]\w*)/)` (as `imp`).
- **If** `imp`:
  - If `!out.imports.includes(imp[1])`, appends `imp[1]` to `out.imports`.
  - Returns.
- Calls `chunk.match(/^type\s+([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/)` (as `typeMatch`).
- **If** `typeMatch`:
  - Sets `[, name, body]` to `typeMatch`.
  - Appends `name` to `block.defs`.
  - Appends `{ name, body: body.trim(), ruleKey: block.key }` to `out.types`.
  - Calls `parseEnumVariants(body)` (as `variants`).
  - If `variants`, saves `name` in `out.enums`.
  - Calls `parseRecordFields(body)` (as `fields`).
  - If `fields`, saves `name` in `out.records`.
  - Returns.
- Calls `chunk.match(/^const\s+([A-Za-z_]\w*)\s*:/)` (as `constMatch`).
- **If** `constMatch`:
  - Appends `constMatch[1]` to `block.defs`.
  - Returns.
- Calls `chunk.match(/^(?:pure\s+)?val\s+([A-Za-z_]\w*)(?:\s*:\s*([^=]+?))?\s*=\s*([\s\S]+)$/)` (as `valMatch`).
- **If** `valMatch`:
  - Sets `[, name, type, body]` to `valMatch`.
  - Appends `name` to `block.defs`.
  - Appends `{ name, type: type?.trim(), body: body.trim(), story: block…` to `out.vals`.
  - If `name` starts with `"fair_"`, saves `name.slice(5)` in `out.fairs`.
  - **If** `name` starts with `"within_"`:
    - Calls `Number(body.trim())` (as `n`).
    - If `n` is a finite number, saves `name.slice(7)` in `out.withins`.
  - Returns.
- Calls `chunk.match(/^(?:pure\s+)?def\s+([A-Za-z_]\w*)\s*\(/)` (as `defHead`).
- Returns if `defHead` is missing or false.
- Calls `chunk.indexOf("(", defHead.index)` (as `openParen`).
- Calls `findMatching(chunk, openParen, "(", ")")` (as `closeParen`).
- Returns if `closeParen` is below `0`.
- Sets `name` to `defHead[1]`.
- Calls `parseParams(chunk.slice(openParen + 1, closeParen))` (as `params`).
- Calls `chunk.slice(closeParen + 1)` (as `rest`).
- Calls `rest.indexOf("=")` (as `eqAt`).
- Returns if `eqAt` is below `0`.
- Calls `rest.slice(0, eqAt).trim()` (as `retRaw`).
- Sets `returnType` to `collapse(retRaw.slice(1))` when `retRaw` starts with `":"`, otherwise `undefined`.
- Calls `rest.slice(eqAt + 1).trim()` (as `body`).
- Appends `name` to `block.defs`.
- Appends `{ name, params, returnType, body, story: block.story, ruleK…` to `out.defs`.

*Source: [graph.ts:340–389](../../../../packages/studio/src/graph.ts#L340-L389)*

### `parseSpecMarkdown(file, text)`

*Takes `file` (`string`) and `text` (`string`); returns `{ outline: ReturnType<typeof outlineOf>; parsed: ParsedSpecData; }`.*

- Calls `outlineOf(file, text)` (as `outline`).
- Sets `parsed` to `{ imports: [], types: [], enums: new Map(), records: new Map(), vals: [], defs: [],…`.
- **For each `story` in `outline.stories`:**
  - Calls `story.title.trim()` (as `sTitle`).
  - Calls `storyKey(sTitle)` (as `sKey`).
  - **For each `rule` in `story.rules`:**
    - Calls `rule.title.trim()` (as `rHeading`).
    - Calls `ruleKey(sTitle, rHeading)` (as `rKey`).
    - Calls `itemsOf(rule.body).filter((i) => i.quint).map((i) => i.text).join("\n\n")` (as `quint`).
    - Sets `block` to `{ story: sTitle, storyKey: sKey, heading: rHeading, key: rKey, quint, defs: [] }`.
    - Appends `block` to `parsed.ruleBlocks`.
    - If `quint` is missing or false, skips to the next iteration.
    - **For each `chunk` in `splitDeclarations(quint)`:**
      - Calls `parseDeclChunk(chunk, block, parsed)`.
- Returns `{ outline, parsed }`.

*Source: [graph.ts:391–411](../../../../packages/studio/src/graph.ts#L391-L411)*

### `extractSender(guardBody, roles)`

*Takes `guardBody` (`string | undefined`) and `roles` (`string[]`); returns `string | undefined`.*

Returns `undefined` if `guardBody` is missing or false, calls `guardBody.match(/\bby\s*==\s*([A-Z][A-Za-z0-9_]*)\b/)` (as `eq`), returns `eq[1]` if `eq` and `roles.length` is missing or false or `roles.includes(eq[1])`, and returns `undefined`.

*Source: [graph.ts:413–418](../../../../packages/studio/src/graph.ts#L413-L418)*

### `extractFromStates(guardBody, stateParam, statusField, variants)`

*Takes `guardBody` (`string | undefined`), `stateParam` (`string`), `statusField` (`string`), and `variants` (`string[]`); returns `string[] | undefined`.*

- Returns `undefined` if `guardBody` is missing or false.
- Sets `escaped` to ``${escapeRegex(stateParam)}\\.${escapeRegex(statusField)}``.
- Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*==\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…` (as `eqMatches`).
- Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*!=\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…` (as `neqMatches`).
- **If** `eqMatches.length`:
  - Calls `new RegExp(`not\\s*\\([^)]*\\b${escaped}\\s*==`).test(guardBody)` (as `isNegated`).
  - Returns `[...new Set(eqMatches)]` if `isNegated` is missing or false.
- **If** `neqMatches.length`:
  - Sets `blocked` to `new Set(neqMatches)`.
  - Calls `variants.filter((v) => !blocked.has(v))` (as `allowed`).
  - Returns `allowed` if `allowed.length`.
- Returns `undefined`.

*Source: [graph.ts:420–437](../../../../packages/studio/src/graph.ts#L420-L437)*

### `parseIfExpr(expr)`

*Takes `expr` (`string`); returns `{ cond: string; thenBranch: string; elseBranch: string; } | undefined`.*

- Calls `expr.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` does not start with `"if"`.
- Calls `trimmed.indexOf("(")` (as `open`).
- Returns `undefined` if `open` is below `0`.
- Calls `findMatching(trimmed, open, "(", ")")` (as `close`).
- Returns `undefined` if `close` is below `0`.
- Calls `collapse(trimmed.slice(open + 1, close))` (as `cond`).
- Calls `trimmed.slice(close + 1).trim()` (as `rest`).
- Sets `elseAt` to `-1`.
- Calls `scanTopLevel(rest, (i) => { if (rest.startsWith("else", i) && (i === 0 || /\W/.test(res…`.
- Returns `undefined` if `elseAt` is below `0`.
- Returns `{ cond, thenBranch: rest.slice(0, elseAt).trim(), elseBranch: rest.slice(elseAt + 4).trim…`.

*Source: [graph.ts:439–457](../../../../packages/studio/src/graph.ts#L439-L457)*

### `extractFieldExpr(body, field)`

*Takes `body` (`string`) and `field` (`string`); returns `string | undefined`.*

- **For let i = 0; i < body.length; i++:**
  - If `body[i]` is not "{", skips to the next iteration.
  - Calls `findMatching(body, i, "{", "}")` (as `close`).
  - Calls `body.slice(i + 1, close > i ? close : body.length)` (as `inner`).
  - **For each `part` in `splitTopLevel(inner, ",")`:**
    - Calls `part.indexOf(":")` (as `at`).
    - If `at` is below `0`, skips to the next iteration.
    - If `part.slice(0, at).trim()` is `field`, returns the result of `part.slice(at + 1).trim()`.
- Returns `undefined`.

*Source: [graph.ts:459–471](../../../../packages/studio/src/graph.ts#L459-L471)*

### `extractTargetBranches(body, statusField, variants, enumParam?)`

*Takes `body` (`string`), `statusField` (`string`), `variants` (`string[]`), and optional `enumParam` (`string`); returns `{ to: string; condition?: string; isParam?: boolean; }[]`.*

- Calls `body.trim()` (as `trimmed`).
- Calls `parseIfExpr(trimmed)` (as `topIf`).
- **If** `topIf`:
  - Calls `extractTargetBranches(topIf.thenBranch, statusField, variants, enumParam) .map((b) => (…` (as `yes`).
  - Calls `extractTargetBranches(topIf.elseBranch, statusField, variants, enumParam) .map((b) => (…` (as `no`).
  - Returns `[...yes, ...no]`.
- Calls `extractFieldExpr(trimmed, statusField)` (as `value`).
- Returns `[{ to: "__SELF__" }]` if `value` is missing or false.
- Calls `parseIfExpr(value)` (as `valIf`).
- **If** `valIf`:
  - Sets `out` to `[]`.
  - Calls `valIf.thenBranch.trim()` (as `t`).
  - Calls `valIf.elseBranch.trim()` (as `e`).
  - If `variants.includes(t)`, appends `{ to: t, condition: valIf.cond }` to `out`.
  - If `variants.includes(e)`, appends `{ to: e, condition: `not(${valIf.cond})` }` to `out`.
  - Returns `out.length ? out : [{ to: "__SELF__" }]`.
- Calls `value.trim()` (as `clean`).
- Returns `[{ to: clean }]` if `variants.includes(clean)`.
- Returns `[{ to: "__PARAM__", isParam: true }]` if `enumParam` and `clean` is `enumParam`.
- Returns `[{ to: "__SELF__" }]`.

*Source: [graph.ts:473–498](../../../../packages/studio/src/graph.ts#L473-L498)*

### `extractScopedStates(expr, statusField, variants)`

*Takes `expr` (`string`), `statusField` (`string`), and `variants` (`string[]`); returns `string[]`.*

- Calls `expr.indexOf("implies")` (as `impliesAt`).
- Returns `[]` if `impliesAt` is below `0`.
- Calls `expr.slice(0, impliesAt)` (as `lhs`).
- Calls `[...lhs.matchAll(new RegExp(`\\.${escapeRegex(statusField)}\\s*==\\s*([A-Z][A-Za-z0-9_]…` (as `found`).
- Returns `[...new Set(found)]`.

*Source: [graph.ts:500–507](../../../../packages/studio/src/graph.ts#L500-L507)*

### `collectGoals(defs, nodeMap?, targetOf?)`

*Takes `defs` (`ParsedDef[]`), optional `nodeMap` (`Map<string, GraphNode>`), and optional `targetOf` (`(expr: string) => { id: string; exact: boolean } | undefined`); returns `{ name: string; heading: string; expr: string; ruleKey: string; }[]`.*

- Sets `goals` to `[]`.
- **For each `def` in `defs`:**
  - If `!/^sometimes[A-Z]/.test(def.name)`, skips to the next iteration.
  - Calls `collapse(def.body)` (as `expr`).
  - Appends `{ name: def.name, heading: def.ruleHeading, expr, ruleKey: …` to `goals`.
  - Sets `hit` to `targetOf(expr)` when `nodeMap` and `targetOf`, otherwise `undefined`.
  - If `hit` and `nodeMap?.has(hit.id)` and `hit.exact` or `!nodeMap.get(hit.id)!.goal`, updates `nodeMap.get(hit.id)!.goal = def.ruleHeading`.
- Returns `goals`.

*Source: [graph.ts:525–541](../../../../packages/studio/src/graph.ts#L525-L541)*

### `makeEdge(tr, guardDef, roles, from, to, extra?)`

*Takes `tr` (`ParsedDef`), `guardDef` (`ParsedDef | undefined`), `roles` (`string[]`), `from` (`string`), `to` (`string`), and optional `extra` (`{ idSuffix?: string; condition?: string; liveness?: GraphEd…`); returns `GraphEdge`.*

- Sets `guardExpr` to `collapse(guardDef.body)` when `guardDef`, otherwise `undefined`.
- Calls `extractSender(guardExpr, roles)` (as `sender`).
- Calls `tr.params.slice(1).filter((p) => p.name !== "by")` (as `params`).
- Sets `quint` to ``${guardDef.quint}\n${tr.quint}`` when `guardDef`, otherwise `tr.quint`.
- Returns `{ id: `${tr.name}:${from}->${to}${extra?.idSuffix ?? ""}`, name: tr.name, from, to, ...(g…`.

*Source: [graph.ts:543–571](../../../../packages/studio/src/graph.ts#L543-L571)*

### `buildEnumProjection(ctx, stateType, statusField, statusEnumType, variants)`

*Takes `ctx` (`ProjectionContext`), `stateType` (`string`), `statusField` (`string`), `statusEnumType` (`string`), and `variants` (`string[]`); returns `ProjectionOutput`.*

- Sets `{ parsed, initialObj, transitions, guar…` to `ctx`.
- Sets `initialStatus` to `typeof initialObj?.[statusField] === "string" && variants.includes(initialObj[statu…`.
- Sets `nodeMap` to `new Map<string, GraphNode>(variants.map((v) => [v, { id: v, label: v, ...(v === ini…`.
- Sets `globalInvariants` to `[]`.
- **For each `def` in `parsed.defs`:**
  - If `!/^always[A-Z]/.test(def.name)`, skips to the next iteration.
  - Calls `collapse(def.body)` (as `expr`).
  - Calls `extractScopedStates(expr, statusField, variants)` (as `scoped`).
  - **If** `scoped.length`:
    - **For each `st` in `scoped`:**
      - Appends `def.ruleHeading` to `nodeMap.get(st)?.invariants`.
  - **Otherwise:**
    - Appends `{ name: def.name, heading: def.ruleHeading, expr, ruleKey: …` to `globalInvariants`.
- Calls `escapeRegex(statusField)` (as `escapedStatus`).
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const pureMatch = expr.match(new RegExp(…` (as `goals`).
- Sets `livenessByFrom` to `new Map<string, { rule: string; within?: number }>()`.
- **For each `def` in `parsed.defs`:**
  - If `!/^leadsTo[A-Z]/.test(def.name)`, skips to the next iteration.
  - **For each `st` in `extractScopedStates(collapse(def.body), statusField, varian…`:**
    - Saves `st` in `livenessByFrom`.
- Sets `fromCountByState` to `new Map<string, number>()`.
- **For each `u` in `transitions`:**
  - Calls `extractFromStates(guards.get(u.name)?.body, u.params[0]?.name ?? "s", statusField, vari…` (as `uFrom`).
  - If `uFrom` is missing or false, skips to the next iteration.
  - **For each `st` in `new Set(uFrom)`:**
    - Saves `st` in `fromCountByState`.
- Sets `edges` to `[]`.
- **For each `tr` in `transitions`:**
  - Calls `guards.get(tr.name)` (as `guardDef`).
  - Sets `guardExpr` to `collapse(guardDef.body)` when `guardDef`, otherwise `undefined`.
  - Sets `stateParam` to `tr.params[0]?.name ?? "s"`.
  - Sets `enumParam` to `tr.params.slice(1).find((p) => p.type === statusEnumType && p.name !== "by")?.name`.
  - Calls `extractTargetBranches(tr.body, statusField, variants, enumParam)` (as `branches`).
  - Sets `fromStates` to `extractFromStates(guardExpr, stateParam, statusField, variants) ?? extractFromState…`.
  - **If** `branches.some((b) => b.isParam)` and `enumParam`:
    - Calls `escapeRegex(stateParam)` (as `sp`).
    - Calls `escapeRegex(enumParam)` (as `ep`).
    - Calls `guardExpr?.match(new RegExp(`not\\s*\\(\\s*${sp}\\.${escapedStatus}\\s*==\\s*([A-Z]\\w*…` (as `forbid`).
    - Calls `Boolean(guardExpr && new RegExp(`${sp}\\.${escapedStatus}\\s*!=\\s*${ep}`).test(guardEx…` (as `noSame`).
    - **For each `from` in `fromStates ?? variants`:**
      - **For each `to` in `variants`:**
        - If `noSame` and `from` is `to`, skips to the next iteration.
        - If `forbid` and `forbid[1]` is `from` and `forbid[2]` is `to`, skips to the next iteration.
        - Appends `makeEdge(tr, guardDef, roles, from, to)` to `edges`.
    - Skips to the next iteration.
  - Sets `sources` to `fromStates ?? [initialStatus]`.
  - **For each `from` in `sources`:**
    - **For let bi = 0; bi < branches.length; bi++:**
      - Sets `branch` to `branches[bi]`.
      - Sets `to` to `from` when `branch.to` is "__SELF__", otherwise `branch.to`.
      - Calls `parsed.fairs.get(tr.name)` (as `fair`).
      - Calls `livenessByFrom.get(from)` (as `live`).
      - Sets `liveness` to `live && from !== to && (fair || fromCountByState.get(from) === 1) ? { rule: live.ru…`.
      - Appends `makeEdge(tr, guardDef, roles, from, to, { idSuffix: branche…` to `edges`.
- Returns `{ nodes: [...nodeMap.values()], edges, globalInvariants, goals, projectionLabel: `State e…`.

*Source: [graph.ts:573–667](../../../../packages/studio/src/graph.ts#L573-L667)*

### `projectedMeta(boolField, listField)`

*Takes `boolField` (`string`) and `listField` (`string`); returns `{ meta: ProjectedSpec; labels: Record<string, string>; }`.*

- Sets `isOnline` to `boolField === "online"`.
- Calls `["pending", "queue", "queued"].includes(listField)` (as `isQueue`).
- Sets `bTrue` to `"Online"` when `isOnline`, otherwise `cap(boolField)`.
- Sets `bFalse` to `"Offline"` when `isOnline`, otherwise ``Not ${boolField}``.
- Sets `lEmpty` to `"Synced"` when `isQueue`, otherwise ``Empty ${listField}``.
- Sets `lSome` to `"Queued"` when `isQueue`, otherwise ``Has ${listField}``.
- Sets `ids` to `isOnline && isQueue ? { tf: "online_synced", tt: "online_queued", ff: "offline_sync…`.
- Returns `{ meta: { boolField, listField, ids }, labels: { [ids.tf]: `${bTrue} · ${lEmpty}`, [ids.t…`.

*Source: [graph.ts:675–694](../../../../packages/studio/src/graph.ts#L675-L694)*

### `buildProjectedProjection(ctx, boolField, listField)`

*Takes `ctx` (`ProjectionContext`), `boolField` (`string`), and `listField` (`string`); returns `ProjectionOutput`.*

- Sets `{ parsed, initialObj, transitions, guar…` to `ctx`.
- Calls `projectedMeta(boolField, listField)` (as `{ meta, labels }`).
- Sets `initBool` to `initialObj[boolField]` when `typeof initialObj?.[boolField]` is "boolean", otherwise `true`.
- Sets `initList` to `initialObj[listField].length > 0` when `Array.isArray(initialObj?.[listField])`, otherwise `false`.
- Sets `initId` to `(initList ? meta.ids.tt : meta.ids.tf)` when `initBool`, otherwise `(initList ? meta.ids.ft : meta.…`.
- Sets `predicates` to `{ [meta.ids.tf]: `${boolField} && ${listField}.length == 0`, [meta.ids.tt]: `${bool…`.
- Calls `[meta.ids.tf, meta.ids.tt, meta.ids.ff, meta.ids.ft].map((id) => ({ id, label: labels[i…` (as `nodes`).
- Sets `nodeMap` to `new Map(nodes.map((n) => [n.id, n]))`.
- Calls `parsed.defs .filter((d) => /^always[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, he…` (as `globalInvariants`).
- Calls `escapeRegex(boolField)` (as `escBool`).
- Calls `escapeRegex(listField)` (as `escList`).
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const negBool = new RegExp(`not\\s*\\(\\…` (as `goals`).
- Sets `edges` to `[]`.
- Sets `idFor` to `(b: boolean, nonEmpty: boolean) => (b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (n…`.
- **For each `tr` in `transitions`:**
  - Calls `guards.get(tr.name)` (as `guardDef`).
  - Sets `guardExpr` to `collapse(guardDef.body)` when `guardDef`, otherwise `undefined`.
  - Sets `stateParam` to `tr.params[0]?.name ?? "c"`.
  - Calls `escapeRegex(stateParam)` (as `sp`).
  - Calls `Boolean(guardExpr && new RegExp(`(?:not\\s*\\(\\s*${sp}\\.${escBool}\\s*\\)|${sp}\\.${e…` (as `reqFalse`).
  - Sets `reqTrue` to `!reqFalse && Boolean(guardExpr && new RegExp(`\\b${sp}\\.${escBool}\\b`).test(guard…`.
  - Sets `boolInputs` to `[true]` when `reqTrue`, otherwise `reqFalse ? [false] : [true, false]`.
  - Calls `extractFieldExpr(tr.body, boolField)` (as `boolAssign`).
  - Sets `nextBool` to `(b: boolean) => (boolAssign === "true" ? true : boolAssign === "false" ? false : b)`.
  - Sets `listAssign` to `extractFieldExpr(tr.body, listField) ?? ""`.
  - Calls `/\.(?:append|concat)\s*\(/.test(listAssign)` (as `addsList`).
  - Calls `/\b(?:without|drop|tail|take)\s*\(|\.select\s*\(|^List\(\s*\)$/.test(listAssign)` (as `removesList`).
  - Sets `pairs` to `[]`.
  - **For each `b` in `boolInputs`:**
    - Calls `nextBool(b)` (as `nb`).
    - **If** `addsList`:
      - Appends `[idFor(b, false), idFor(nb, true)]` to `pairs`.
      - If `b` is missing or false, appends `[idFor(b, true), idFor(nb, true)]` to `pairs`.
    - **Otherwise:**
      - **If** `removesList`:
        - Appends `[idFor(b, true), idFor(nb, false)]` to `pairs`.
      - **Otherwise:**
        - **If** `nb` is not `b`:
          - Appends `[idFor(b, false), idFor(nb, false)]` to `pairs`.
        - **Otherwise:**
          - Appends `[idFor(b, false), idFor(nb, false)]` to `pairs`.
  - **For each `[from, to]` in `pairs`:**
    - Appends `makeEdge(tr, guardDef, roles, from, to)` to `edges`.
- Returns `{ nodes, edges, globalInvariants, goals, projectionLabel: `Projected: ${boolField} × ${li…`.

*Source: [graph.ts:696–768](../../../../packages/studio/src/graph.ts#L696-L768)*

### `chooseProjection(parsed, stateType, stateFields, guards)`

*Takes `parsed` (`ParsedSpecData`), `stateType` (`string | undefined`), `stateFields` (`{ name: string; type: string }[]`), and `guards` (`Map<string, ParsedDef>`); returns `{ kind: "enum"; statusField: string; enumType: string; variants: string[]; } | { kind: "projected"; boolField: string; listField: string; } | { kind: "topology"; } | { kind: "libr…`.*

- Calls `parsed.vals.some((v) => v.name === "initial")` (as `hasInitial`).
- Returns `{ kind: "library" }` if `hasInitial` is missing or false.
- Calls `stateFields.filter((f) => parsed.enums.has(f.type))` (as `enumFields`).
- Calls `[...guards.values()].map((g) => g.body)` (as `guardBodies`).
- Sets `pickedEnum` to `enumFields.find((f) => LIFECYCLE_FIELDS.has(f.name)) ?? enumFields.find((f) => guar…`.
- Returns `{ kind: "enum", statusField: pickedEnum.name, enumType: pickedEnum.type, variants: parsed…` if `pickedEnum`.
- Calls `stateFields.filter((f) => f.type === "bool")` (as `boolFields`).
- Calls `stateFields.filter((f) => /^(?:List|Set)\[/.test(f.type))` (as `listFields`).
- **If** `boolFields.length` and `listFields.length`:
  - Sets `boolField` to `PRIMARY_BOOL_FIELDS.find((n) => boolFields.some((f) => f.name === n)) ?? boolFields…`.
  - Sets `listField` to `PRIMARY_LIST_FIELDS.find((n) => listFields.some((f) => f.name === n)) ?? listFields…`.
  - Returns `{ kind: "projected", boolField, listField }`.
- Returns `stateType || hasInitial ? { kind: "topology" } : { kind: "library" }`.

*Source: [graph.ts:770–796](../../../../packages/studio/src/graph.ts#L770-L796)*

### `roleOfRule(block, transitions, guards)`

*Takes `block` (`ParsedRuleBlock`), `transitions` (`Set<string>`), and `guards` (`Set<string>`); returns `RuleRole`.*

- Returns `"transition"` if `block.defs.some((d) => transitions.has(d) || guards.has(d))`.
- Returns `"always"` if `block.defs.some((d) => /^always[A-Z]/.test(d))`.
- Returns `"step"` if `block.defs.some((d) => /^step[A-Z]/.test(d))`.
- Returns `"sometimes"` if `block.defs.some((d) => /^sometimes[A-Z]/.test(d))`.
- Returns `"leadsTo"` if `block.defs.some((d) => /^leadsTo[A-Z]/.test(d))`.
- Returns `"law"` if `block.defs.some((d) => /^law[A-Z]/.test(d))`.
- Returns `"refines"` if `block.defs.some((d) => /^refines[A-Z]/.test(d))`.
- Returns `"domain"` if `block.story` is "Domain" or `block.defs.includes("initial")` or `/^type\s+/m.test(block.quint)`.
- Returns `"helper"`.

*Source: [graph.ts:798–808](../../../../packages/studio/src/graph.ts#L798-L808)*

### `enrichMeta(file, outline, parsed, edges, transitions, guards, components?, journeys?)`

*Takes `file` (`string`), `outline` (`ReturnType<typeof outlineOf>`), `parsed` (`ParsedSpecData`), `edges` (`GraphEdge[]`), `transitions` (`ParsedDef[]`), `guards` (`Map<string, ParsedDef>`), optional `components` (`ComponentIndex`), and optional `journeys` (`Citation[]`); returns `{ stories: Record<string, StoryMeta>; rules: Record<string, RuleMeta>; specComponents: { id: string; name: string; file: string; }[]; }`.*

- Calls `normSpec(file)` (as `targetFile`).
- Sets `allComponents` to `components?.components ?? []`.
- Sets `specCompsMap` to `new Map<string, { id: string; name: string; file: string }>()`.
- Sets `compsByCitedHeading` to `new Map<string, { id: string; name: string; file: string }[]>()`.
- Sets `sameSpecComps` to `[]`.
- **For each `c` in `allComponents`:**
  - Sets `citedHeadings` to `new Set<string>()`.
  - **For each `cit` in `c.citations ?? []`:**
    - **If** `normSpec(cit.spec)` is `targetFile`:
      - Calls `citedHeadings.add(cit.heading)`.
      - Calls `compsByCitedHeading.get(cit.heading)` (as `list`).
      - If `list` is missing or false, saves `cit.heading` in `compsByCitedHeading`.
      - Appends `{ id: c.id, name: c.name, file: c.source.file }` to `list`.
  - Calls `Boolean(c.model && normSpec(c.model.spec) === targetFile)` (as `modelMatches`).
  - **If** `modelMatches` or `citedHeadings.size` exceeds `0`:
    - Saves `c.id` in `specCompsMap`.
    - Appends `{ id: c.id, name: c.name, file: c.source.file, citedHeading…` to `sameSpecComps`.
- Sets `transSet` to `new Set(transitions.map((t) => t.name))`.
- Sets `guardNameSet` to `new Set([...guards.values()].map((g) => g.name))`.
- Sets `testFilesByHeading` to `new Map<string, Set<string>>()`.
- **For each `c` in `journeys ?? []`:**
  - If `normSpec(c.spec)` is not `targetFile`, skips to the next iteration.
  - Calls `testFilesByHeading.get(c.heading)` (as `set`).
  - If `set` is missing or false, saves `c.heading` in `testFilesByHeading`.
  - Calls `set.add(c.at.replace(/:\d+$/, ""))`.
- Sets `testFilesFor` to `(heading: string) => [...(testFilesByHeading.get(heading) ?? [])]`.
- Sets `firstEdgeByRuleKey` to `new Map<string, GraphEdge>()`.
- Sets `edgesByStory` to `new Map<string, GraphEdge[]>()`.
- **For each `e` in `edges`:**
  - If `e.ruleKey` and `firstEdgeByRuleKey` does not contain `e.ruleKey`, saves `e.ruleKey` in `firstEdgeByRuleKey`.
  - **If** `e.story`:
    - Calls `edgesByStory.get(e.story)` (as `list`).
    - If `list` is missing or false, saves `e.story` in `edgesByStory`.
    - Appends `e` to `list`.
- Sets `headingCounts` to `new Map<string, number>()`.
- **For each `{ heading }` in `parsed.ruleBlocks`:**
  - Saves `heading` in `headingCounts`.
- Sets `blocksByStoryKey` to `new Map<string, ParsedRuleBlock[]>()`.
- Sets `rules` to `{}`.
- **For each `block` in `parsed.ruleBlocks`:**
  - Calls `blocksByStoryKey.get(block.storyKey)` (as `sb`).
  - If `sb` is missing or false, saves `block.storyKey` in `blocksByStoryKey`.
  - Appends `block` to `sb`.
  - Calls `roleOfRule(block, transSet, guardNameSet)` (as `role`).
  - Calls `firstEdgeByRuleKey.get(block.key)` (as `firstEdge`).
  - Sets `defsSet` to `new Set(block.defs)`.
  - Sets `linkedComps` to `[]`.
  - **For each `c` in `sameSpecComps`:**
    - Calls `c.citedHeadings.has(block.heading)` (as `citesRule`).
    - Sets `symbols` to `c.uses.filter((sym) => defsSet.has(sym))` when `c.uses` is non-empty, otherwise `[]`.
    - If `citesRule` or `symbols` is non-empty, appends `{ id: c.id, name: c.name, file: c.file, symbols }` to `linkedComps`.
  - Finds the matching item in `block.quint.split("\n").map((l) => l.trim())` ((l) => l && !l.startsWith("//")) (as `firstLine`).
  - Updates `rules[block.key] = { key: block.key, story: block.story, heading: block.headin…`.
- Sets `stories` to `{}`.
- **For each `story` in `outline.stories`:**
  - Calls `story.title.trim()` (as `title`).
  - Calls `storyKey(title)` (as `sKey`).
  - Sets `storyBlocks` to `blocksByStoryKey.get(sKey) ?? []`.
  - Sets `storyEdges` to `edgesByStory.get(title) ?? []`.
  - Sets `states` to `[...new Set(storyEdges.flatMap((e) => [e.from, e.to]))]`.
  - Sets `transNames` to `[...new Set(storyEdges.map((e) => e.name))]`.
  - Calls `storyBlocks.flatMap((b) => b.defs)` (as `allDefs`).
  - Sets `compMap` to `new Map<string, { id: string; name: string; file: string }>()`.
  - **For each `b` in `storyBlocks`:**
    - **For each `c` in `rules[b.key]?.components ?? []`:**
      - Saves `c.id` in `compMap`.
  - **For each `c` in `compsByCitedHeading.get(title) ?? []`:**
    - Saves `c.id` in `compMap`.
  - Sets `tests` to `[...new Set([...testFilesFor(title), ...storyBlocks.flatMap((b) => rules[b.key]?.te…`.
  - Updates `stories[sKey] = { key: sKey, title, states, transitions: transNames, counts…`.
- Returns `{ stories, rules, specComponents: [...specCompsMap.values()] }`.

*Source: [graph.ts:810–933](../../../../packages/studio/src/graph.ts#L810-L933)*

### `graphOfSpec(file, specDir, text, components?, journeys?)`

Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.

*Takes `file` (`string`), `specDir` (`string`), `text` (`string`), optional `components` (`ComponentIndex`), and optional `journeys` (`Citation[]`); returns `SpecModelGraph`.*

- Calls `safeModuleName(file, specDir)` (as `module`).
- Calls `parseSpecMarkdown(file, text)` (as `{ outline, parsed }`).
- Finds the matching item in `parsed.vals` ((v) => v.name === "initial") (as `initialVal`).
- Sets `initialParsed` to `parseQuintValue(initialVal.body)` when `initialVal`, otherwise `undefined`.
- Sets `initialObj` to `initialParsed && typeof initialParsed === "object" && !Array.isArray(initialParsed)…`.
- Sets `stateType` to `initialVal?.type`.
- **If** `stateType` is missing or false and `initialObj`:
  - Calls `Object.keys(initialObj).sort().join(",")` (as `initKeys`).
  - **For each `[name, fields]` in `parsed.records`:**
    - **If** `fields.map((f) => f.name).sort().join(",") === initKeys`:
      - Updates `stateType = name`.
      - Exits the loop.
- Sets `stateFields` to `(stateType && parsed.records.get(stateType)) || []`.
- Sets `outputTypes` to `new Set<string>()`.
- **If** `stateType`:
  - **For each `[name, fields]` in `parsed.records`:**
    - If `fields.length` is `2` and `fields.some((f) => f.name === "state" && f.type === stateType)` and `fields.some((f) => f.name === "out")`, calls `outputTypes.add(name)`.
- Sets `rulePrefix` to `/^(?:always|sometimes|step|leadsTo|law|refines|can)[A-Z]/`.
- Sets `transitions` to `[]` when `initialVal` is missing or false, otherwise `parsed.defs.filter((d) => { if (rulePrefix.test(d.name) || d.par…`.
- Sets `guards` to `new Map<string, ParsedDef>()`.
- **For each `tr` in `transitions`:**
  - Finds the matching item in `parsed.defs` ((d) => d.name === `can${cap(tr.name)}`) (as `g`).
  - If `g`, saves `tr.name` in `guards`.
- Sets `senderParam` to `transitions.flatMap((t) => t.params.filter((p) => p.name === "by"))[0]`.
- Sets `roles` to `(senderParam && parsed.enums.get(senderParam.type)) ?? []`.
- Sets `roleType` to `senderParam?.type` when `roles` is non-empty, otherwise `undefined`.
- Calls `parsed.defs .filter((d) => /^step[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, head…` (as `stepRules`).
- Calls `chooseProjection(parsed, stateType, stateFields, guards)` (as `proj`).
- Sets `ctx` to `{ parsed, initialObj, transitions, guards, roles }`.
- Sets `nodes` to `[]`.
- Sets `edges` to `[]`.
- Sets `globalInvariants` to `undefined`.
- Sets `goals` to `undefined`.
- Sets `projectionLabel` to `"Library (no state machine)"`.
- Sets `statusField` to `undefined`.
- **If** `proj.kind` is "enum":
  - Updates `statusField = proj.statusField`.
  - Updates `{ nodes, edges, globalInvariants, goals… = buildEnumProjection( ctx, stateType ?? "State", proj.status…`.
- **Otherwise:**
  - **If** `proj.kind` is "projected":
    - Updates `{ nodes, edges, globalInvariants, goals… = buildProjectedProjection( ctx, proj.boolField, proj.listFie…`.
  - **Otherwise:**
    - **If** `proj.kind` is "topology":
      - Sets `hubId` to `stateType ?? "State"`.
      - Updates `projectionLabel = `Action topology: ${hubId}``.
      - Updates `globalInvariants = parsed.defs.filter((d) => /^always[A-Z]/.test(d.name)) .map…`.
      - Updates `goals = collectGoals(parsed.defs)`.
      - Updates `nodes = [{ id: hubId, label: hubId, initial: true, invariants: glob…`.
      - Updates `edges = transitions.map((tr) => makeEdge(tr, guards.get(tr.name), r…`.
    - **Otherwise:**
      - Updates `globalInvariants = parsed.defs.filter((d) => /^always[A-Z]/.test(d.name)) .map…`.
      - Updates `goals = collectGoals(parsed.defs)`.
- Calls `enrichMeta(file, outline, parsed, edges, transitions, guards, components, journeys)` (as `{ stories, rules, specComponents }`).
- Returns `{ file, module, ...(stateType ? { stateType } : {}), stateFields, roles, ...(roleType ? {…`.

*Source: [graph.ts:936–1027](../../../../packages/studio/src/graph.ts#L936-L1027)*

### `safeContainedFile(realRoot, baseDir, candidate)`

*Takes `realRoot` (`string`), `baseDir` (`string`), and `candidate` (`string`); returns `string | undefined`.*

- Returns `undefined` if `!fs.existsSync(baseDir)` or `!fs.existsSync(candidate)`.
- Sets `realBase` to `undefined`.
- Sets `realCandidate` to `undefined`.
- **Tries the following:**
  - Updates `realBase = fs.realpathSync(baseDir)`.
  - Updates `realCandidate = fs.realpathSync(candidate)`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined` if `realBase` is not `realRoot` and `realBase` does not start with ``${realRoot}${path.sep}``.
- Returns `undefined` if `realCandidate` is not `realBase` and `realCandidate` does not start with ``${realBase}${path.sep}``.
- Returns `fs.statSync(realCandidate, { throwIfNoEntry: false })?.isFile() ? realCandidate : undefin…`.

*Source: [graph.ts:1029–1042](../../../../packages/studio/src/graph.ts#L1029-L1042)*

### `locateGenModule(root, moduleName)`

*Takes `root` (`string`) and `moduleName` (`string`); returns `string | undefined`.*

- Returns `undefined` if `!/^[A-Za-z0-9_]+$/.test(moduleName)`.
- Sets `realRoot` to `undefined`.
- Tries to updates `realRoot = fs.realpathSync(root)`; if that fails, returns `undefined`.
- Sets `cacheDir` to `".spec-cache"`.
- Tries to updates `cacheDir = loadConfig(root).cacheDir`; if that fails, handles it with ``.
- Calls `path.join(root, cacheDir, "oracle")` (as `oracleDir`).
- Calls `safeContainedFile(realRoot, oracleDir, path.join(oracleDir, `${moduleName}.ts`))` (as `fromOracle`).
- Returns `fromOracle` if `fromOracle`.
- Calls `path.join(root, "gen")` (as `directDir`).
- Calls `safeContainedFile(realRoot, directDir, path.join(directDir, `${moduleName}.ts`))` (as `direct`).
- Returns `direct` if `direct`.
- Sets `dirs` to `undefined`.
- Tries to updates `dirs = codeDirs(root)`; if that fails, updates `dirs = []`.
- **For each `dir` in `dirs`:**
  - If `dir` is missing or false, skips to the next iteration.
  - Calls `path.join(root, dir, "gen")` (as `ownerGenDir`).
  - Calls `safeContainedFile(realRoot, ownerGenDir, path.join(ownerGenDir, `${moduleName}.ts`))` (as `found`).
  - Returns `found` if `found`.
- Returns `undefined`.

*Source: [graph.ts:1044–1068](../../../../packages/studio/src/graph.ts#L1044-L1068)*

### `failPending(handle, error)`

*Takes `handle` (`SimWorkerHandle`) and `error` (`string`).*

- **For each `finish` in `handle.pending.values()`:**
  - Calls `finish({ available: false, module: "", error })`.

*Source: [graph.ts:1205–1207](../../../../packages/studio/src/graph.ts#L1205-L1207)*

### `computeGenModuleHash(genFile)`

*Takes `genFile` (`string`); returns `{ hash: string; deps: Map<string, string>; }`.*

- Sets `deps` to `new Map<string, string>()`.
- Sets `parts` to `[]`.
- Sets `walk` to `(file: string) => { const abs = path.resolve(file); if (deps.has(abs)) return; cons…`.
- Calls `walk(genFile)`.
- Returns `{ hash: short(parts.join("\0")), deps }`.

*Source: [graph.ts:1209–1225](../../../../packages/studio/src/graph.ts#L1209-L1225)*

### `workerHasStaleDep(handle, deps)`

*Takes `handle` (`SimWorkerHandle`) and `deps` (`ReadonlyMap<string, string>`); returns `boolean`.*

- **For each `[file, fileHash]` in `deps`:**
  - Calls `handle.loadedDeps.get(file)` (as `prev`).
  - Returns `true` if `prev` is present and `prev` is not `fileHash`.
- Returns `false`.

*Source: [graph.ts:1227–1233](../../../../packages/studio/src/graph.ts#L1227-L1233)*

### `resolveActiveNode(graph, state)`

*Takes `graph` (`SpecModelGraph | undefined`) and `state`; returns `string | undefined`.*

- Returns `undefined` if `graph` is missing or false or `state` is missing or false or `state` is not an object or `Array.isArray(state)`.
- Sets `rec` to `state`.
- **If** `graph.projectionKind` is "enum" and `graph.statusField`:
  - Sets `v` to `rec[graph.statusField]`.
  - Returns `typeof v === "string" ? v : undefined`.
- **If** `graph.projectionKind` is "projected":
  - Sets `boolField` to `PRIMARY_BOOL_FIELDS.find((n) => typeof rec[n] === "boolean") ?? graph.stateFields.f…`.
  - Sets `listField` to `PRIMARY_LIST_FIELDS.find((n) => Array.isArray(rec[n])) ?? graph.stateFields.find((f…`.
  - **If** `boolField` and `listField`:
    - Calls `projectedMeta(boolField, listField)` (as `{ meta }`).
    - Calls `Boolean(rec[boolField])` (as `b`).
    - Sets `nonEmpty` to `Array.isArray(rec[listField]) && (rec[listField] as unknown[]).length > 0`.
    - Returns `b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (nonEmpty ? meta.ids.ft : meta.ids.ff)`.
- Returns `graph.nodes[0]?.id` if `graph.projectionKind` is "topology".
- Returns `undefined`.

*Source: [graph.ts:1235–1256](../../../../packages/studio/src/graph.ts#L1235-L1256)*

### `Simulator.close()`

Returns `this.closing ??= Promise.all(Array.from(this.workers, (handle) => { failPending(handle, "…`.

*Source: [graph.ts:1265–1273](../../../../packages/studio/src/graph.ts#L1265-L1273)*

### `Simulator.cachedSpecGraphForModule(root, specDir, moduleName)`

*Takes `root` (`string`), `specDir` (`string`), and `moduleName` (`string`); returns `SpecModelGraph | undefined`.*

- Sets `rel` to ``${specDir}/${moduleName.replaceAll("__", "/")}``.
- **For each `candidate` in `[`${rel}.md`, `${rel}/index.md`]`:**
  - Calls `path.join(root, candidate)` (as `full`).
  - If `!fs.statSync(full, { throwIfNoEntry: false })?.isFile()`, skips to the next iteration.
  - Calls `fs.readFileSync(full, "utf8")` (as `text`).
  - Sets `key` to ``${specDir}\0${full}``.
  - Calls `short(text)` (as `hash`).
  - Calls `this.graphCache.get(key)` (as `hit`).
  - Returns `hit.graph` if `hit` and `hit.hash` is `hash`.
  - Calls `graphOfSpec(candidate, specDir, text)` — Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts. (as `graph`).
  - **If** `this.graphCache.size` is at least `SIM_GRAPH_CACHE_LIMIT`:
    - Sets `oldest` to `this.graphCache.keys().next().value`.
    - If `oldest` is present, removes `oldest` from `this.graphCache`.
  - Saves `key` in `this.graphCache`.
  - Returns `graph`.
- Returns `undefined`.

*Source: [graph.ts:1275–1294](../../../../packages/studio/src/graph.ts#L1275-L1294)*

### `Simulator.getWorker(moduleUrl, deps)`

*Takes `moduleUrl` (`string`) and `deps` (`ReadonlyMap<string, string>`); returns `SimWorkerHandle`.*

- **If** `this.activeWorker`:
  - Calls `workerHasStaleDep(this.activeWorker, deps)` (as `staleDep`).
  - Sets `overLimit` to `!this.activeWorker.loadedUrls.has(moduleUrl) && this.activeWorker.loadedUrls.size >…`.
  - **If** `staleDep` or `overLimit` and `this.activeWorker.pending.size` is `0`:
    - Sets `old` to `this.activeWorker`.
    - Updates `this.activeWorker = undefined`.
    - **If** `old.pending.size` is `0`:
      - Reads `void old.worker.terminate().catch(() => undefined)`.
    - **Otherwise:**
      - Updates `old.retiring = true`.
- Returns `this.activeWorker` if `this.activeWorker`.
- Sets `worker` to `new Worker(SIM_WORKER_CODE, { eval: true })`.
- Calls `worker.unref()`.
- Sets `handle` to `{ worker, loadedUrls: new Set(), loadedDeps: new Map(), pending: new Map(), retirin…`.
- Calls `worker.on("message", (msg: { id: number; result: SimResult }) => { const resolve = hand…`.
- Sets `failAll` to `(reason: string) => { if (this.activeWorker === handle) this.activeWorker = undefin…`.
- Calls `worker.on("error", (err: unknown) => failAll(err instanceof Error ? err.message : Strin…`.
- Calls `worker.on("exit", (code) => { this.workers.delete(handle); if (handle.pending.size > 0)…`.
- Updates `this.activeWorker = handle`.
- Calls `this.workers.add(handle)`.
- Returns `handle`.

*Source: [graph.ts:1296–1337](../../../../packages/studio/src/graph.ts#L1296-L1337)*

### `Simulator.simulate(root, moduleName, body)`

*Takes `root` (`string`), `moduleName` (`string`), and `body` (`{ state?: unknown; event?: unknown; by?: unknown }`); asynchronously returns `Promise<SimResult>`.*

- Returns `{ available: false, module: moduleName, error: "simulation worker closed" }` if `this.closing`.
- Calls `locateGenModule(root, moduleName)` (as `genFile`).
- Returns `{ available: false, module: moduleName }` if `genFile` is missing or false.
- **Tries the following:**
  - Calls `computeGenModuleHash(genFile)` (as `{ hash, deps }`).
  - Sets `url` to ``${pathToFileURL(genFile).href}?h=${hash}``.
  - Calls `this.cachedSpecGraphForModule(root, specDirOf(root), moduleName)` (as `graph`).
  - Sets `uniqueEdges` to `new Map<string, GraphEdge>()`.
  - **For each `edge` in `graph?.edges ?? []`:**
    - If `uniqueEdges` does not contain `edge.name`, saves `edge.name` in `uniqueEdges`.
  - Calls `this.getWorker(url, deps)` (as `handle`).
  - Calls `handle.loadedUrls.add(url)`.
  - **For each `[file, fileHash]` in `deps`:**
    - Saves `file` in `handle.loadedDeps`.
  - Sets `id` to `++this.requestId`.
  - Sets `raw` to `new Promise<SimResult>((resolve) => { let settled = false; const finish = (res: Sim…`.
  - Returns `{ ...raw, module: moduleName }` if `raw.available` is missing or false.
  - Returns `{ ...raw, activeNode: resolveActiveNode(graph, raw.state) }`.
  **If `error (e)` occurs:**
    - Returns `{ available: false, module: moduleName, error: (e as Error).message }`.

*Source: [graph.ts:1339–1397](../../../../packages/studio/src/graph.ts#L1339-L1397)*
