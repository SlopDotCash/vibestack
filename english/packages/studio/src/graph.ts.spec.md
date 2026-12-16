# graph.ts

*Source: [packages/studio/src/graph.ts](../../../../packages/studio/src/graph.ts) · TypeScript · rev `df5f5af48c09`*

## Types & Contracts

- **`RuleRole`** *(type)* — | "domain" | "transition" | "always" | "step" | "sometimes" | "leadsTo" | "law" | "refines" | "helper" · [graph.ts:12–21](../../../../packages/studio/src/graph.ts#L12-L21)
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

*Takes `s: string`; returns `string`.*

Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

*Source: [graph.ts:156](../../../../packages/studio/src/graph.ts#L156)*

### `collapse(s)`

*Takes `s: string`; returns `string`.*

Returns the result of `s.replace(/\s+/g, " ").trim()`.

*Source: [graph.ts:157](../../../../packages/studio/src/graph.ts#L157)*

### `normSpec(s)`

*Takes `s: string`; returns `string`.*

Returns the result of `s.replace(/^\.\//, "")`.

*Source: [graph.ts:158](../../../../packages/studio/src/graph.ts#L158)*

### `specDirOf(root)`

The directory of the spec tree the check reads, from the project root: `spec/`, or the project's `spec.dir`. Each owner's specs are in it (SPEC.md, "One spec tree"). A configuration that cannot be read is the check's to report. @throws {never}

*Takes `root: string`; returns `string`.*

- Tries to returns `loadConfig(root).spec.dir`; if that fails, returns `"spec"`.

*Source: [graph.ts:164–170](../../../../packages/studio/src/graph.ts#L164-L170)*

### `safeModuleName(file, specDir)`

*Takes `file: string`, `specDir: string`; returns `string`.*

- Tries to returns the result of `specName(file, specDir)`; if that fails, returns `path.posix.basename(file, ".md").replace(/[^A-Za-z0-9_]/g, "_") || "spec"`.

*Source: [graph.ts:172–178](../../../../packages/studio/src/graph.ts#L172-L178)*

### `stripComments(text)`

*Takes `text: string`; returns `string`.*

- Computes `out` as `""`.
- Computes `mode` as `""`.
- **For let i = 0; i < text.length; i++:**
  - Computes `ch` as `text[i]`.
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

*Takes `text: string`, `openAt: number`; returns `number`.*

- **For let i = openAt + 1; i < text.length; i++:**
  - Computes `ch` as `text[i]`.
  - **If** `ch` is "\\":
    - Increments `i`.
    - Reads `continue;`.
  - Returns `i` if `ch` is '"'.
- Returns `text.length - 1`.

*Source: [graph.ts:201–208](../../../../packages/studio/src/graph.ts#L201-L208)*

### `scanTopLevel(text, onTop)`

*Takes `text: string`, `onTop: (index: number) => boolean | void`.*

- Computes `depth` as `0`.
- **For let i = 0; i < text.length; i++:**
  - Computes `ch` as `text[i]`.
  - **If** `ch` is '"':
    - Updates `i = skipQuotedString(text, i)`.
    - Reads `continue;`.
  - **If** `ch` is "(" or `ch` is "[" or `ch` is "{":
    - Increments `depth`.
  - **Otherwise:**
    - **If** `ch` is ")" or `ch` is "]" or `ch` is "}":
      - Updates `depth = Math.max(0, depth - 1)`.
    - **Otherwise:**
      - Returns if `depth` is `0` and `onTop(i)` is `true`.

*Source: [graph.ts:210–219](../../../../packages/studio/src/graph.ts#L210-L219)*

### `splitTopLevel(text, sep)`

*Takes `text: string`, `sep: string`; returns `string[]`.*

- Computes `parts` as `[]`.
- Computes `start` as `0`.
- Computes `skipUntil` as `-1`.
- Calls `scanTopLevel(text, (i) => { if (i < skipUntil || !text.startsWith(sep, i)) return; part…`.
- Calls `text.slice(start).trim()` (as `tail`).
- If `tail`, calls `parts.push(tail)`.
- Returns `parts`.

*Source: [graph.ts:221–234](../../../../packages/studio/src/graph.ts#L221-L234)*

### `findMatching(text, openAt, open, close)`

*Takes `text: string`, `openAt: number`, `open: string`, `close: string`; returns `number`.*

- Computes `depth` as `0`.
- **For let i = openAt; i < text.length; i++:**
  - Computes `ch` as `text[i]`.
  - **If** `ch` is '"':
    - Updates `i = skipQuotedString(text, i)`.
    - Reads `continue;`.
  - **If** `ch` is `open`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `ch` is `close`:
      - Decrements `depth`.
      - Returns `i` if `depth` is `0`.
- Returns `-1`.

*Source: [graph.ts:236–248](../../../../packages/studio/src/graph.ts#L236-L248)*

### `parseParams(raw)`

*Takes `raw: string`; returns `{ name: string; type: string; }[]`.*

Returns `[]` if `!raw.trim()`, then returns the result of `splitTopLevel(raw, ",").flatMap((part) => { const at = part.indexOf(":"); if (at < 0) r…`.

*Source: [graph.ts:250–259](../../../../packages/studio/src/graph.ts#L250-L259)*

### `parseRecordFields(body)`

*Takes `body: string`; returns `{ name: string; type: string; }[] | undefined`.*

- Calls `body.trim()` (as `trimmed`).
- Returns `undefined` if `!trimmed.startsWith("{")` or `!trimmed.endsWith("}")`.
- Calls `trimmed.slice(1, -1).trim()` (as `inner`).
- Returns `[]` if `inner` is missing or false.
- Computes `fields` as `[]`.
- **For const part of splitTopLevel(inner, ","):**
  - Calls `part.indexOf(":")` (as `at`).
  - If `at` is below `0`, reads `continue;`.
  - Calls `part.slice(0, at).trim()` (as `name`).
  - Calls `collapse(part.slice(at + 1))` (as `type`).
  - If `name` and `type`, calls `fields.push({ name, type })`.
- Returns `fields`.

*Source: [graph.ts:261–275](../../../../packages/studio/src/graph.ts#L261-L275)*

### `parseEnumVariants(body)`

*Takes `body: string`; returns `string[] | undefined`.*

Calls `splitTopLevel(body, "|")` (as `parts`), returns `undefined` if `parts.length` is below `2`, and returns `parts.every((p) => /^[A-Z][A-Za-z0-9_]*$/.test(p)) ? parts : undefined`.

*Source: [graph.ts:277–281](../../../../packages/studio/src/graph.ts#L277-L281)*

### `parseQuintValue(raw)`

*Takes `raw: string`.*

- Calls `raw.trim()` (as `text`).
- Returns `true` if `text` is "true".
- Returns `false` if `text` is "false".
- If `/^-?\d+$/.test(text)`, returns the result of `Number(text)`.
- If `text.startsWith('"')` and `text.endsWith('"')`, returns the result of `text.slice(1, -1)`.
- Returns `text` if `/^[A-Z][A-Za-z0-9_]*$/.test(text)`.
- **If** `text.startsWith("List(")` and `text.endsWith(")")`:
  - Calls `text.slice(5, -1).trim()` (as `inner`).
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- **If** `text.startsWith("Set(")` and `text.endsWith(")")`:
  - Calls `text.slice(4, -1).trim()` (as `inner`).
  - Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
- **If** `text.startsWith("{")` and `text.endsWith("}")`:
  - Computes `obj` as `{}`.
  - **For const part of splitTopLevel(text.slice(1, -1), ","):**
    - Calls `part.indexOf(":")` (as `at`).
    - If `at` is below `0`, reads `continue;`.
    - Calls `part.slice(0, at).trim()` (as `key`).
    - Calls `part.slice(at + 1).trim()` (as `val`).
    - If `key`, updates `obj[key] = parseQuintValue(val)`.
  - Returns `obj`.
- Returns `text`.

*Source: [graph.ts:283–310](../../../../packages/studio/src/graph.ts#L283-L310)*

### `splitDeclarations(code)`

*Takes `code: string`; returns `string[]`.*

- Calls `stripComments(code)` (as `clean`).
- Calls `clean.split("\n")` (as `lines`).
- Computes `chunks` as `[]`.
- Computes `current` as `[]`.
- Computes `depth` as `0`.
- Computes `baseIndent` as `undefined`.
- Computes `startsDecl` as `/^\s*(?:import\s+|type\s+|const\s+|(?:pure\s+)?(?:def|val)\s+)/`.
- **For const line of lines:**
  - Computes `indent` as `line.length - line.trimStart().length`.
  - **If** `depth` is `0` and `startsDecl.test(line)` and `baseIndent` is missing or `indent` is at most `baseIndent`:
    - If `current.length`, calls `chunks.push(current.join("\n").trim())`.
    - Updates `current = [line]`.
    - Updates `baseIndent = indent`.
  - **Otherwise:**
    - If `current.length` or `line.trim()`, calls `current.push(line)`.
  - **For let i = 0; i < line.length; i++:**
    - Computes `ch` as `line[i]`.
    - **If** `ch` is '"':
      - Updates `i = skipQuotedString(line, i)`.
      - Reads `continue;`.
    - **If** `ch` is "(" or `ch` is "[" or `ch` is "{":
      - Increments `depth`.
    - **Otherwise:**
      - If `ch` is ")" or `ch` is "]" or `ch` is "}", updates `depth = Math.max(0, depth - 1)`.
- If `current.length`, calls `chunks.push(current.join("\n").trim())`.
- Returns the result of `chunks.filter(Boolean)`.

*Source: [graph.ts:312–338](../../../../packages/studio/src/graph.ts#L312-L338)*

### `parseDeclChunk(chunk, block, out)`

*Takes `chunk: string`, `block: ParsedRuleBlock`, `out: ParsedSpecData`.*

- Calls `chunk.match(/^import\s+([A-Za-z_]\w*)/)` (as `imp`).
- **If** `imp`:
  - If `!out.imports.includes(imp[1])`, calls `out.imports.push(imp[1])`.
  - Returns.
- Calls `chunk.match(/^type\s+([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/)` (as `typeMatch`).
- **If** `typeMatch`:
  - Computes `[, name, body]` as `typeMatch`.
  - Calls `block.defs.push(name)`.
  - Calls `out.types.push({ name, body: body.trim(), ruleKey: block.key })`.
  - Calls `parseEnumVariants(body)` (as `variants`).
  - If `variants`, saves `name` in `out.enums`.
  - Calls `parseRecordFields(body)` (as `fields`).
  - If `fields`, saves `name` in `out.records`.
  - Returns.
- Calls `chunk.match(/^const\s+([A-Za-z_]\w*)\s*:/)` (as `constMatch`).
- **If** `constMatch`:
  - Calls `block.defs.push(constMatch[1])`.
  - Returns.
- Calls `chunk.match(/^(?:pure\s+)?val\s+([A-Za-z_]\w*)(?:\s*:\s*([^=]+?))?\s*=\s*([\s\S]+)$/)` (as `valMatch`).
- **If** `valMatch`:
  - Computes `[, name, type, body]` as `valMatch`.
  - Calls `block.defs.push(name)`.
  - Calls `out.vals.push({ name, type: type?.trim(), body: body.trim(), story: block.story, ruleKe…`.
  - If `name.startsWith("fair_")`, saves `name.slice(5)` in `out.fairs`.
  - **If** `name.startsWith("within_")`:
    - Calls `Number(body.trim())` (as `n`).
    - If `n` is a finite number, saves `name.slice(7)` in `out.withins`.
  - Returns.
- Calls `chunk.match(/^(?:pure\s+)?def\s+([A-Za-z_]\w*)\s*\(/)` (as `defHead`).
- Returns if `defHead` is missing or false.
- Calls `chunk.indexOf("(", defHead.index)` (as `openParen`).
- Calls `findMatching(chunk, openParen, "(", ")")` (as `closeParen`).
- Returns if `closeParen` is below `0`.
- Computes `name` as `defHead[1]`.
- Calls `parseParams(chunk.slice(openParen + 1, closeParen))` (as `params`).
- Calls `chunk.slice(closeParen + 1)` (as `rest`).
- Calls `rest.indexOf("=")` (as `eqAt`).
- Returns if `eqAt` is below `0`.
- Calls `rest.slice(0, eqAt).trim()` (as `retRaw`).
- Computes `returnType` as `retRaw.startsWith(":") ? collapse(retRaw.slice(1)) : undefined`.
- Calls `rest.slice(eqAt + 1).trim()` (as `body`).
- Calls `block.defs.push(name)`.
- Calls `out.defs.push({ name, params, returnType, body, story: block.story, ruleKey: block.key,…`.

*Source: [graph.ts:340–389](../../../../packages/studio/src/graph.ts#L340-L389)*

### `parseSpecMarkdown(file, text)`

*Takes `file: string`, `text: string`; returns `{ outline: ReturnType<typeof outlineOf>; parsed: ParsedSpecData; }`.*

- Calls `outlineOf(file, text)` (as `outline`).
- Computes `parsed` as `{ imports: [], types: [], enums: new Map(), records: new Map(), vals: [], defs: [],…`.
- **For const story of outline.stories:**
  - Calls `story.title.trim()` (as `sTitle`).
  - Calls `storyKey(sTitle)` (as `sKey`).
  - **For const rule of story.rules:**
    - Calls `rule.title.trim()` (as `rHeading`).
    - Calls `ruleKey(sTitle, rHeading)` (as `rKey`).
    - Calls `itemsOf(rule.body).filter((i) => i.quint).map((i) => i.text).join("\n\n")` (as `quint`).
    - Computes `block` as `{ story: sTitle, storyKey: sKey, heading: rHeading, key: rKey, quint, defs: [] }`.
    - Calls `parsed.ruleBlocks.push(block)`.
    - If `quint` is missing or false, reads `continue;`.
    - **For const chunk of splitDeclarations(quint):**
      - Calls `parseDeclChunk(chunk, block, parsed)`.
- Returns `{ outline, parsed }`.

*Source: [graph.ts:391–411](../../../../packages/studio/src/graph.ts#L391-L411)*

### `extractSender(guardBody, roles)`

*Takes `guardBody: string | undefined`, `roles: string[]`; returns `string | undefined`.*

Returns `undefined` if `guardBody` is missing or false, calls `guardBody.match(/\bby\s*==\s*([A-Z][A-Za-z0-9_]*)\b/)` (as `eq`), returns `eq[1]` if `eq` and `roles.length` is missing or false or `roles.includes(eq[1])`, and returns `undefined`.

*Source: [graph.ts:413–418](../../../../packages/studio/src/graph.ts#L413-L418)*

### `extractFromStates(guardBody, stateParam, statusField, variants)`

*Takes `guardBody: string | undefined`, `stateParam: string`, `statusField: string`, `variants: string[]`; returns `string[] | undefined`.*

- Returns `undefined` if `guardBody` is missing or false.
- Computes `escaped` as ``${escapeRegex(stateParam)}\\.${escapeRegex(statusField)}``.
- Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*==\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…` (as `eqMatches`).
- Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*!=\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…` (as `neqMatches`).
- **If** `eqMatches.length`:
  - Calls `new RegExp(`not\\s*\\([^)]*\\b${escaped}\\s*==`).test(guardBody)` (as `isNegated`).
  - Returns `[...new Set(eqMatches)]` if `isNegated` is missing or false.
- **If** `neqMatches.length`:
  - Computes `blocked` as `new Set(neqMatches)`.
  - Calls `variants.filter((v) => !blocked.has(v))` (as `allowed`).
  - Returns `allowed` if `allowed.length`.
- Returns `undefined`.

*Source: [graph.ts:420–437](../../../../packages/studio/src/graph.ts#L420-L437)*

### `parseIfExpr(expr)`

*Takes `expr: string`; returns `{ cond: string; thenBranch: string; elseBranch: string; } | undefined`.*

- Calls `expr.trim()` (as `trimmed`).
- Returns `undefined` if `!trimmed.startsWith("if")`.
- Calls `trimmed.indexOf("(")` (as `open`).
- Returns `undefined` if `open` is below `0`.
- Calls `findMatching(trimmed, open, "(", ")")` (as `close`).
- Returns `undefined` if `close` is below `0`.
- Calls `collapse(trimmed.slice(open + 1, close))` (as `cond`).
- Calls `trimmed.slice(close + 1).trim()` (as `rest`).
- Computes `elseAt` as `-1`.
- Calls `scanTopLevel(rest, (i) => { if (rest.startsWith("else", i) && (i === 0 || /\W/.test(res…`.
- Returns `undefined` if `elseAt` is below `0`.
- Returns `{ cond, thenBranch: rest.slice(0, elseAt).trim(), elseBranch: rest.slice(elseAt + 4).trim…`.

*Source: [graph.ts:439–457](../../../../packages/studio/src/graph.ts#L439-L457)*

### `extractFieldExpr(body, field)`

*Takes `body: string`, `field: string`; returns `string | undefined`.*

- **For let i = 0; i < body.length; i++:**
  - If `body[i]` is not "{", reads `continue;`.
  - Calls `findMatching(body, i, "{", "}")` (as `close`).
  - Calls `body.slice(i + 1, close > i ? close : body.length)` (as `inner`).
  - **For const part of splitTopLevel(inner, ","):**
    - Calls `part.indexOf(":")` (as `at`).
    - If `at` is below `0`, reads `continue;`.
    - If `part.slice(0, at).trim()` is `field`, returns the result of `part.slice(at + 1).trim()`.
- Returns `undefined`.

*Source: [graph.ts:459–471](../../../../packages/studio/src/graph.ts#L459-L471)*

### `extractTargetBranches(body, statusField, variants, enumParam?)`

*Takes `body: string`, `statusField: string`, `variants: string[]`, `enumParam: string`; returns `{ to: string; condition?: string; isParam?: boolean; }[]`.*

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
  - Computes `out` as `[]`.
  - Calls `valIf.thenBranch.trim()` (as `t`).
  - Calls `valIf.elseBranch.trim()` (as `e`).
  - If `variants.includes(t)`, calls `out.push({ to: t, condition: valIf.cond })`.
  - If `variants.includes(e)`, calls `out.push({ to: e, condition: `not(${valIf.cond})` })`.
  - Returns `out.length ? out : [{ to: "__SELF__" }]`.
- Calls `value.trim()` (as `clean`).
- Returns `[{ to: clean }]` if `variants.includes(clean)`.
- Returns `[{ to: "__PARAM__", isParam: true }]` if `enumParam` and `clean` is `enumParam`.
- Returns `[{ to: "__SELF__" }]`.

*Source: [graph.ts:473–498](../../../../packages/studio/src/graph.ts#L473-L498)*

### `extractScopedStates(expr, statusField, variants)`

*Takes `expr: string`, `statusField: string`, `variants: string[]`; returns `string[]`.*

- Calls `expr.indexOf("implies")` (as `impliesAt`).
- Returns `[]` if `impliesAt` is below `0`.
- Calls `expr.slice(0, impliesAt)` (as `lhs`).
- Calls `[...lhs.matchAll(new RegExp(`\\.${escapeRegex(statusField)}\\s*==\\s*([A-Z][A-Za-z0-9_]…` (as `found`).
- Returns `[...new Set(found)]`.

*Source: [graph.ts:500–507](../../../../packages/studio/src/graph.ts#L500-L507)*

### `collectGoals(defs, nodeMap?, targetOf?)`

*Takes `defs: ParsedDef[]`, `nodeMap: Map<string, GraphNode>`, `targetOf: (expr: string) => { id: string; exact: boolean …`; returns `{ name: string; heading: string; expr: string; ruleKey: string; }[]`.*

- Computes `goals` as `[]`.
- **For const def of defs:**
  - If `!/^sometimes[A-Z]/.test(def.name)`, reads `continue;`.
  - Calls `collapse(def.body)` (as `expr`).
  - Calls `goals.push({ name: def.name, heading: def.ruleHeading, expr, ruleKey: def.ruleKey })`.
  - Computes `hit` as `nodeMap && targetOf ? targetOf(expr) : undefined`.
  - If `hit` and `nodeMap?.has(hit.id)` and `hit.exact` or `!nodeMap.get(hit.id)!.goal`, updates `nodeMap.get(hit.id)!.goal = def.ruleHeading`.
- Returns `goals`.

*Source: [graph.ts:525–541](../../../../packages/studio/src/graph.ts#L525-L541)*

### `makeEdge(tr, guardDef, roles, from, to, extra?)`

*Takes `tr: ParsedDef`, `guardDef: ParsedDef | undefined`, `roles: string[]`, `from: string`, `to: string`, `extra: { idSuffix?: string; condition?: string; livene…`; returns `GraphEdge`.*

- Computes `guardExpr` as `guardDef ? collapse(guardDef.body) : undefined`.
- Calls `extractSender(guardExpr, roles)` (as `sender`).
- Calls `tr.params.slice(1).filter((p) => p.name !== "by")` (as `params`).
- Computes `quint` as `guardDef ? `${guardDef.quint}\n${tr.quint}` : tr.quint`.
- Returns `{ id: `${tr.name}:${from}->${to}${extra?.idSuffix ?? ""}`, name: tr.name, from, to, ...(g…`.

*Source: [graph.ts:543–571](../../../../packages/studio/src/graph.ts#L543-L571)*

### `buildEnumProjection(ctx, stateType, statusField, statusEnumType, variants)`

*Takes `ctx: ProjectionContext`, `stateType: string`, `statusField: string`, `statusEnumType: string`, `variants: string[]`; returns `ProjectionOutput`.*

- Computes `{ parsed, initialObj, transitions, guar…` as `ctx`.
- Computes `initialStatus` as `typeof initialObj?.[statusField] === "string" && variants.includes(initialObj[statu…`.
- Computes `nodeMap` as `new Map<string, GraphNode>(variants.map((v) => [v, { id: v, label: v, ...(v === ini…`.
- Computes `globalInvariants` as `[]`.
- **For const def of parsed.defs:**
  - If `!/^always[A-Z]/.test(def.name)`, reads `continue;`.
  - Calls `collapse(def.body)` (as `expr`).
  - Calls `extractScopedStates(expr, statusField, variants)` (as `scoped`).
  - **If** `scoped.length`:
    - **For const st of scoped:**
      - Calls `nodeMap.get(st)?.invariants.push(def.ruleHeading)`.
  - **Otherwise:**
    - Calls `globalInvariants.push({ name: def.name, heading: def.ruleHeading, expr, ruleKey: def.ru…`.
- Calls `escapeRegex(statusField)` (as `escapedStatus`).
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const pureMatch = expr.match(new RegExp(…` (as `goals`).
- Computes `livenessByFrom` as `new Map<string, { rule: string; within?: number }>()`.
- **For const def of parsed.defs:**
  - If `!/^leadsTo[A-Z]/.test(def.name)`, reads `continue;`.
  - **For const st of extractScopedStates(collapse(def.body), statusFie…:**
    - Saves `st` in `livenessByFrom`.
- Computes `fromCountByState` as `new Map<string, number>()`.
- **For const u of transitions:**
  - Calls `extractFromStates(guards.get(u.name)?.body, u.params[0]?.name ?? "s", statusField, vari…` (as `uFrom`).
  - If `uFrom` is missing or false, reads `continue;`.
  - **For const st of new Set(uFrom):**
    - Saves `st` in `fromCountByState`.
- Computes `edges` as `[]`.
- **For const tr of transitions:**
  - Calls `guards.get(tr.name)` (as `guardDef`).
  - Computes `guardExpr` as `guardDef ? collapse(guardDef.body) : undefined`.
  - Computes `stateParam` as `tr.params[0]?.name ?? "s"`.
  - Computes `enumParam` as `tr.params.slice(1).find((p) => p.type === statusEnumType && p.name !== "by")?.name`.
  - Calls `extractTargetBranches(tr.body, statusField, variants, enumParam)` (as `branches`).
  - Computes `fromStates` as `extractFromStates(guardExpr, stateParam, statusField, variants) ?? extractFromState…`.
  - **If** `branches.some((b) => b.isParam)` and `enumParam`:
    - Calls `escapeRegex(stateParam)` (as `sp`).
    - Calls `escapeRegex(enumParam)` (as `ep`).
    - Calls `guardExpr?.match(new RegExp(`not\\s*\\(\\s*${sp}\\.${escapedStatus}\\s*==\\s*([A-Z]\\w*…` (as `forbid`).
    - Calls `Boolean(guardExpr && new RegExp(`${sp}\\.${escapedStatus}\\s*!=\\s*${ep}`).test(guardEx…` (as `noSame`).
    - **For const from of fromStates ?? variants:**
      - **For const to of variants:**
        - If `noSame` and `from` is `to`, reads `continue;`.
        - If `forbid` and `forbid[1]` is `from` and `forbid[2]` is `to`, reads `continue;`.
        - Calls `edges.push(makeEdge(tr, guardDef, roles, from, to))`.
    - Reads `continue;`.
  - Computes `sources` as `fromStates ?? [initialStatus]`.
  - **For const from of sources:**
    - **For let bi = 0; bi < branches.length; bi++:**
      - Computes `branch` as `branches[bi]`.
      - Computes `to` as `branch.to === "__SELF__" ? from : branch.to`.
      - Calls `parsed.fairs.get(tr.name)` (as `fair`).
      - Calls `livenessByFrom.get(from)` (as `live`).
      - Computes `liveness` as `live && from !== to && (fair || fromCountByState.get(from) === 1) ? { rule: live.ru…`.
      - Calls `edges.push(makeEdge(tr, guardDef, roles, from, to, { idSuffix: branches.length > 1 ? `#…`.
- Returns `{ nodes: [...nodeMap.values()], edges, globalInvariants, goals, projectionLabel: `State e…`.

*Source: [graph.ts:573–667](../../../../packages/studio/src/graph.ts#L573-L667)*

### `projectedMeta(boolField, listField)`

*Takes `boolField: string`, `listField: string`; returns `{ meta: ProjectedSpec; labels: Record<string, string>; }`.*

- Computes `isOnline` as `boolField === "online"`.
- Calls `["pending", "queue", "queued"].includes(listField)` (as `isQueue`).
- Computes `bTrue` as `isOnline ? "Online" : cap(boolField)`.
- Computes `bFalse` as `isOnline ? "Offline" : `Not ${boolField}``.
- Computes `lEmpty` as `isQueue ? "Synced" : `Empty ${listField}``.
- Computes `lSome` as `isQueue ? "Queued" : `Has ${listField}``.
- Computes `ids` as `isOnline && isQueue ? { tf: "online_synced", tt: "online_queued", ff: "offline_sync…`.
- Returns `{ meta: { boolField, listField, ids }, labels: { [ids.tf]: `${bTrue} · ${lEmpty}`, [ids.t…`.

*Source: [graph.ts:675–694](../../../../packages/studio/src/graph.ts#L675-L694)*

### `buildProjectedProjection(ctx, boolField, listField)`

*Takes `ctx: ProjectionContext`, `boolField: string`, `listField: string`; returns `ProjectionOutput`.*

- Computes `{ parsed, initialObj, transitions, guar…` as `ctx`.
- Calls `projectedMeta(boolField, listField)` (as `{ meta, labels }`).
- Computes `initBool` as `typeof initialObj?.[boolField] === "boolean" ? initialObj[boolField] : true`.
- Computes `initList` as `Array.isArray(initialObj?.[listField]) ? initialObj[listField].length > 0 : false`.
- Computes `initId` as `initBool ? (initList ? meta.ids.tt : meta.ids.tf) : (initList ? meta.ids.ft : meta.…`.
- Computes `predicates` as `{ [meta.ids.tf]: `${boolField} && ${listField}.length == 0`, [meta.ids.tt]: `${bool…`.
- Calls `[meta.ids.tf, meta.ids.tt, meta.ids.ff, meta.ids.ft].map((id) => ({ id, label: labels[i…` (as `nodes`).
- Computes `nodeMap` as `new Map(nodes.map((n) => [n.id, n]))`.
- Calls `parsed.defs .filter((d) => /^always[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, he…` (as `globalInvariants`).
- Calls `escapeRegex(boolField)` (as `escBool`).
- Calls `escapeRegex(listField)` (as `escList`).
- Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const negBool = new RegExp(`not\\s*\\(\\…` (as `goals`).
- Computes `edges` as `[]`.
- Computes `idFor` as `(b: boolean, nonEmpty: boolean) => (b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (n…`.
- **For const tr of transitions:**
  - Calls `guards.get(tr.name)` (as `guardDef`).
  - Computes `guardExpr` as `guardDef ? collapse(guardDef.body) : undefined`.
  - Computes `stateParam` as `tr.params[0]?.name ?? "c"`.
  - Calls `escapeRegex(stateParam)` (as `sp`).
  - Calls `Boolean(guardExpr && new RegExp(`(?:not\\s*\\(\\s*${sp}\\.${escBool}\\s*\\)|${sp}\\.${e…` (as `reqFalse`).
  - Computes `reqTrue` as `!reqFalse && Boolean(guardExpr && new RegExp(`\\b${sp}\\.${escBool}\\b`).test(guard…`.
  - Computes `boolInputs` as `reqTrue ? [true] : reqFalse ? [false] : [true, false]`.
  - Calls `extractFieldExpr(tr.body, boolField)` (as `boolAssign`).
  - Computes `nextBool` as `(b: boolean) => (boolAssign === "true" ? true : boolAssign === "false" ? false : b)`.
  - Computes `listAssign` as `extractFieldExpr(tr.body, listField) ?? ""`.
  - Calls `/\.(?:append|concat)\s*\(/.test(listAssign)` (as `addsList`).
  - Calls `/\b(?:without|drop|tail|take)\s*\(|\.select\s*\(|^List\(\s*\)$/.test(listAssign)` (as `removesList`).
  - Computes `pairs` as `[]`.
  - **For const b of boolInputs:**
    - Calls `nextBool(b)` (as `nb`).
    - **If** `addsList`:
      - Calls `pairs.push([idFor(b, false), idFor(nb, true)])`.
      - If `b` is missing or false, calls `pairs.push([idFor(b, true), idFor(nb, true)])`.
    - **Otherwise:**
      - **If** `removesList`:
        - Calls `pairs.push([idFor(b, true), idFor(nb, false)])`.
      - **Otherwise:**
        - **If** `nb` is not `b`:
          - Calls `pairs.push([idFor(b, false), idFor(nb, false)], [idFor(b, true), idFor(nb, true)])`.
        - **Otherwise:**
          - Calls `pairs.push([idFor(b, false), idFor(nb, false)])`.
  - **For const [from, to] of pairs:**
    - Calls `edges.push(makeEdge(tr, guardDef, roles, from, to))`.
- Returns `{ nodes, edges, globalInvariants, goals, projectionLabel: `Projected: ${boolField} × ${li…`.

*Source: [graph.ts:696–768](../../../../packages/studio/src/graph.ts#L696-L768)*

### `chooseProjection(parsed, stateType, stateFields, guards)`

*Takes `parsed: ParsedSpecData`, `stateType: string | undefined`, `stateFields: { name: string; type: string }[]`, `guards: Map<string, ParsedDef>`; returns `{ kind: "enum"; statusField: string; enumType: string; variants: string[]; } | { kind: "projected"; boolField: string; listField: string; } | { kind: "topology"; } | { kind: "libr…`.*

- Calls `parsed.vals.some((v) => v.name === "initial")` (as `hasInitial`).
- Returns `{ kind: "library" }` if `hasInitial` is missing or false.
- Calls `stateFields.filter((f) => parsed.enums.has(f.type))` (as `enumFields`).
- Calls `[...guards.values()].map((g) => g.body)` (as `guardBodies`).
- Computes `pickedEnum` as `enumFields.find((f) => LIFECYCLE_FIELDS.has(f.name)) ?? enumFields.find((f) => guar…`.
- Returns `{ kind: "enum", statusField: pickedEnum.name, enumType: pickedEnum.type, variants: parsed…` if `pickedEnum`.
- Calls `stateFields.filter((f) => f.type === "bool")` (as `boolFields`).
- Calls `stateFields.filter((f) => /^(?:List|Set)\[/.test(f.type))` (as `listFields`).
- **If** `boolFields.length` and `listFields.length`:
  - Computes `boolField` as `PRIMARY_BOOL_FIELDS.find((n) => boolFields.some((f) => f.name === n)) ?? boolFields…`.
  - Computes `listField` as `PRIMARY_LIST_FIELDS.find((n) => listFields.some((f) => f.name === n)) ?? listFields…`.
  - Returns `{ kind: "projected", boolField, listField }`.
- Returns `stateType || hasInitial ? { kind: "topology" } : { kind: "library" }`.

*Source: [graph.ts:770–796](../../../../packages/studio/src/graph.ts#L770-L796)*

### `roleOfRule(block, transitions, guards)`

*Takes `block: ParsedRuleBlock`, `transitions: Set<string>`, `guards: Set<string>`; returns `RuleRole`.*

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

*Takes `file: string`, `outline: ReturnType<typeof outlineOf>`, `parsed: ParsedSpecData`, `edges: GraphEdge[]`, `transitions: ParsedDef[]`, `guards: Map<string, ParsedDef>`, `components: ComponentIndex`, `journeys: Citation[]`; returns `{ stories: Record<string, StoryMeta>; rules: Record<string, RuleMeta>; specComponents: { id: string; name: string; file: string; }[]; }`.*

- Calls `normSpec(file)` (as `targetFile`).
- Computes `allComponents` as `components?.components ?? []`.
- Computes `specCompsMap` as `new Map<string, { id: string; name: string; file: string }>()`.
- Computes `compsByCitedHeading` as `new Map<string, { id: string; name: string; file: string }[]>()`.
- Computes `sameSpecComps` as `[]`.
- **For const c of allComponents:**
  - Computes `citedHeadings` as `new Set<string>()`.
  - **For const cit of c.citations ?? []:**
    - **If** `normSpec(cit.spec)` is `targetFile`:
      - Calls `citedHeadings.add(cit.heading)`.
      - Calls `compsByCitedHeading.get(cit.heading)` (as `list`).
      - If `list` is missing or false, saves `cit.heading` in `compsByCitedHeading`.
      - Calls `list.push({ id: c.id, name: c.name, file: c.source.file })`.
  - Calls `Boolean(c.model && normSpec(c.model.spec) === targetFile)` (as `modelMatches`).
  - **If** `modelMatches` or `citedHeadings.size` exceeds `0`:
    - Saves `c.id` in `specCompsMap`.
    - Calls `sameSpecComps.push({ id: c.id, name: c.name, file: c.source.file, citedHeadings, uses: …`.
- Computes `transSet` as `new Set(transitions.map((t) => t.name))`.
- Computes `guardNameSet` as `new Set([...guards.values()].map((g) => g.name))`.
- Computes `testFilesByHeading` as `new Map<string, Set<string>>()`.
- **For const c of journeys ?? []:**
  - If `normSpec(c.spec)` is not `targetFile`, reads `continue;`.
  - Calls `testFilesByHeading.get(c.heading)` (as `set`).
  - If `set` is missing or false, saves `c.heading` in `testFilesByHeading`.
  - Calls `set.add(c.at.replace(/:\d+$/, ""))`.
- Computes `testFilesFor` as `(heading: string) => [...(testFilesByHeading.get(heading) ?? [])]`.
- Computes `firstEdgeByRuleKey` as `new Map<string, GraphEdge>()`.
- Computes `edgesByStory` as `new Map<string, GraphEdge[]>()`.
- **For const e of edges:**
  - If `e.ruleKey` and `firstEdgeByRuleKey` does not contain `e.ruleKey`, saves `e.ruleKey` in `firstEdgeByRuleKey`.
  - **If** `e.story`:
    - Calls `edgesByStory.get(e.story)` (as `list`).
    - If `list` is missing or false, saves `e.story` in `edgesByStory`.
    - Calls `list.push(e)`.
- Computes `headingCounts` as `new Map<string, number>()`.
- **For const { heading } of parsed.ruleBlocks:**
  - Saves `heading` in `headingCounts`.
- Computes `blocksByStoryKey` as `new Map<string, ParsedRuleBlock[]>()`.
- Computes `rules` as `{}`.
- **For const block of parsed.ruleBlocks:**
  - Calls `blocksByStoryKey.get(block.storyKey)` (as `sb`).
  - If `sb` is missing or false, saves `block.storyKey` in `blocksByStoryKey`.
  - Calls `sb.push(block)`.
  - Calls `roleOfRule(block, transSet, guardNameSet)` (as `role`).
  - Calls `firstEdgeByRuleKey.get(block.key)` (as `firstEdge`).
  - Computes `defsSet` as `new Set(block.defs)`.
  - Computes `linkedComps` as `[]`.
  - **For const c of sameSpecComps:**
    - Calls `c.citedHeadings.has(block.heading)` (as `citesRule`).
    - Computes `symbols` as `c.uses.length > 0 ? c.uses.filter((sym) => defsSet.has(sym)) : []`.
    - If `citesRule` or `symbols` is non-empty, calls `linkedComps.push({ id: c.id, name: c.name, file: c.file, symbols })`.
  - Calls `block.quint.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("//"))` (as `firstLine`).
  - Updates `rules[block.key] = { key: block.key, story: block.story, heading: block.headin…`.
- Computes `stories` as `{}`.
- **For const story of outline.stories:**
  - Calls `story.title.trim()` (as `title`).
  - Calls `storyKey(title)` (as `sKey`).
  - Computes `storyBlocks` as `blocksByStoryKey.get(sKey) ?? []`.
  - Computes `storyEdges` as `edgesByStory.get(title) ?? []`.
  - Computes `states` as `[...new Set(storyEdges.flatMap((e) => [e.from, e.to]))]`.
  - Computes `transNames` as `[...new Set(storyEdges.map((e) => e.name))]`.
  - Calls `storyBlocks.flatMap((b) => b.defs)` (as `allDefs`).
  - Computes `compMap` as `new Map<string, { id: string; name: string; file: string }>()`.
  - **For const b of storyBlocks:**
    - **For const c of rules[b.key]?.components ?? []:**
      - Saves `c.id` in `compMap`.
  - **For const c of compsByCitedHeading.get(title) ?? []:**
    - Saves `c.id` in `compMap`.
  - Computes `tests` as `[...new Set([...testFilesFor(title), ...storyBlocks.flatMap((b) => rules[b.key]?.te…`.
  - Updates `stories[sKey] = { key: sKey, title, states, transitions: transNames, counts…`.
- Returns `{ stories, rules, specComponents: [...specCompsMap.values()] }`.

*Source: [graph.ts:810–933](../../../../packages/studio/src/graph.ts#L810-L933)*

### `graphOfSpec(file, specDir, text, components?, journeys?)`

Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.

*Takes `file: string`, `specDir: string`, `text: string`, `components: ComponentIndex`, `journeys: Citation[]`; returns `SpecModelGraph`.*

- Calls `safeModuleName(file, specDir)` (as `module`).
- Calls `parseSpecMarkdown(file, text)` (as `{ outline, parsed }`).
- Calls `parsed.vals.find((v) => v.name === "initial")` (as `initialVal`).
- Computes `initialParsed` as `initialVal ? parseQuintValue(initialVal.body) : undefined`.
- Computes `initialObj` as `initialParsed && typeof initialParsed === "object" && !Array.isArray(initialParsed)…`.
- Computes `stateType` as `initialVal?.type`.
- **If** `stateType` is missing or false and `initialObj`:
  - Calls `Object.keys(initialObj).sort().join(",")` (as `initKeys`).
  - **For const [name, fields] of parsed.records:**
    - **If** `fields.map((f) => f.name).sort().join(",") === initKeys`:
      - Updates `stateType = name`.
      - Reads `break;`.
- Computes `stateFields` as `(stateType && parsed.records.get(stateType)) || []`.
- Computes `outputTypes` as `new Set<string>()`.
- **If** `stateType`:
  - **For const [name, fields] of parsed.records:**
    - If `fields.length` is `2` and `fields.some((f) => f.name === "state" && f.type === stateType)` and `fields.some((f) => f.name === "out")`, calls `outputTypes.add(name)`.
- Computes `rulePrefix` as `/^(?:always|sometimes|step|leadsTo|law|refines|can)[A-Z]/`.
- Computes `transitions` as `!initialVal ? [] : parsed.defs.filter((d) => { if (rulePrefix.test(d.name) || d.par…`.
- Computes `guards` as `new Map<string, ParsedDef>()`.
- **For const tr of transitions:**
  - Calls `parsed.defs.find((d) => d.name === `can${cap(tr.name)}`)` (as `g`).
  - If `g`, saves `tr.name` in `guards`.
- Computes `senderParam` as `transitions.flatMap((t) => t.params.filter((p) => p.name === "by"))[0]`.
- Computes `roles` as `(senderParam && parsed.enums.get(senderParam.type)) ?? []`.
- Computes `roleType` as `roles.length > 0 ? senderParam?.type : undefined`.
- Calls `parsed.defs .filter((d) => /^step[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, head…` (as `stepRules`).
- Calls `chooseProjection(parsed, stateType, stateFields, guards)` (as `proj`).
- Computes `ctx` as `{ parsed, initialObj, transitions, guards, roles }`.
- Computes `nodes` as `[]`.
- Computes `edges` as `[]`.
- Computes `globalInvariants` as `undefined`.
- Computes `goals` as `undefined`.
- Computes `projectionLabel` as `"Library (no state machine)"`.
- Computes `statusField` as `undefined`.
- **If** `proj.kind` is "enum":
  - Updates `statusField = proj.statusField`.
  - Updates `{ nodes, edges, globalInvariants, goals… = buildEnumProjection( ctx, stateType ?? "State", proj.status…`.
- **Otherwise:**
  - **If** `proj.kind` is "projected":
    - Updates `{ nodes, edges, globalInvariants, goals… = buildProjectedProjection( ctx, proj.boolField, proj.listFie…`.
  - **Otherwise:**
    - **If** `proj.kind` is "topology":
      - Computes `hubId` as `stateType ?? "State"`.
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

*Takes `realRoot: string`, `baseDir: string`, `candidate: string`; returns `string | undefined`.*

- Returns `undefined` if `!fs.existsSync(baseDir)` or `!fs.existsSync(candidate)`.
- Computes `realBase` as `undefined`.
- Computes `realCandidate` as `undefined`.
- **Tries the following:**
  - Updates `realBase = fs.realpathSync(baseDir)`.
  - Updates `realCandidate = fs.realpathSync(candidate)`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined` if `realBase` is not `realRoot` and `!realBase.startsWith(`${realRoot}${path.sep}`)`.
- Returns `undefined` if `realCandidate` is not `realBase` and `!realCandidate.startsWith(`${realBase}${path.sep}`)`.
- Returns `fs.statSync(realCandidate, { throwIfNoEntry: false })?.isFile() ? realCandidate : undefin…`.

*Source: [graph.ts:1029–1042](../../../../packages/studio/src/graph.ts#L1029-L1042)*

### `locateGenModule(root, moduleName)`

*Takes `root: string`, `moduleName: string`; returns `string | undefined`.*

- Returns `undefined` if `!/^[A-Za-z0-9_]+$/.test(moduleName)`.
- Computes `realRoot` as `undefined`.
- Tries to updates `realRoot = fs.realpathSync(root)`; if that fails, returns `undefined`.
- Computes `cacheDir` as `".spec-cache"`.
- Tries to updates `cacheDir = loadConfig(root).cacheDir`; if that fails, handles it with ``.
- Calls `path.join(root, cacheDir, "oracle")` (as `oracleDir`).
- Calls `safeContainedFile(realRoot, oracleDir, path.join(oracleDir, `${moduleName}.ts`))` (as `fromOracle`).
- Returns `fromOracle` if `fromOracle`.
- Calls `path.join(root, "gen")` (as `directDir`).
- Calls `safeContainedFile(realRoot, directDir, path.join(directDir, `${moduleName}.ts`))` (as `direct`).
- Returns `direct` if `direct`.
- Computes `dirs` as `undefined`.
- Tries to updates `dirs = codeDirs(root)`; if that fails, updates `dirs = []`.
- **For const dir of dirs:**
  - If `dir` is missing or false, reads `continue;`.
  - Calls `path.join(root, dir, "gen")` (as `ownerGenDir`).
  - Calls `safeContainedFile(realRoot, ownerGenDir, path.join(ownerGenDir, `${moduleName}.ts`))` (as `found`).
  - Returns `found` if `found`.
- Returns `undefined`.

*Source: [graph.ts:1044–1068](../../../../packages/studio/src/graph.ts#L1044-L1068)*

### `failPending(handle, error)`

*Takes `handle: SimWorkerHandle`, `error: string`.*

- **For const finish of handle.pending.values():**
  - Calls `finish({ available: false, module: "", error })`.

*Source: [graph.ts:1205–1207](../../../../packages/studio/src/graph.ts#L1205-L1207)*

### `computeGenModuleHash(genFile)`

*Takes `genFile: string`; returns `{ hash: string; deps: Map<string, string>; }`.*

- Computes `deps` as `new Map<string, string>()`.
- Computes `parts` as `[]`.
- Computes `walk` as `(file: string) => { const abs = path.resolve(file); if (deps.has(abs)) return; cons…`.
- Calls `walk(genFile)`.
- Returns `{ hash: short(parts.join("\0")), deps }`.

*Source: [graph.ts:1209–1225](../../../../packages/studio/src/graph.ts#L1209-L1225)*

### `workerHasStaleDep(handle, deps)`

*Takes `handle: SimWorkerHandle`, `deps: ReadonlyMap<string, string>`; returns `boolean`.*

- **For const [file, fileHash] of deps:**
  - Calls `handle.loadedDeps.get(file)` (as `prev`).
  - Returns `true` if `prev` is present and `prev` is not `fileHash`.
- Returns `false`.

*Source: [graph.ts:1227–1233](../../../../packages/studio/src/graph.ts#L1227-L1233)*

### `resolveActiveNode(graph, state)`

*Takes `graph: SpecModelGraph | undefined`; returns `string | undefined`.*

- Returns `undefined` if `graph` is missing or false or `state` is missing or false or `state` is not an object or `Array.isArray(state)`.
- Computes `rec` as `state`.
- **If** `graph.projectionKind` is "enum" and `graph.statusField`:
  - Computes `v` as `rec[graph.statusField]`.
  - Returns `typeof v === "string" ? v : undefined`.
- **If** `graph.projectionKind` is "projected":
  - Computes `boolField` as `PRIMARY_BOOL_FIELDS.find((n) => typeof rec[n] === "boolean") ?? graph.stateFields.f…`.
  - Computes `listField` as `PRIMARY_LIST_FIELDS.find((n) => Array.isArray(rec[n])) ?? graph.stateFields.find((f…`.
  - **If** `boolField` and `listField`:
    - Calls `projectedMeta(boolField, listField)` (as `{ meta }`).
    - Calls `Boolean(rec[boolField])` (as `b`).
    - Computes `nonEmpty` as `Array.isArray(rec[listField]) && (rec[listField] as unknown[]).length > 0`.
    - Returns `b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (nonEmpty ? meta.ids.ft : meta.ids.ff)`.
- Returns `graph.nodes[0]?.id` if `graph.projectionKind` is "topology".
- Returns `undefined`.

*Source: [graph.ts:1235–1256](../../../../packages/studio/src/graph.ts#L1235-L1256)*

### `Simulator.close()`

Returns `this.closing ??= Promise.all(Array.from(this.workers, (handle) => { failPending(handle, "…`.

*Source: [graph.ts:1265–1273](../../../../packages/studio/src/graph.ts#L1265-L1273)*

### `Simulator.cachedSpecGraphForModule(root, specDir, moduleName)`

*Takes `root: string`, `specDir: string`, `moduleName: string`; returns `SpecModelGraph | undefined`.*

- Computes `rel` as ``${specDir}/${moduleName.replaceAll("__", "/")}``.
- **For const candidate of [`${rel}.md`, `${rel}/index.md`]:**
  - Calls `path.join(root, candidate)` (as `full`).
  - If `!fs.statSync(full, { throwIfNoEntry: false })?.isFile()`, reads `continue;`.
  - Calls `fs.readFileSync(full, "utf8")` (as `text`).
  - Computes `key` as ``${specDir}\0${full}``.
  - Calls `short(text)` (as `hash`).
  - Calls `this.graphCache.get(key)` (as `hit`).
  - Returns `hit.graph` if `hit` and `hit.hash` is `hash`.
  - Calls `graphOfSpec(candidate, specDir, text)` — Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts. (as `graph`).
  - **If** `this.graphCache.size` is at least `SIM_GRAPH_CACHE_LIMIT`:
    - Computes `oldest` as `this.graphCache.keys().next().value`.
    - If `oldest` is present, removes `oldest` from `this.graphCache`.
  - Saves `key` in `this.graphCache`.
  - Returns `graph`.
- Returns `undefined`.

*Source: [graph.ts:1275–1294](../../../../packages/studio/src/graph.ts#L1275-L1294)*

### `Simulator.getWorker(moduleUrl, deps)`

*Takes `moduleUrl: string`, `deps: ReadonlyMap<string, string>`; returns `SimWorkerHandle`.*

- **If** `this.activeWorker`:
  - Calls `workerHasStaleDep(this.activeWorker, deps)` (as `staleDep`).
  - Computes `overLimit` as `!this.activeWorker.loadedUrls.has(moduleUrl) && this.activeWorker.loadedUrls.size >…`.
  - **If** `staleDep` or `overLimit` and `this.activeWorker.pending.size` is `0`:
    - Computes `old` as `this.activeWorker`.
    - Updates `this.activeWorker = undefined`.
    - **If** `old.pending.size` is `0`:
      - Reads `void old.worker.terminate().catch(() => undefined)`.
    - **Otherwise:**
      - Updates `old.retiring = true`.
- Returns `this.activeWorker` if `this.activeWorker`.
- Computes `worker` as `new Worker(SIM_WORKER_CODE, { eval: true })`.
- Calls `worker.unref()`.
- Computes `handle` as `{ worker, loadedUrls: new Set(), loadedDeps: new Map(), pending: new Map(), retirin…`.
- Calls `worker.on("message", (msg: { id: number; result: SimResult }) => { const resolve = hand…`.
- Computes `failAll` as `(reason: string) => { if (this.activeWorker === handle) this.activeWorker = undefin…`.
- Calls `worker.on("error", (err: unknown) => failAll(err instanceof Error ? err.message : Strin…`.
- Calls `worker.on("exit", (code) => { this.workers.delete(handle); if (handle.pending.size > 0)…`.
- Updates `this.activeWorker = handle`.
- Calls `this.workers.add(handle)`.
- Returns `handle`.

*Source: [graph.ts:1296–1337](../../../../packages/studio/src/graph.ts#L1296-L1337)*

### `Simulator.simulate(root, moduleName, body)`

*Takes `root: string`, `moduleName: string`, `body: { state?: unknown; event?: unknown; by?: unknow…`; asynchronously returns `Promise<SimResult>`.*

- Returns `{ available: false, module: moduleName, error: "simulation worker closed" }` if `this.closing`.
- Calls `locateGenModule(root, moduleName)` (as `genFile`).
- Returns `{ available: false, module: moduleName }` if `genFile` is missing or false.
- **Tries the following:**
  - Calls `computeGenModuleHash(genFile)` (as `{ hash, deps }`).
  - Computes `url` as ``${pathToFileURL(genFile).href}?h=${hash}``.
  - Calls `this.cachedSpecGraphForModule(root, specDirOf(root), moduleName)` (as `graph`).
  - Computes `uniqueEdges` as `new Map<string, GraphEdge>()`.
  - **For const edge of graph?.edges ?? []:**
    - If `uniqueEdges` does not contain `edge.name`, saves `edge.name` in `uniqueEdges`.
  - Calls `this.getWorker(url, deps)` (as `handle`).
  - Calls `handle.loadedUrls.add(url)`.
  - **For const [file, fileHash] of deps:**
    - Saves `file` in `handle.loadedDeps`.
  - Computes `id` as `++this.requestId`.
  - Computes `raw` as `new Promise<SimResult>((resolve) => { let settled = false; const finish = (res: Sim…`.
  - Returns `{ ...raw, module: moduleName }` if `raw.available` is missing or false.
  - Returns `{ ...raw, activeNode: resolveActiveNode(graph, raw.state) }`.
  **If `error (e)` occurs:**
    - Returns `{ available: false, module: moduleName, error: (e as Error).message }`.

*Source: [graph.ts:1339–1397](../../../../packages/studio/src/graph.ts#L1339-L1397)*
