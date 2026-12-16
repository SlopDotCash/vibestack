# Module Specification: `graph.ts`

- **Source:** `packages/studio/src/graph.ts` (TypeScript, rev `df5f5af48c09`)
- **Coverage:** 62 explained · 0 partial · 0 opaque (62 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `RuleRole` | \| "domain" \| "transition" \| "always" \| "step" \| "sometimes" \| "leadsTo" \| "law" \| "refines" \| "helper" | `graph.ts:L12-L21` |
| export interface | `GraphNode` | `id: string`, `label: string`, `initial?: boolean`, `goal?: string`, `invariants: string[]`, `predicate?: string` | `graph.ts:L23-L30` |
| export interface | `GraphEdge` | `id: string`, `name: string`, `from: string`, `to: string`, `guard?: string`, `guardExpr?: string`, `condition?: string`, `sender?: string`, `params: { name: string; type: string }[]`, `story: string`, `ruleKey: string`, `ruleHeading: string`, `quint: string`, `liveness?: { rule: string; within?: number; fair?: string }`, `selfLoop?: boolean` | `graph.ts:L32-L48` |
| export interface | `RuleMeta` | `key: string`, `story: string`, `heading: string`, `role: RuleRole`, `defs: string[]`, `transition?: { name: string; from?: string; to?: string; sender?: string; guard?: st…`, `exprPreview?: string`, `components: { id: string; name: string; file: string; symbols: string[] }[]`, `tests: string[]` | `graph.ts:L50-L60` |
| export interface | `StoryMeta` | `key: string`, `title: string`, `states: string[]`, `transitions: string[]`, `counts: { transitions: number; invariants: number; goals: number; steps: number…`, `components: { id: string; name: string; file: string }[]`, `tests: string[]` | `graph.ts:L62-L70` |
| export interface | `SpecModelGraph` | `file: string`, `module: string`, `stateType?: string`, `stateFields: { name: string; type: string }[]`, `roles: string[]`, `roleType?: string`, `projectionKind: "enum" \| "projected" \| "topology" \| "library"`, `projectionLabel: string`, `statusField?: string`, `initial?: Record<string, unknown>`, `nodes: GraphNode[]`, `edges: GraphEdge[]`, `globalInvariants: { name: string; heading: string; expr: string; ruleKey: string }[]`, `stepRules: { name: string; heading: string; ruleKey: string }[]`, `goals: { name: string; heading: string; expr: string; ruleKey: string }[]`, `stories: Record<string, StoryMeta>`, `rules: Record<string, RuleMeta>`, `components: { id: string; name: string; file: string }[]`, `imports: string[]` | `graph.ts:L72-L92` |
| export interface | `SimResult` | `available: boolean`, `module: string`, `state?: unknown`, `initial?: unknown`, `inv?: boolean`, `activeNode?: string`, `enabledEvents?: { name: string; allowed: boolean; sender?: string; sampleEvent?: Record…`, `error?: string` | `graph.ts:L94-L103` |
| interface | `ParsedDef` | `name: string`, `params: { name: string; type: string }[]`, `returnType?: string`, `body: string`, `story: string`, `ruleKey: string`, `ruleHeading: string`, `quint: string` | `graph.ts:L105-L114` |
| interface | `ParsedVal` | `name: string`, `type?: string`, `body: string`, `story: string`, `ruleKey: string`, `ruleHeading: string` | `graph.ts:L116-L123` |
| interface | `ParsedType` | `name: string`, `body: string`, `ruleKey: string` | `graph.ts:L125-L129` |
| interface | `ParsedRuleBlock` | `story: string`, `storyKey: string`, `heading: string`, `key: string`, `quint: string`, `defs: string[]` | `graph.ts:L131-L138` |
| interface | `ParsedSpecData` | `imports: string[]`, `types: ParsedType[]`, `enums: Map<string, string[]>`, `records: Map<string, { name: string; type: string }[]>`, `vals: ParsedVal[]`, `defs: ParsedDef[]`, `fairs: Map<string, string>`, `withins: Map<string, number>`, `ruleBlocks: ParsedRuleBlock[]` | `graph.ts:L140-L150` |
| interface | `ProjectionContext` | `parsed: ParsedSpecData`, `initialObj: Record<string, unknown> \| undefined`, `transitions: ParsedDef[]`, `guards: Map<string, ParsedDef>`, `roles: string[]` | `graph.ts:L509-L515` |
| interface | `ProjectionOutput` | `nodes: GraphNode[]`, `edges: GraphEdge[]`, `globalInvariants: SpecModelGraph["globalInvariants"]`, `goals: SpecModelGraph["goals"]`, `projectionLabel: string` | `graph.ts:L517-L523` |
| interface | `ProjectedSpec` | `boolField: string`, `listField: string`, `ids: { tt: string; tf: string; ft: string; ff: string }` | `graph.ts:L669-L673` |
| interface | `SimWorkerHandle` | `worker: Worker`, `loadedUrls: Set<string>`, `loadedDeps: Map<string, string>`, `pending: Map<number, (result: SimResult) => void>`, `retiring: boolean` | `graph.ts:L1195-L1201` |
| export class | `Simulator` | readonly `workers: Set<SimWorkerHandle>`, readonly `graphCache: Map<string, { hash: string; graph: SpecModelGraph; }>`, `activeWorker: SimWorkerHandle \| undefined`, `requestId: number`, `closing: Promise<void> \| undefined` | `graph.ts:L1258-L1398` |

## Behaviors

### `cap` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `s ? s[0].toUpperCase() + s.slice(1) : s`.

<details>
<summary>Details & Provenance (`graph.ts:L156`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/graph.ts:156-156` (offsets `4035..4104`, hash `11e41ba904fc`)

</details>

### `collapse` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `s.replace(/\s+/g, " ").trim()`.

<details>
<summary>Details & Provenance (`graph.ts:L157`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/graph.ts:157-157` (offsets `4105..4167`, hash `a9737b797eb5`)

</details>

### `normSpec` (function)

- **Inputs:** `s: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `s.replace(/^\.\//, "")`.

<details>
<summary>Details & Provenance (`graph.ts:L158`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/graph.ts:158-158` (offsets `4168..4223`, hash `954554dbbc87`)

</details>

### `specDirOf` (exported function)

- **Author intent (jsdoc):** The directory of the spec tree the check reads, from the project root: `spec/`, or the project's `spec.dir`. Each owner's specs are in it (SPEC.md, "One spec tree"). A configuration that cannot be read is the check's to report. @throws {never}
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `loadConfig(root).spec.dir`.
   **On failure** (`any exception`):
      1. Returns `"spec"`.

<details>
<summary>Details & Provenance (`graph.ts:L164-L170`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/graph.ts:164-170` (offsets `4483..4615`, hash `e0357f6d032c`)

</details>

### `safeModuleName` (function)

- **Inputs:** `file: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `specName(file, specDir)`.
   **On failure** (`any exception`):
      1. Returns `path.posix.basename(file, ".md").replace(/[^A-Za-z0-9_]/g, "_") || "spec"`.

<details>
<summary>Details & Provenance (`graph.ts:L172-L178`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/graph.ts:172-178` (offsets `4617..4829`, hash `fbd1933a5ca1`)

</details>

### `stripComments` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `out` to `""`.
2. Sets `mode` to `""`.
3. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `mode === "" && ch === '"'`:
      1. Mutates state: mode = '"'.
      2. Mutates state: out += ch.
      **Otherwise:**
         1. **If** `mode === "" && ch === "/" && text[i + 1] === "/"`:
            1. Mutates state: mode = "//".
            2. Mutates state: Increments `i`.
            **Otherwise:**
               1. **If** `mode === "" && ch === "/" && text[i + 1] === "*"`:
                  1. Mutates state: mode = "/*".
                  2. Mutates state: Increments `i`.
                  **Otherwise:**
                     1. **If** `mode === ""`:
                        1. Mutates state: out += ch.
                        **Otherwise:**
                           1. **If** `mode === '"'`:
                              1. Mutates state: out += ch.
                              2. **If** `ch === "\\" && i + 1 < text.length`:
                                 1. Mutates state: out += text[++i].
                                 **Otherwise:**
                                    1. **If** `ch === '"'`:
                                       1. Mutates state: mode = "".
                              **Otherwise:**
                                 1. **If** `mode === "//" && ch === "\n"`:
                                    1. Mutates state: mode = "".
                                    2. Mutates state: out += "\n".
                                    **Otherwise:**
                                       1. **If** `mode === "/*" && ch === "*" && text[i + 1] === "/"`:
                                          1. Mutates state: mode = "".
                                          2. Mutates state: Increments `i`.
                                          **Otherwise:**
                                             1. **If** `mode === "/*" && ch === "\n"`:
                                                1. Mutates state: out += "\n".
4. Returns `out`.

<details>
<summary>Details & Provenance (`graph.ts:L180-L199`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/graph.ts:180-199` (offsets `4831..5659`, hash `39264370911a`)

</details>

### `skipQuotedString` (function)

- **Inputs:** `text: string`, `openAt: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **Loops (for)** over `let i = openAt + 1; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === "\\"`:
      1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`graph.ts:L204`).
   3. **If** `ch === '"'`:
      1. Returns `i`.
2. Returns `text.length - 1`.

<details>
<summary>Details & Provenance (`graph.ts:L201-L208`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/graph.ts:201-208` (offsets `5661..5903`, hash `2b70dbb73713`)

</details>

### `scanTopLevel` (function)

- **Inputs:** `text: string`, `onTop: (index: number) => boolean | void`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === '"'`:
      1. Mutates state: i = skipQuotedString(text, i).
      2. **[Opaque expression]** `continue;` (`graph.ts:L214`).
   3. **If** `ch === "(" || ch === "[" || ch === "{"`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `ch === ")" || ch === "]" || ch === "}"`:
            1. Mutates state: depth = Math.max(0, depth - 1).
            **Otherwise:**
               1. **If** `depth === 0 && onTop(i) === true`:
                  1. Returns `void`.

<details>
<summary>Details & Provenance (`graph.ts:L210-L219`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/graph.ts:210-219` (offsets `5905..6341`, hash `77b8cd1fecb3`)

</details>

### `splitTopLevel` (function)

- **Inputs:** `text: string`, `sep: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `parts` to `[]`.
2. Sets `start` to `0`.
3. Sets `skipUntil` to `-1`.
4. Calls `scanTopLevel(text, (i) => { if (i < skipUntil || !text.startsWith(sep, i)) return; part…`.
5. Stores as `tail`: Calls `text.slice(start).trim()`.
6. **If** `tail`:
   1. Calls `parts.push(tail)`.
7. Returns `parts`.

<details>
<summary>Details & Provenance (`graph.ts:L221-L234`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/graph.ts:221-234` (offsets `6343..6757`, hash `a9250eb521d2`)

</details>

### `findMatching` (function)

- **Inputs:** `text: string`, `openAt: number`, `open: string`, `close: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = openAt; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `ch === '"'`:
      1. Mutates state: i = skipQuotedString(text, i).
      2. **[Opaque expression]** `continue;` (`graph.ts:L240`).
   3. **If** `ch === open`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `ch === close`:
            1. Mutates state: Decrements `depth`.
            2. **If** `depth === 0`:
               1. Returns `i`.
3. Returns `-1`.

<details>
<summary>Details & Provenance (`graph.ts:L236-L248`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/graph.ts:236-248` (offsets `6759..7134`, hash `78ae9c32bb0f`)

</details>

### `parseParams` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `{ name: string; type: string; }[]`

**Execution sequence:**
1. **If** `!raw.trim()`:
   1. Returns `[]`.
2. Returns result of: Calls `splitTopLevel(raw, ",").flatMap((part) => { const at = part.indexOf(":"); if (at < 0) r…`.

<details>
<summary>Details & Provenance (`graph.ts:L250-L259`, status: explained)</summary>

- Raw return type: `{ name: string; type: string; }[]`
- Source span: `packages/studio/src/graph.ts:250-259` (offsets `7136..7488`, hash `88408914acc1`)

</details>

### `parseRecordFields` (function)

- **Inputs:** `body: string`
- **Contract (declared/inferred):** Returns `{ name: string; type: string; }[] | undefined`

**Execution sequence:**
1. Stores as `trimmed`: Calls `body.trim()`.
2. **If** `!trimmed.startsWith("{") || !trimmed.endsWith("}")`:
   1. Returns `undefined`.
3. Stores as `inner`: Calls `trimmed.slice(1, -1).trim()`.
4. **If** `!inner`:
   1. Returns `[]`.
5. Sets `fields` to `[]`.
6. **Loops (for-of)** over `const part of splitTopLevel(inner, ",")`:
   1. Stores as `at`: Calls `part.indexOf(":")`.
   2. **If** `at < 0`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L269`).
   3. Stores as `name`: Calls `part.slice(0, at).trim()`.
   4. Stores as `type`: Calls `collapse(part.slice(at + 1))`.
   5. **If** `name && type`:
      1. Calls `fields.push({ name, type })`.
7. Returns `fields`.

<details>
<summary>Details & Provenance (`graph.ts:L261-L275`, status: explained)</summary>

- Raw return type: `{ name: string; type: string; }[] | undefined`
- Source span: `packages/studio/src/graph.ts:261-275` (offsets `7490..8084`, hash `d8ce6a7bd0fe`)

</details>

### `parseEnumVariants` (function)

- **Inputs:** `body: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `parts`: Calls `splitTopLevel(body, "|")`.
2. **If** `parts.length < 2`:
   1. Returns `undefined`.
3. Returns `parts.every((p) => /^[A-Z][A-Za-z0-9_]*$/.test(p)) ? parts : undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L277-L281`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/studio/src/graph.ts:277-281` (offsets `8086..8317`, hash `ea864da0741d`)

</details>

### `parseQuintValue` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Stores as `text`: Calls `raw.trim()`.
2. **If** `text === "true"`:
   1. Returns `true`.
3. **If** `text === "false"`:
   1. Returns `false`.
4. **If** `/^-?\d+$/.test(text)`:
   1. Returns result of: Calls `Number(text)`.
5. **If** `text.startsWith('"') && text.endsWith('"')`:
   1. Returns result of: Calls `text.slice(1, -1)`.
6. **If** `/^[A-Z][A-Za-z0-9_]*$/.test(text)`:
   1. Returns `text`.
7. **If** `text.startsWith("List(") && text.endsWith(")")`:
   1. Stores as `inner`: Calls `text.slice(5, -1).trim()`.
   2. Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
8. **If** `text.startsWith("Set(") && text.endsWith(")")`:
   1. Stores as `inner`: Calls `text.slice(4, -1).trim()`.
   2. Returns `inner ? splitTopLevel(inner, ",").map(parseQuintValue) : []`.
9. **If** `text.startsWith("{") && text.endsWith("}")`:
   1. Sets `obj` to `{}`.
   2. **Loops (for-of)** over `const part of splitTopLevel(text.slice(1, -1), ",")`:
      1. Stores as `at`: Calls `part.indexOf(":")`.
      2. **If** `at < 0`:
         1. **[Opaque expression]** `continue;` (`graph.ts:L302`).
      3. Stores as `key`: Calls `part.slice(0, at).trim()`.
      4. Stores as `val`: Calls `part.slice(at + 1).trim()`.
      5. **If** `key`:
         1. Mutates state: obj[key] = parseQuintValue(val).
   3. Returns `obj`.
10. Returns `text`.

<details>
<summary>Details & Provenance (`graph.ts:L283-L310`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `packages/studio/src/graph.ts:283-310` (offsets `8319..9403`, hash `0e77614ed4fd`)

</details>

### `splitDeclarations` (function)

- **Inputs:** `code: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `clean`: Calls `stripComments(code)`.
2. Stores as `lines`: Calls `clean.split("\n")`.
3. Sets `chunks` to `[]`.
4. Sets `current` to `[]`.
5. Sets `depth` to `0`.
6. Sets `baseIndent` to `undefined`.
7. Sets `startsDecl` to `/^\s*(?:import\s+|type\s+|const\s+|(?:pure\s+)?(?:def|val)\s+)/`.
8. **Loops (for-of)** over `const line of lines`:
   1. Sets `indent` to `line.length - line.trimStart().length`.
   2. **If** `depth === 0 && startsDecl.test(line) && (baseIndent === undefined || indent <= …`:
      1. **If** `current.length`:
         1. Calls `chunks.push(current.join("\n").trim())`.
      2. Mutates state: current = [line].
      3. Mutates state: baseIndent = indent.
      **Otherwise:**
         1. **If** `current.length || line.trim()`:
            1. Calls `current.push(line)`.
   3. **Loops (for)** over `let i = 0; i < line.length; i++`:
      1. Sets `ch` to `line[i]`.
      2. **If** `ch === '"'`:
         1. Mutates state: i = skipQuotedString(line, i).
         2. **[Opaque expression]** `continue;` (`graph.ts:L331`).
      3. **If** `ch === "(" || ch === "[" || ch === "{"`:
         1. Mutates state: Increments `depth`.
         **Otherwise:**
            1. **If** `ch === ")" || ch === "]" || ch === "}"`:
               1. Mutates state: depth = Math.max(0, depth - 1).
9. **If** `current.length`:
   1. Calls `chunks.push(current.join("\n").trim())`.
10. Returns result of: Calls `chunks.filter(Boolean)`.

<details>
<summary>Details & Provenance (`graph.ts:L312-L338`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/graph.ts:312-338` (offsets `9405..10508`, hash `fcabd12b6b54`)

</details>

### `parseDeclChunk` (function)

- **Inputs:** `chunk: string`, `block: ParsedRuleBlock`, `out: ParsedSpecData`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `imp`: Calls `chunk.match(/^import\s+([A-Za-z_]\w*)/)`.
2. **If** `imp`:
   1. **If** `!out.imports.includes(imp[1])`:
      1. Calls `out.imports.push(imp[1])`.
   2. Returns `void`.
3. Stores as `typeMatch`: Calls `chunk.match(/^type\s+([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/)`.
4. **If** `typeMatch`:
   1. Sets `[, name, body]` to `typeMatch`.
   2. Calls `block.defs.push(name)`.
   3. Calls `out.types.push({ name, body: body.trim(), ruleKey: block.key })`.
   4. Stores as `variants`: Calls `parseEnumVariants(body)`.
   5. **If** `variants`:
      1. Mutates state: Stores `name` → `variants` in `out.enums`.
   6. Stores as `fields`: Calls `parseRecordFields(body)`.
   7. **If** `fields`:
      1. Mutates state: Stores `name` → `fields` in `out.records`.
   8. Returns `void`.
5. Stores as `constMatch`: Calls `chunk.match(/^const\s+([A-Za-z_]\w*)\s*:/)`.
6. **If** `constMatch`:
   1. Calls `block.defs.push(constMatch[1])`.
   2. Returns `void`.
7. Stores as `valMatch`: Calls `chunk.match(/^(?:pure\s+)?val\s+([A-Za-z_]\w*)(?:\s*:\s*([^=]+?))?\s*=\s*([\s\S]+)$/)`.
8. **If** `valMatch`:
   1. Sets `[, name, type, body]` to `valMatch`.
   2. Calls `block.defs.push(name)`.
   3. Calls `out.vals.push({ name, type: type?.trim(), body: body.trim(), story: block.story, ruleKe…`.
   4. **If** `name.startsWith("fair_")`:
      1. Mutates state: Stores `name.slice(5)` → `body.trim().replace(/^"|"$/g, "")` in `out.fairs`.
   5. **If** `name.startsWith("within_")`:
      1. Stores as `n`: Calls `Number(body.trim())`.
      2. **If** `Number.isFinite(n)`:
         1. Mutates state: Stores `name.slice(7)` → `n` in `out.withins`.
   6. Returns `void`.
9. Stores as `defHead`: Calls `chunk.match(/^(?:pure\s+)?def\s+([A-Za-z_]\w*)\s*\(/)`.
10. **If** `!defHead`:
   1. Returns `void`.
11. Stores as `openParen`: Calls `chunk.indexOf("(", defHead.index)`.
12. Stores as `closeParen`: Calls `findMatching(chunk, openParen, "(", ")")`.
13. **If** `closeParen < 0`:
   1. Returns `void`.
14. Sets `name` to `defHead[1]`.
15. Stores as `params`: Calls `parseParams(chunk.slice(openParen + 1, closeParen))`.
16. Stores as `rest`: Calls `chunk.slice(closeParen + 1)`.
17. Stores as `eqAt`: Calls `rest.indexOf("=")`.
18. **If** `eqAt < 0`:
   1. Returns `void`.
19. Stores as `retRaw`: Calls `rest.slice(0, eqAt).trim()`.
20. Sets `returnType` to `retRaw.startsWith(":") ? collapse(retRaw.slice(1)) : undefined`.
21. Stores as `body`: Calls `rest.slice(eqAt + 1).trim()`.
22. Calls `block.defs.push(name)`.
23. Calls `out.defs.push({ name, params, returnType, body, story: block.story, ruleKey: block.key,…`.

<details>
<summary>Details & Provenance (`graph.ts:L340-L389`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/graph.ts:340-389` (offsets `10510..12683`, hash `502e363619e5`)

</details>

### `parseSpecMarkdown` (function)

- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `{ outline: ReturnType<typeof outlineOf>; parsed: ParsedSpecData; }`

**Execution sequence:**
1. Stores as `outline`: Calls `outlineOf(file, text)`.
2. Sets `parsed` to `{ imports: [], types: [], enums: new Map(), records: new Map(), vals: [], defs: [],…`.
3. **Loops (for-of)** over `const story of outline.stories`:
   1. Stores as `sTitle`: Calls `story.title.trim()`.
   2. Stores as `sKey`: Calls `storyKey(sTitle)`.
   3. **Loops (for-of)** over `const rule of story.rules`:
      1. Stores as `rHeading`: Calls `rule.title.trim()`.
      2. Stores as `rKey`: Calls `ruleKey(sTitle, rHeading)`.
      3. Stores as `quint`: Calls `itemsOf(rule.body).filter((i) => i.quint).map((i) => i.text).join("\n\n")`.
      4. Sets `block` to `{ story: sTitle, storyKey: sKey, heading: rHeading, key: rKey, quint, defs: [] }`.
      5. Calls `parsed.ruleBlocks.push(block)`.
      6. **If** `!quint`:
         1. **[Opaque expression]** `continue;` (`graph.ts:L406`).
      7. **Loops (for-of)** over `const chunk of splitDeclarations(quint)`:
         1. Calls `parseDeclChunk(chunk, block, parsed)`.
4. Returns `{ outline, parsed }`.

<details>
<summary>Details & Provenance (`graph.ts:L391-L411`, status: explained)</summary>

- Raw return type: `{ outline: ReturnType<typeof outlineOf>; parsed: ParsedSpecData; }`
- Source span: `packages/studio/src/graph.ts:391-411` (offsets `12685..13685`, hash `d625d0f170d9`)

</details>

### `extractSender` (function)

- **Inputs:** `guardBody: string | undefined`, `roles: string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!guardBody`:
   1. Returns `undefined`.
2. Stores as `eq`: Calls `guardBody.match(/\bby\s*==\s*([A-Z][A-Za-z0-9_]*)\b/)`.
3. **If** `eq && (!roles.length || roles.includes(eq[1]))`:
   1. Returns `eq[1]`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L413-L418`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/graph.ts:413-418` (offsets `13687..13973`, hash `f4f5f802b250`)

</details>

### `extractFromStates` (function)

- **Inputs:** `guardBody: string | undefined`, `stateParam: string`, `statusField: string`, `variants: string[]`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **If** `!guardBody`:
   1. Returns `undefined`.
2. Sets `escaped` to ``${escapeRegex(stateParam)}\\.${escapeRegex(statusField)}``.
3. Stores as `eqMatches`: Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*==\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…`.
4. Stores as `neqMatches`: Calls `[...guardBody.matchAll(new RegExp(`\\b${escaped}\\s*!=\\s*([A-Z][A-Za-z0-9_]*)\\b`, "g"…`.
5. **If** `eqMatches.length`:
   1. Stores as `isNegated`: Calls `new RegExp(`not\\s*\\([^)]*\\b${escaped}\\s*==`).test(guardBody)`.
   2. **If** `!isNegated`:
      1. Returns `[...new Set(eqMatches)]`.
6. **If** `neqMatches.length`:
   1. Sets `blocked` to `new Set(neqMatches)`.
   2. Stores as `allowed`: Calls `variants.filter((v) => !blocked.has(v))`.
   3. **If** `allowed.length`:
      1. Returns `allowed`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L420-L437`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/studio/src/graph.ts:420-437` (offsets `13975..14937`, hash `7a2eafc573d2`)

</details>

### `parseIfExpr` (function)

- **Inputs:** `expr: string`
- **Contract (declared/inferred):** Returns `{ cond: string; thenBranch: string; elseBranch: string; } | undefined`

**Execution sequence:**
1. Stores as `trimmed`: Calls `expr.trim()`.
2. **If** `!trimmed.startsWith("if")`:
   1. Returns `undefined`.
3. Stores as `open`: Calls `trimmed.indexOf("(")`.
4. **If** `open < 0`:
   1. Returns `undefined`.
5. Stores as `close`: Calls `findMatching(trimmed, open, "(", ")")`.
6. **If** `close < 0`:
   1. Returns `undefined`.
7. Stores as `cond`: Calls `collapse(trimmed.slice(open + 1, close))`.
8. Stores as `rest`: Calls `trimmed.slice(close + 1).trim()`.
9. Sets `elseAt` to `-1`.
10. Calls `scanTopLevel(rest, (i) => { if (rest.startsWith("else", i) && (i === 0 || /\W/.test(res…`.
11. **If** `elseAt < 0`:
   1. Returns `undefined`.
12. Returns `{ cond, thenBranch: rest.slice(0, elseAt).trim(), elseBranch: rest.slice(elseAt + 4).trim…`.

<details>
<summary>Details & Provenance (`graph.ts:L439-L457`, status: explained)</summary>

- Raw return type: `{ cond: string; thenBranch: string; elseBranch: string; } | undefined`
- Source span: `packages/studio/src/graph.ts:439-457` (offsets `14939..15762`, hash `b6925655178e`)

</details>

### `extractFieldExpr` (function)

- **Inputs:** `body: string`, `field: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < body.length; i++`:
   1. **If** `body[i] !== "{"`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L461`).
   2. Stores as `close`: Calls `findMatching(body, i, "{", "}")`.
   3. Stores as `inner`: Calls `body.slice(i + 1, close > i ? close : body.length)`.
   4. **Loops (for-of)** over `const part of splitTopLevel(inner, ",")`:
      1. Stores as `at`: Calls `part.indexOf(":")`.
      2. **If** `at < 0`:
         1. **[Opaque expression]** `continue;` (`graph.ts:L466`).
      3. **If** `part.slice(0, at).trim() === field`:
         1. Returns result of: Calls `part.slice(at + 1).trim()`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L459-L471`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/graph.ts:459-471` (offsets `15764..16266`, hash `43c7b081c3f4`)

</details>

### `extractTargetBranches` (function)

- **Inputs:** `body: string`, `statusField: string`, `variants: string[]`, `enumParam?: string`
- **Contract (declared/inferred):** Returns `{ to: string; condition?: string; isParam?: boolean; }[]`

**Execution sequence:**
1. Stores as `trimmed`: Calls `body.trim()`.
2. Stores as `topIf`: Calls `parseIfExpr(trimmed)`.
3. **If** `topIf`:
   1. Stores as `yes`: Calls `extractTargetBranches(topIf.thenBranch, statusField, variants, enumParam) .map((b) => (…`.
   2. Stores as `no`: Calls `extractTargetBranches(topIf.elseBranch, statusField, variants, enumParam) .map((b) => (…`.
   3. Returns `[...yes, ...no]`.
4. Stores as `value`: Calls `extractFieldExpr(trimmed, statusField)`.
5. **If** `!value`:
   1. Returns `[{ to: "__SELF__" }]`.
6. Stores as `valIf`: Calls `parseIfExpr(value)`.
7. **If** `valIf`:
   1. Sets `out` to `[]`.
   2. Stores as `t`: Calls `valIf.thenBranch.trim()`.
   3. Stores as `e`: Calls `valIf.elseBranch.trim()`.
   4. **If** `variants.includes(t)`:
      1. Calls `out.push({ to: t, condition: valIf.cond })`.
   5. **If** `variants.includes(e)`:
      1. Calls `out.push({ to: e, condition: `not(${valIf.cond})` })`.
   6. Returns `out.length ? out : [{ to: "__SELF__" }]`.
8. Stores as `clean`: Calls `value.trim()`.
9. **If** `variants.includes(clean)`:
   1. Returns `[{ to: clean }]`.
10. **If** `enumParam && clean === enumParam`:
   1. Returns `[{ to: "__PARAM__", isParam: true }]`.
11. Returns `[{ to: "__SELF__" }]`.

<details>
<summary>Details & Provenance (`graph.ts:L473-L498`, status: explained)</summary>

- Raw return type: `{ to: string; condition?: string; isParam?: boolean; }[]`
- Source span: `packages/studio/src/graph.ts:473-498` (offsets `16268..17656`, hash `121098f6b37d`)

</details>

### `extractScopedStates` (function)

- **Inputs:** `expr: string`, `statusField: string`, `variants: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `impliesAt`: Calls `expr.indexOf("implies")`.
2. **If** `impliesAt < 0`:
   1. Returns `[]`.
3. Stores as `lhs`: Calls `expr.slice(0, impliesAt)`.
4. Stores as `found`: Calls `[...lhs.matchAll(new RegExp(`\\.${escapeRegex(statusField)}\\s*==\\s*([A-Z][A-Za-z0-9_]…`.
5. Returns `[...new Set(found)]`.

<details>
<summary>Details & Provenance (`graph.ts:L500-L507`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/graph.ts:500-507` (offsets `17658..18079`, hash `a051174fd042`)

</details>

### `collectGoals` (function)

- **Inputs:** `defs: ParsedDef[]`, `nodeMap?: Map<string, GraphNode>`, `targetOf?: (expr: string) => { id: string; exact: boolean …`
- **Contract (declared/inferred):** Returns `{ name: string; heading: string; expr: string; ruleKey: string; }[]`

**Execution sequence:**
1. Sets `goals` to `[]`.
2. **Loops (for-of)** over `const def of defs`:
   1. **If** `!/^sometimes[A-Z]/.test(def.name)`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L532`).
   2. Stores as `expr`: Calls `collapse(def.body)`.
   3. Calls `goals.push({ name: def.name, heading: def.ruleHeading, expr, ruleKey: def.ruleKey })`.
   4. Sets `hit` to `nodeMap && targetOf ? targetOf(expr) : undefined`.
   5. **If** `hit && nodeMap?.has(hit.id) && (hit.exact || !nodeMap.get(hit.id)!.goal)`:
      1. Mutates state: nodeMap.get(hit.id)!.goal = def.ruleHeading.
3. Returns `goals`.

<details>
<summary>Details & Provenance (`graph.ts:L525-L541`, status: explained)</summary>

- Raw return type: `{ name: string; heading: string; expr: string; ruleKey: string; }[]`
- Source span: `packages/studio/src/graph.ts:525-541` (offsets `18465..19130`, hash `8025e55f4c12`)

</details>

### `makeEdge` (function)

- **Inputs:** `tr: ParsedDef`, `guardDef: ParsedDef | undefined`, `roles: string[]`, `from: string`, `to: string`, `extra?: { idSuffix?: string; condition?: string; livene…`
- **Contract (declared/inferred):** Returns `GraphEdge`

**Execution sequence:**
1. Sets `guardExpr` to `guardDef ? collapse(guardDef.body) : undefined`.
2. Stores as `sender`: Calls `extractSender(guardExpr, roles)`.
3. Stores as `params`: Calls `tr.params.slice(1).filter((p) => p.name !== "by")`.
4. Sets `quint` to `guardDef ? `${guardDef.quint}\n${tr.quint}` : tr.quint`.
5. Returns `{ id: `${tr.name}:${from}->${to}${extra?.idSuffix ?? ""}`, name: tr.name, from, to, ...(g…`.

<details>
<summary>Details & Provenance (`graph.ts:L543-L571`, status: explained)</summary>

- Raw return type: `GraphEdge`
- Source span: `packages/studio/src/graph.ts:543-571` (offsets `19132..20101`, hash `b376b6b092ac`)

</details>

### `buildEnumProjection` (function)

- **Inputs:** `ctx: ProjectionContext`, `stateType: string`, `statusField: string`, `statusEnumType: string`, `variants: string[]`
- **Contract (declared/inferred):** Returns `ProjectionOutput`

**Execution sequence:**
1. Sets `{ parsed, initialObj, transitions, guar…` to `ctx`.
2. Sets `initialStatus` to `typeof initialObj?.[statusField] === "string" && variants.includes(initialObj[statu…`.
3. Sets `nodeMap` to `new Map<string, GraphNode>(variants.map((v) => [v, { id: v, label: v, ...(v === ini…`.
4. Sets `globalInvariants` to `[]`.
5. **Loops (for-of)** over `const def of parsed.defs`:
   1. **If** `!/^always[A-Z]/.test(def.name)`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L586`).
   2. Stores as `expr`: Calls `collapse(def.body)`.
   3. Stores as `scoped`: Calls `extractScopedStates(expr, statusField, variants)`.
   4. **If** `scoped.length`:
      1. **Loops (for-of)** over `const st of scoped`:
         1. Calls `nodeMap.get(st)?.invariants.push(def.ruleHeading)`.
      **Otherwise:**
         1. Calls `globalInvariants.push({ name: def.name, heading: def.ruleHeading, expr, ruleKey: def.ru…`.
6. Stores as `escapedStatus`: Calls `escapeRegex(statusField)`.
7. Stores as `goals`: Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const pureMatch = expr.match(new RegExp(…`.
8. Sets `livenessByFrom` to `new Map<string, { rule: string; within?: number }>()`.
9. **Loops (for-of)** over `const def of parsed.defs`:
   1. **If** `!/^leadsTo[A-Z]/.test(def.name)`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L605`).
   2. **Loops (for-of)** over `const st of extractScopedStates(collapse(def.body), statusFie…`:
      1. Mutates state: Stores `st` → `{ rule: def.name, within: parsed.withins.get(de…` in `livenessByFrom`.
10. Sets `fromCountByState` to `new Map<string, number>()`.
11. **Loops (for-of)** over `const u of transitions`:
   1. Stores as `uFrom`: Calls `extractFromStates(guards.get(u.name)?.body, u.params[0]?.name ?? "s", statusField, vari…`.
   2. **If** `!uFrom`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L614`).
   3. **Loops (for-of)** over `const st of new Set(uFrom)`:
      1. Mutates state: Stores `st` → `(fromCountByState.get(st) ?? 0) + 1` in `fromCountByState`.
12. Sets `edges` to `[]`.
13. **Loops (for-of)** over `const tr of transitions`:
   1. Stores as `guardDef`: Calls `guards.get(tr.name)`.
   2. Sets `guardExpr` to `guardDef ? collapse(guardDef.body) : undefined`.
   3. Sets `stateParam` to `tr.params[0]?.name ?? "s"`.
   4. Sets `enumParam` to `tr.params.slice(1).find((p) => p.type === statusEnumType && p.name !== "by")?.name`.
   5. Stores as `branches`: Calls `extractTargetBranches(tr.body, statusField, variants, enumParam)`.
   6. Sets `fromStates` to `extractFromStates(guardExpr, stateParam, statusField, variants) ?? extractFromState…`.
   7. **If** `branches.some((b) => b.isParam) && enumParam`:
      1. Stores as `sp`: Calls `escapeRegex(stateParam)`.
      2. Stores as `ep`: Calls `escapeRegex(enumParam)`.
      3. Stores as `forbid`: Calls `guardExpr?.match(new RegExp(`not\\s*\\(\\s*${sp}\\.${escapedStatus}\\s*==\\s*([A-Z]\\w*…`.
      4. Stores as `noSame`: Calls `Boolean(guardExpr && new RegExp(`${sp}\\.${escapedStatus}\\s*!=\\s*${ep}`).test(guardEx…`.
      5. **Loops (for-of)** over `const from of fromStates ?? variants`:
         1. **Loops (for-of)** over `const to of variants`:
            1. **If** `noSame && from === to`:
               1. **[Opaque expression]** `continue;` (`graph.ts:L637`).
            2. **If** `forbid && forbid[1] === from && forbid[2] === to`:
               1. **[Opaque expression]** `continue;` (`graph.ts:L638`).
            3. Calls `edges.push(makeEdge(tr, guardDef, roles, from, to))`.
      6. **[Opaque expression]** `continue;` (`graph.ts:L642`).
   8. Sets `sources` to `fromStates ?? [initialStatus]`.
   9. **Loops (for-of)** over `const from of sources`:
      1. **Loops (for)** over `let bi = 0; bi < branches.length; bi++`:
         1. Sets `branch` to `branches[bi]`.
         2. Sets `to` to `branch.to === "__SELF__" ? from : branch.to`.
         3. Stores as `fair`: Calls `parsed.fairs.get(tr.name)`.
         4. Stores as `live`: Calls `livenessByFrom.get(from)`.
         5. Sets `liveness` to `live && from !== to && (fair || fromCountByState.get(from) === 1) ? { rule: live.ru…`.
         6. Calls `edges.push(makeEdge(tr, guardDef, roles, from, to, { idSuffix: branches.length > 1 ? `#…`.
14. Returns `{ nodes: [...nodeMap.values()], edges, globalInvariants, goals, projectionLabel: `State e…`.

<details>
<summary>Details & Provenance (`graph.ts:L573-L667`, status: explained)</summary>

- Raw return type: `ProjectionOutput`
- Source span: `packages/studio/src/graph.ts:573-667` (offsets `20103..24570`, hash `21f707e3e575`)

</details>

### `projectedMeta` (function)

- **Inputs:** `boolField: string`, `listField: string`
- **Contract (declared/inferred):** Returns `{ meta: ProjectedSpec; labels: Record<string, string>; }`

**Execution sequence:**
1. Sets `isOnline` to `boolField === "online"`.
2. Stores as `isQueue`: Calls `["pending", "queue", "queued"].includes(listField)`.
3. Sets `bTrue` to `isOnline ? "Online" : cap(boolField)`.
4. Sets `bFalse` to `isOnline ? "Offline" : `Not ${boolField}``.
5. Sets `lEmpty` to `isQueue ? "Synced" : `Empty ${listField}``.
6. Sets `lSome` to `isQueue ? "Queued" : `Has ${listField}``.
7. Sets `ids` to `isOnline && isQueue ? { tf: "online_synced", tt: "online_queued", ff: "offline_sync…`.
8. Returns `{ meta: { boolField, listField, ids }, labels: { [ids.tf]: `${bTrue} · ${lEmpty}`, [ids.t…`.

<details>
<summary>Details & Provenance (`graph.ts:L675-L694`, status: explained)</summary>

- Raw return type: `{ meta: ProjectedSpec; labels: Record<string, string>; }`
- Source span: `packages/studio/src/graph.ts:675-694` (offsets `24702..25662`, hash `27cbb8aa2c8a`)

</details>

### `buildProjectedProjection` (function)

- **Inputs:** `ctx: ProjectionContext`, `boolField: string`, `listField: string`
- **Contract (declared/inferred):** Returns `ProjectionOutput`

**Execution sequence:**
1. Sets `{ parsed, initialObj, transitions, guar…` to `ctx`.
2. Stores as `{ meta, labels }`: Calls `projectedMeta(boolField, listField)`.
3. Sets `initBool` to `typeof initialObj?.[boolField] === "boolean" ? initialObj[boolField] : true`.
4. Sets `initList` to `Array.isArray(initialObj?.[listField]) ? initialObj[listField].length > 0 : false`.
5. Sets `initId` to `initBool ? (initList ? meta.ids.tt : meta.ids.tf) : (initList ? meta.ids.ft : meta.…`.
6. Sets `predicates` to `{ [meta.ids.tf]: `${boolField} && ${listField}.length == 0`, [meta.ids.tt]: `${bool…`.
7. Stores as `nodes`: Calls `[meta.ids.tf, meta.ids.tt, meta.ids.ff, meta.ids.ft].map((id) => ({ id, label: labels[i…`.
8. Sets `nodeMap` to `new Map(nodes.map((n) => [n.id, n]))`.
9. Stores as `globalInvariants`: Calls `parsed.defs .filter((d) => /^always[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, he…`.
10. Stores as `escBool`: Calls `escapeRegex(boolField)`.
11. Stores as `escList`: Calls `escapeRegex(listField)`.
12. Stores as `goals`: Calls `collectGoals(parsed.defs, nodeMap, (expr) => { const negBool = new RegExp(`not\\s*\\(\\…`.
13. Sets `edges` to `[]`.
14. Sets `idFor` to `(b: boolean, nonEmpty: boolean) => (b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (n…`.
15. **Loops (for-of)** over `const tr of transitions`:
   1. Stores as `guardDef`: Calls `guards.get(tr.name)`.
   2. Sets `guardExpr` to `guardDef ? collapse(guardDef.body) : undefined`.
   3. Sets `stateParam` to `tr.params[0]?.name ?? "c"`.
   4. Stores as `sp`: Calls `escapeRegex(stateParam)`.
   5. Stores as `reqFalse`: Calls `Boolean(guardExpr && new RegExp(`(?:not\\s*\\(\\s*${sp}\\.${escBool}\\s*\\)|${sp}\\.${e…`.
   6. Sets `reqTrue` to `!reqFalse && Boolean(guardExpr && new RegExp(`\\b${sp}\\.${escBool}\\b`).test(guard…`.
   7. Sets `boolInputs` to `reqTrue ? [true] : reqFalse ? [false] : [true, false]`.
   8. Stores as `boolAssign`: Calls `extractFieldExpr(tr.body, boolField)`.
   9. Sets `nextBool` to `(b: boolean) => (boolAssign === "true" ? true : boolAssign === "false" ? false : b)`.
   10. Sets `listAssign` to `extractFieldExpr(tr.body, listField) ?? ""`.
   11. Stores as `addsList`: Calls `/\.(?:append|concat)\s*\(/.test(listAssign)`.
   12. Stores as `removesList`: Calls `/\b(?:without|drop|tail|take)\s*\(|\.select\s*\(|^List\(\s*\)$/.test(listAssign)`.
   13. Sets `pairs` to `[]`.
   14. **Loops (for-of)** over `const b of boolInputs`:
      1. Stores as `nb`: Calls `nextBool(b)`.
      2. **If** `addsList`:
         1. Calls `pairs.push([idFor(b, false), idFor(nb, true)])`.
         2. **If** `!b`:
            1. Calls `pairs.push([idFor(b, true), idFor(nb, true)])`.
         **Otherwise:**
            1. **If** `removesList`:
               1. Calls `pairs.push([idFor(b, true), idFor(nb, false)])`.
               **Otherwise:**
                  1. **If** `nb !== b`:
                     1. Calls `pairs.push([idFor(b, false), idFor(nb, false)], [idFor(b, true), idFor(nb, true)])`.
                     **Otherwise:**
                        1. Calls `pairs.push([idFor(b, false), idFor(nb, false)])`.
   15. **Loops (for-of)** over `const [from, to] of pairs`:
      1. Calls `edges.push(makeEdge(tr, guardDef, roles, from, to))`.
16. Returns `{ nodes, edges, globalInvariants, goals, projectionLabel: `Projected: ${boolField} × ${li…`.

<details>
<summary>Details & Provenance (`graph.ts:L696-L768`, status: explained)</summary>

- Raw return type: `ProjectionOutput`
- Source span: `packages/studio/src/graph.ts:696-768` (offsets `25664..29566`, hash `8d11bb2a36fd`)

</details>

### `chooseProjection` (function)

- **Inputs:** `parsed: ParsedSpecData`, `stateType: string | undefined`, `stateFields: { name: string; type: string }[]`, `guards: Map<string, ParsedDef>`
- **Contract (declared/inferred):** Returns `{ kind: "enum"; statusField: string; enumType: string; variants: string[]; } | { kind: "projected"; boolField: string; listField: string; } | { kind: "topology"; } | { kind: "libr…`

**Execution sequence:**
1. Stores as `hasInitial`: Calls `parsed.vals.some((v) => v.name === "initial")`.
2. **If** `!hasInitial`:
   1. Returns `{ kind: "library" }`.
3. Stores as `enumFields`: Calls `stateFields.filter((f) => parsed.enums.has(f.type))`.
4. Stores as `guardBodies`: Calls `[...guards.values()].map((g) => g.body)`.
5. Sets `pickedEnum` to `enumFields.find((f) => LIFECYCLE_FIELDS.has(f.name)) ?? enumFields.find((f) => guar…`.
6. **If** `pickedEnum`:
   1. Returns `{ kind: "enum", statusField: pickedEnum.name, enumType: pickedEnum.type, variants: parsed…`.
7. Stores as `boolFields`: Calls `stateFields.filter((f) => f.type === "bool")`.
8. Stores as `listFields`: Calls `stateFields.filter((f) => /^(?:List|Set)\[/.test(f.type))`.
9. **If** `boolFields.length && listFields.length`:
   1. Sets `boolField` to `PRIMARY_BOOL_FIELDS.find((n) => boolFields.some((f) => f.name === n)) ?? boolFields…`.
   2. Sets `listField` to `PRIMARY_LIST_FIELDS.find((n) => listFields.some((f) => f.name === n)) ?? listFields…`.
   3. Returns `{ kind: "projected", boolField, listField }`.
10. Returns `stateType || hasInitial ? { kind: "topology" } : { kind: "library" }`.

<details>
<summary>Details & Provenance (`graph.ts:L770-L796`, status: explained)</summary>

- Raw return type: `{ kind: "enum"; statusField: string; enumType: string; variants: string[]; } | { kind: "projected"; boolField: string; listField: string; } | { kind: "topology"; } | { kind: "libr…`
- Source span: `packages/studio/src/graph.ts:770-796` (offsets `29568..31086`, hash `e4f65906e213`)

</details>

### `roleOfRule` (function)

- **Inputs:** `block: ParsedRuleBlock`, `transitions: Set<string>`, `guards: Set<string>`
- **Contract (declared/inferred):** Returns `RuleRole`

**Execution sequence:**
1. **If** `block.defs.some((d) => transitions.has(d) || guards.has(d))`:
   1. Returns `"transition"`.
2. **If** `block.defs.some((d) => /^always[A-Z]/.test(d))`:
   1. Returns `"always"`.
3. **If** `block.defs.some((d) => /^step[A-Z]/.test(d))`:
   1. Returns `"step"`.
4. **If** `block.defs.some((d) => /^sometimes[A-Z]/.test(d))`:
   1. Returns `"sometimes"`.
5. **If** `block.defs.some((d) => /^leadsTo[A-Z]/.test(d))`:
   1. Returns `"leadsTo"`.
6. **If** `block.defs.some((d) => /^law[A-Z]/.test(d))`:
   1. Returns `"law"`.
7. **If** `block.defs.some((d) => /^refines[A-Z]/.test(d))`:
   1. Returns `"refines"`.
8. **If** `block.story === "Domain" || block.defs.includes("initial") || /^type\s+/m.test(…`:
   1. Returns `"domain"`.
9. Returns `"helper"`.

<details>
<summary>Details & Provenance (`graph.ts:L798-L808`, status: explained)</summary>

- Raw return type: `RuleRole`
- Source span: `packages/studio/src/graph.ts:798-808` (offsets `31088..31841`, hash `432e81e3e681`)

</details>

### `enrichMeta` (function)

- **Inputs:** `file: string`, `outline: ReturnType<typeof outlineOf>`, `parsed: ParsedSpecData`, `edges: GraphEdge[]`, `transitions: ParsedDef[]`, `guards: Map<string, ParsedDef>`, `components?: ComponentIndex`, `journeys?: Citation[]`
- **Contract (declared/inferred):** Returns `{ stories: Record<string, StoryMeta>; rules: Record<string, RuleMeta>; specComponents: { id: string; name: string; file: string; }[]; }`

**Execution sequence:**
1. Stores as `targetFile`: Calls `normSpec(file)`.
2. Sets `allComponents` to `components?.components ?? []`.
3. Sets `specCompsMap` to `new Map<string, { id: string; name: string; file: string }>()`.
4. Sets `compsByCitedHeading` to `new Map<string, { id: string; name: string; file: string }[]>()`.
5. Sets `sameSpecComps` to `[]`.
6. **Loops (for-of)** over `const c of allComponents`:
   1. Sets `citedHeadings` to `new Set<string>()`.
   2. **Loops (for-of)** over `const cit of c.citations ?? []`:
      1. **If** `normSpec(cit.spec) === targetFile`:
         1. Calls `citedHeadings.add(cit.heading)`.
         2. Stores as `list`: Calls `compsByCitedHeading.get(cit.heading)`.
         3. **If** `!list`:
            1. Mutates state: Stores `cit.heading` → `list = []` in `compsByCitedHeading`.
         4. Calls `list.push({ id: c.id, name: c.name, file: c.source.file })`.
   3. Stores as `modelMatches`: Calls `Boolean(c.model && normSpec(c.model.spec) === targetFile)`.
   4. **If** `modelMatches || citedHeadings.size > 0`:
      1. Mutates state: Stores `c.id` → `{ id: c.id, name: c.name, file: c.source.file }` in `specCompsMap`.
      2. Calls `sameSpecComps.push({ id: c.id, name: c.name, file: c.source.file, citedHeadings, uses: …`.
7. Sets `transSet` to `new Set(transitions.map((t) => t.name))`.
8. Sets `guardNameSet` to `new Set([...guards.values()].map((g) => g.name))`.
9. Sets `testFilesByHeading` to `new Map<string, Set<string>>()`.
10. **Loops (for-of)** over `const c of journeys ?? []`:
   1. **If** `normSpec(c.spec) !== targetFile`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L847`).
   2. Stores as `set`: Calls `testFilesByHeading.get(c.heading)`.
   3. **If** `!set`:
      1. Mutates state: Stores `c.heading` → `set = new Set()` in `testFilesByHeading`.
   4. Calls `set.add(c.at.replace(/:\d+$/, ""))`.
11. Sets `testFilesFor` to `(heading: string) => [...(testFilesByHeading.get(heading) ?? [])]`.
12. Sets `firstEdgeByRuleKey` to `new Map<string, GraphEdge>()`.
13. Sets `edgesByStory` to `new Map<string, GraphEdge[]>()`.
14. **Loops (for-of)** over `const e of edges`:
   1. **If** `e.ruleKey && !firstEdgeByRuleKey.has(e.ruleKey)`:
      1. Mutates state: Stores `e.ruleKey` → `e` in `firstEdgeByRuleKey`.
   2. **If** `e.story`:
      1. Stores as `list`: Calls `edgesByStory.get(e.story)`.
      2. **If** `!list`:
         1. Mutates state: Stores `e.story` → `list = []` in `edgesByStory`.
      3. Calls `list.push(e)`.
15. Sets `headingCounts` to `new Map<string, number>()`.
16. **Loops (for-of)** over `const { heading } of parsed.ruleBlocks`:
   1. Mutates state: Stores `heading` → `(headingCounts.get(heading) ?? 0) + 1` in `headingCounts`.
17. Sets `blocksByStoryKey` to `new Map<string, ParsedRuleBlock[]>()`.
18. Sets `rules` to `{}`.
19. **Loops (for-of)** over `const block of parsed.ruleBlocks`:
   1. Stores as `sb`: Calls `blocksByStoryKey.get(block.storyKey)`.
   2. **If** `!sb`:
      1. Mutates state: Stores `block.storyKey` → `sb = []` in `blocksByStoryKey`.
   3. Calls `sb.push(block)`.
   4. Stores as `role`: Calls `roleOfRule(block, transSet, guardNameSet)`.
   5. Stores as `firstEdge`: Calls `firstEdgeByRuleKey.get(block.key)`.
   6. Sets `defsSet` to `new Set(block.defs)`.
   7. Sets `linkedComps` to `[]`.
   8. **Loops (for-of)** over `const c of sameSpecComps`:
      1. Stores as `citesRule`: Calls `c.citedHeadings.has(block.heading)`.
      2. Sets `symbols` to `c.uses.length > 0 ? c.uses.filter((sym) => defsSet.has(sym)) : []`.
      3. **If** `citesRule || symbols.length > 0`:
         1. Calls `linkedComps.push({ id: c.id, name: c.name, file: c.file, symbols })`.
   9. Stores as `firstLine`: Calls `block.quint.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("//"))`.
   10. Mutates state: rules[block.key] = { key: block.key, story: block.story, heading: block.headin….
20. Sets `stories` to `{}`.
21. **Loops (for-of)** over `const story of outline.stories`:
   1. Stores as `title`: Calls `story.title.trim()`.
   2. Stores as `sKey`: Calls `storyKey(title)`.
   3. Sets `storyBlocks` to `blocksByStoryKey.get(sKey) ?? []`.
   4. Sets `storyEdges` to `edgesByStory.get(title) ?? []`.
   5. Sets `states` to `[...new Set(storyEdges.flatMap((e) => [e.from, e.to]))]`.
   6. Sets `transNames` to `[...new Set(storyEdges.map((e) => e.name))]`.
   7. Stores as `allDefs`: Calls `storyBlocks.flatMap((b) => b.defs)`.
   8. Sets `compMap` to `new Map<string, { id: string; name: string; file: string }>()`.
   9. **Loops (for-of)** over `const b of storyBlocks`:
      1. **Loops (for-of)** over `const c of rules[b.key]?.components ?? []`:
         1. Mutates state: Stores `c.id` → `{ id: c.id, name: c.name, file: c.file }` in `compMap`.
   10. **Loops (for-of)** over `const c of compsByCitedHeading.get(title) ?? []`:
      1. Mutates state: Stores `c.id` → `c` in `compMap`.
   11. Sets `tests` to `[...new Set([...testFilesFor(title), ...storyBlocks.flatMap((b) => rules[b.key]?.te…`.
   12. Mutates state: stories[sKey] = { key: sKey, title, states, transitions: transNames, counts….
22. Returns `{ stories, rules, specComponents: [...specCompsMap.values()] }`.

<details>
<summary>Details & Provenance (`graph.ts:L810-L933`, status: explained)</summary>

- Raw return type: `{ stories: Record<string, StoryMeta>; rules: Record<string, RuleMeta>; specComponents: { id: string; name: string; file: string; }[]; }`
- Source span: `packages/studio/src/graph.ts:810-933` (offsets `31843..37481`, hash `556c3df742de`)

</details>

### `graphOfSpec` (exported function)

- **Author intent (jsdoc):** Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.
- **Inputs:** `file: string`, `specDir: string`, `text: string`, `components?: ComponentIndex`, `journeys?: Citation[]`
- **Contract (declared/inferred):** Returns `SpecModelGraph`

**Execution sequence:**
1. Stores as `module`: Calls `safeModuleName(file, specDir)`.
2. Stores as `{ outline, parsed }`: Calls `parseSpecMarkdown(file, text)`.
3. Stores as `initialVal`: Calls `parsed.vals.find((v) => v.name === "initial")`.
4. Sets `initialParsed` to `initialVal ? parseQuintValue(initialVal.body) : undefined`.
5. Sets `initialObj` to `initialParsed && typeof initialParsed === "object" && !Array.isArray(initialParsed)…`.
6. Sets `stateType` to `initialVal?.type`.
7. **If** `!stateType && initialObj`:
   1. Stores as `initKeys`: Calls `Object.keys(initialObj).sort().join(",")`.
   2. **Loops (for-of)** over `const [name, fields] of parsed.records`:
      1. **If** `fields.map((f) => f.name).sort().join(",") === initKeys`:
         1. Mutates state: stateType = name.
         2. **[Opaque expression]** `break;` (`graph.ts:L954`).
8. Sets `stateFields` to `(stateType && parsed.records.get(stateType)) || []`.
9. Sets `outputTypes` to `new Set<string>()`.
10. **If** `stateType`:
   1. **Loops (for-of)** over `const [name, fields] of parsed.records`:
      1. **If** `fields.length === 2 && fields.some((f) => f.name === "state" && f.type === stat…`:
         1. Calls `outputTypes.add(name)`.
11. Sets `rulePrefix` to `/^(?:always|sometimes|step|leadsTo|law|refines|can)[A-Z]/`.
12. Sets `transitions` to `!initialVal ? [] : parsed.defs.filter((d) => { if (rulePrefix.test(d.name) || d.par…`.
13. Sets `guards` to `new Map<string, ParsedDef>()`.
14. **Loops (for-of)** over `const tr of transitions`:
   1. Stores as `g`: Calls `parsed.defs.find((d) => d.name === `can${cap(tr.name)}`)`.
   2. **If** `g`:
      1. Mutates state: Stores `tr.name` → `g` in `guards`.
15. Sets `senderParam` to `transitions.flatMap((t) => t.params.filter((p) => p.name === "by"))[0]`.
16. Sets `roles` to `(senderParam && parsed.enums.get(senderParam.type)) ?? []`.
17. Sets `roleType` to `roles.length > 0 ? senderParam?.type : undefined`.
18. Stores as `stepRules`: Calls `parsed.defs .filter((d) => /^step[A-Z]/.test(d.name)) .map((d) => ({ name: d.name, head…`.
19. Stores as `proj`: Calls `chooseProjection(parsed, stateType, stateFields, guards)`.
20. Sets `ctx` to `{ parsed, initialObj, transitions, guards, roles }`.
21. Sets `nodes` to `[]`.
22. Sets `edges` to `[]`.
23. Sets `globalInvariants` to `undefined`.
24. Sets `goals` to `undefined`.
25. Sets `projectionLabel` to `"Library (no state machine)"`.
26. Sets `statusField` to `undefined`.
27. **If** `proj.kind === "enum"`:
   1. Mutates state: statusField = proj.statusField.
   2. Mutates state: { nodes, edges, globalInvariants, goals… = buildEnumProjection( ctx, stateType ?? "State", proj.status….
   **Otherwise:**
      1. **If** `proj.kind === "projected"`:
         1. Mutates state: { nodes, edges, globalInvariants, goals… = buildProjectedProjection( ctx, proj.boolField, proj.listFie….
         **Otherwise:**
            1. **If** `proj.kind === "topology"`:
               1. Sets `hubId` to `stateType ?? "State"`.
               2. Mutates state: projectionLabel = `Action topology: ${hubId}`.
               3. Mutates state: globalInvariants = parsed.defs.filter((d) => /^always[A-Z]/.test(d.name)) .map….
               4. Mutates state: goals = collectGoals(parsed.defs).
               5. Mutates state: nodes = [{ id: hubId, label: hubId, initial: true, invariants: glob….
               6. Mutates state: edges = transitions.map((tr) => makeEdge(tr, guards.get(tr.name), r….
               **Otherwise:**
                  1. Mutates state: globalInvariants = parsed.defs.filter((d) => /^always[A-Z]/.test(d.name)) .map….
                  2. Mutates state: goals = collectGoals(parsed.defs).
28. Stores as `{ stories, rules, specComponents }`: Calls `enrichMeta(file, outline, parsed, edges, transitions, guards, components, journeys)`.
29. Returns `{ file, module, ...(stateType ? { stateType } : {}), stateFields, roles, ...(roleType ? {…`.

<details>
<summary>Details & Provenance (`graph.ts:L936-L1027`, status: explained)</summary>

- Raw return type: `SpecModelGraph`
- Source span: `packages/studio/src/graph.ts:936-1027` (offsets `37592..42145`, hash `f619b5f0fa7d`)

</details>

### `safeContainedFile` (function)

- **Inputs:** `realRoot: string`, `baseDir: string`, `candidate: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(baseDir) || !fs.existsSync(candidate)`:
   1. Returns `undefined`.
2. Sets `realBase` to `undefined`.
3. Sets `realCandidate` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: realBase = fs.realpathSync(baseDir).
   2. Mutates state: realCandidate = fs.realpathSync(candidate).
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. **If** `realBase !== realRoot && !realBase.startsWith(`${realRoot}${path.sep}`)`:
   1. Returns `undefined`.
6. **If** `realCandidate !== realBase && !realCandidate.startsWith(`${realBase}${path.sep}…`:
   1. Returns `undefined`.
7. Returns `fs.statSync(realCandidate, { throwIfNoEntry: false })?.isFile() ? realCandidate : undefin…`.

<details>
<summary>Details & Provenance (`graph.ts:L1029-L1042`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/graph.ts:1029-1042` (offsets `42147..42823`, hash `1f5b90a18a57`)

</details>

### `locateGenModule` (exported function)

- **Inputs:** `root: string`, `moduleName: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!/^[A-Za-z0-9_]+$/.test(moduleName)`:
   1. Returns `undefined`.
2. Sets `realRoot` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: realRoot = fs.realpathSync(root).
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. Sets `cacheDir` to `".spec-cache"`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: cacheDir = loadConfig(root).cacheDir.
   **On failure** (`any exception`): handles via `undefined`.
6. Stores as `oracleDir`: Calls `path.join(root, cacheDir, "oracle")`.
7. Stores as `fromOracle`: Calls `safeContainedFile(realRoot, oracleDir, path.join(oracleDir, `${moduleName}.ts`))`.
8. **If** `fromOracle`:
   1. Returns `fromOracle`.
9. Stores as `directDir`: Calls `path.join(root, "gen")`.
10. Stores as `direct`: Calls `safeContainedFile(realRoot, directDir, path.join(directDir, `${moduleName}.ts`))`.
11. **If** `direct`:
   1. Returns `direct`.
12. Sets `dirs` to `undefined`.
13. **Runs protected scope** with failure handling:
   1. Mutates state: dirs = codeDirs(root).
   **On failure** (`any exception`):
      1. Mutates state: dirs = [].
14. **Loops (for-of)** over `const dir of dirs`:
   1. **If** `!dir`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L1062`).
   2. Stores as `ownerGenDir`: Calls `path.join(root, dir, "gen")`.
   3. Stores as `found`: Calls `safeContainedFile(realRoot, ownerGenDir, path.join(ownerGenDir, `${moduleName}.ts`))`.
   4. **If** `found`:
      1. Returns `found`.
15. Returns `undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L1044-L1068`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/graph.ts:1044-1068` (offsets `42825..43907`, hash `73637885b7ec`)

</details>

### `failPending` (function)

- **Inputs:** `handle: SimWorkerHandle`, `error: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const finish of handle.pending.values()`:
   1. Calls `finish({ available: false, module: "", error })`.

<details>
<summary>Details & Provenance (`graph.ts:L1205-L1207`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/graph.ts:1205-1207` (offsets `49014..49181`, hash `58957d60ec47`)

</details>

### `computeGenModuleHash` (function)

- **Inputs:** `genFile: string`
- **Contract (declared/inferred):** Returns `{ hash: string; deps: Map<string, string>; }`

**Execution sequence:**
1. Sets `deps` to `new Map<string, string>()`.
2. Sets `parts` to `[]`.
3. Sets `walk` to `(file: string) => { const abs = path.resolve(file); if (deps.has(abs)) return; cons…`.
4. Calls `walk(genFile)`.
5. Returns `{ hash: short(parts.join("\0")), deps }`.

<details>
<summary>Details & Provenance (`graph.ts:L1209-L1225`, status: explained)</summary>

- Raw return type: `{ hash: string; deps: Map<string, string>; }`
- Source span: `packages/studio/src/graph.ts:1209-1225` (offsets `49183..49867`, hash `eed66e595225`)

</details>

### `workerHasStaleDep` (function)

- **Inputs:** `handle: SimWorkerHandle`, `deps: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const [file, fileHash] of deps`:
   1. Stores as `prev`: Calls `handle.loadedDeps.get(file)`.
   2. **If** `prev !== undefined && prev !== fileHash`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`graph.ts:L1227-L1233`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/graph.ts:1227-1233` (offsets `49869..50137`, hash `4c8da63b1739`)

</details>

### `resolveActiveNode` (function)

- **Inputs:** `graph: SpecModelGraph | undefined`, `state: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!graph || !state || typeof state !== "object" || Array.isArray(state)`:
   1. Returns `undefined`.
2. Sets `rec` to `state`.
3. **If** `graph.projectionKind === "enum" && graph.statusField`:
   1. Sets `v` to `rec[graph.statusField]`.
   2. Returns `typeof v === "string" ? v : undefined`.
4. **If** `graph.projectionKind === "projected"`:
   1. Sets `boolField` to `PRIMARY_BOOL_FIELDS.find((n) => typeof rec[n] === "boolean") ?? graph.stateFields.f…`.
   2. Sets `listField` to `PRIMARY_LIST_FIELDS.find((n) => Array.isArray(rec[n])) ?? graph.stateFields.find((f…`.
   3. **If** `boolField && listField`:
      1. Stores as `{ meta }`: Calls `projectedMeta(boolField, listField)`.
      2. Stores as `b`: Calls `Boolean(rec[boolField])`.
      3. Sets `nonEmpty` to `Array.isArray(rec[listField]) && (rec[listField] as unknown[]).length > 0`.
      4. Returns `b ? (nonEmpty ? meta.ids.tt : meta.ids.tf) : (nonEmpty ? meta.ids.ft : meta.ids.ff)`.
5. **If** `graph.projectionKind === "topology"`:
   1. Returns `graph.nodes[0]?.id`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L1235-L1256`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/graph.ts:1235-1256` (offsets `50139..51317`, hash `18790ccab356`)

</details>

### `Simulator.close` (exported method)

- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns `this.closing ??= Promise.all(Array.from(this.workers, (handle) => { failPending(handle, "…`.

<details>
<summary>Details & Provenance (`graph.ts:L1265-L1273`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/src/graph.ts:1265-1273` (offsets `51620..51942`, hash `ec25c172427a`)

</details>

### `Simulator.cachedSpecGraphForModule` (exported method)

- **Inputs:** `root: string`, `specDir: string`, `moduleName: string`
- **Contract (declared/inferred):** Returns `SpecModelGraph | undefined`

**Execution sequence:**
1. Sets `rel` to ``${specDir}/${moduleName.replaceAll("__", "/")}``.
2. **Loops (for-of)** over `const candidate of [`${rel}.md`, `${rel}/index.md`]`:
   1. Stores as `full`: Calls `path.join(root, candidate)`.
   2. **If** `!fs.statSync(full, { throwIfNoEntry: false })?.isFile()`:
      1. **[Opaque expression]** `continue;` (`graph.ts:L1279`).
   3. Stores as `text`: Calls `fs.readFileSync(full, "utf8")`.
   4. Sets `key` to ``${specDir}\0${full}``.
   5. Stores as `hash`: Calls `short(text)`.
   6. Stores as `hit`: Calls `this.graphCache.get(key)`.
   7. **If** `hit && hit.hash === hash`:
      1. Returns `hit.graph`.
   8. Stores as `graph`: Calls `graphOfSpec(candidate, specDir, text)`. *(callee intent: Statically parse a spec's Markdown and Quint blocks into a SpecModelGraph without throwing on drafts.)*
   9. **If** `this.graphCache.size >= SIM_GRAPH_CACHE_LIMIT`:
      1. Sets `oldest` to `this.graphCache.keys().next().value`.
      2. **If** `oldest !== undefined`:
         1. Mutates state: Removes `oldest` from `this.graphCache`.
   10. Mutates state: Stores `key` → `{ hash, graph }` in `this.graphCache`.
   11. Returns `graph`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`graph.ts:L1275-L1294`, status: explained)</summary>

- Raw return type: `SpecModelGraph | undefined`
- Source span: `packages/studio/src/graph.ts:1275-1294` (offsets `51946..52887`, hash `5b5b47e48de9`)

</details>

### `Simulator.getWorker` (exported method)

- **Inputs:** `moduleUrl: string`, `deps: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `SimWorkerHandle`

**Execution sequence:**
1. **If** `this.activeWorker`:
   1. Stores as `staleDep`: Calls `workerHasStaleDep(this.activeWorker, deps)`.
   2. Sets `overLimit` to `!this.activeWorker.loadedUrls.has(moduleUrl) && this.activeWorker.loadedUrls.size >…`.
   3. **If** `staleDep || (overLimit && this.activeWorker.pending.size === 0)`:
      1. Sets `old` to `this.activeWorker`.
      2. Mutates state: this.activeWorker = undefined.
      3. **If** `old.pending.size === 0`:
         1. **[Opaque expression]** `void old.worker.terminate().catch(() => undefined)` (`graph.ts:L1304`).
         **Otherwise:**
            1. Mutates state: old.retiring = true.
2. **If** `this.activeWorker`:
   1. Returns `this.activeWorker`.
3. Sets `worker` to `new Worker(SIM_WORKER_CODE, { eval: true })`.
4. Calls `worker.unref()`.
5. Sets `handle` to `{ worker, loadedUrls: new Set(), loadedDeps: new Map(), pending: new Map(), retirin…`.
6. Calls `worker.on("message", (msg: { id: number; result: SimResult }) => { const resolve = hand…`.
7. Sets `failAll` to `(reason: string) => { if (this.activeWorker === handle) this.activeWorker = undefin…`.
8. Calls `worker.on("error", (err: unknown) => failAll(err instanceof Error ? err.message : Strin…`.
9. Calls `worker.on("exit", (code) => { this.workers.delete(handle); if (handle.pending.size > 0)…`.
10. Mutates state: this.activeWorker = handle.
11. Calls `this.workers.add(handle)`.
12. Returns `handle`.

<details>
<summary>Details & Provenance (`graph.ts:L1296-L1337`, status: explained)</summary>

- Raw return type: `SimWorkerHandle`
- Source span: `packages/studio/src/graph.ts:1296-1337` (offsets `52891..54733`, hash `fb7ae022afce`)

</details>

### `Simulator.simulate` (exported method)

- **Inputs:** `root: string`, `moduleName: string`, `body: { state?: unknown; event?: unknown; by?: unknow…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<SimResult>`

**Execution sequence:**
1. **If** `this.closing`:
   1. Returns `{ available: false, module: moduleName, error: "simulation worker closed" }`.
2. Stores as `genFile`: Calls `locateGenModule(root, moduleName)`.
3. **If** `!genFile`:
   1. Returns `{ available: false, module: moduleName }`.
4. **Runs protected scope** with failure handling:
   1. Stores as `{ hash, deps }`: Calls `computeGenModuleHash(genFile)`.
   2. Sets `url` to ``${pathToFileURL(genFile).href}?h=${hash}``.
   3. Stores as `graph`: Calls `this.cachedSpecGraphForModule(root, specDirOf(root), moduleName)`.
   4. Sets `uniqueEdges` to `new Map<string, GraphEdge>()`.
   5. **Loops (for-of)** over `const edge of graph?.edges ?? []`:
      1. **If** `!uniqueEdges.has(edge.name)`:
         1. Mutates state: Stores `edge.name` → `edge` in `uniqueEdges`.
   6. Stores as `handle`: Calls `this.getWorker(url, deps)`.
   7. Calls `handle.loadedUrls.add(url)`.
   8. **Loops (for-of)** over `const [file, fileHash] of deps`:
      1. Mutates state: Stores `file` → `fileHash` in `handle.loadedDeps`.
   9. Sets `id` to `++this.requestId`.
   10. Sets `raw` to `new Promise<SimResult>((resolve) => { let settled = false; const finish = (res: Sim…`.
   11. **If** `!raw.available`:
      1. Returns `{ ...raw, module: moduleName }`.
   12. Returns `{ ...raw, activeNode: resolveActiveNode(graph, raw.state) }`.
   **On failure** (`error (e)`):
      1. Returns `{ available: false, module: moduleName, error: (e as Error).message }`.

<details>
<summary>Details & Provenance (`graph.ts:L1339-L1397`, status: explained)</summary>

- Raw return type: `Promise<SimResult>`
- Source span: `packages/studio/src/graph.ts:1339-1397` (offsets `54737..57353`, hash `d57b5aba05f5`)

</details>
