# Module Specification: `parse.ts`

- **Source:** `packages/vibestack/src/parse.ts` (TypeScript, rev `2c0761dc0f68`)
- **Coverage:** 38 explained · 0 partial · 0 opaque (38 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Rule` | `key: string`, `story: string`, `line: number`, `prose: string`, `code: string`, `defs: string[]`, `locals: string[]` — *Intent: `defs` are the rule's top-level definitions and types; `locals` the names it binds inside a definition (`val x = …` in a body).* | `parse.ts:L9` |
| export interface | `Story` | `title: string`, `line: number`, `prose: string` — *Intent: A `##` heading: a story or another group of rules. Its prose is the text between the heading and its first rule.* | `parse.ts:L13` |
| export interface | `Import` | `module: string`, `alias?: string`, `star: boolean`, `names: string[]` — *Intent: One `import` of another spec: `import m.*` (star), `import m.x` (names), `import m as A` (alias), or `import m`, whose names are reached only as `m::x`.* | `parse.ts:L18` |
| export interface | `SpecReference` | `target: string`, `line: number` | `parse.ts:L19` |
| export interface | `Instance` | `name: string`, `type: string`, `line: number` — *Intent: A value of a kind's record type that a spec declares, `pure val holdRoute: Endpoint = …`: its name, the type as the spec writes it, and the line it starts on. Its lines are held back from the spec's own module (`Spec.held`).* | `parse.ts:L24` |
| interface | `SpecImport` | `target?: string`, `line: number`, `column: number`, `pathLine?: number`, `pathColumn?: number`, `pathLength?: number` | `parse.ts:L25` |
| export interface | `Spec` | `name: string`, `file: string`, `preamble: string`, `references: SpecReference[]`, `links: string[]`, `rules: Rule[]`, `stories: Story[]`, `imports: string[]`, `uses: Import[]`, `qnt: string`, `tangled: string`, `code: string`, `builtins: string[]`, `kinds: Import[]`, `instances: Instance[]`, `held: string` — *Intent: `tangled` is `qnt` before the list helpers were expanded, to map Quint's columns back. `code` is `qnt` as Quint reads it (`codeOf`): what decides a run of Quint on `qnt`, whatever its prose, comments and layout.* | `parse.ts:L31-L35` |

## Behaviors

### `heading` (exported function)

- **Author intent (jsdoc):** A rule's own heading, without its story.
- **Inputs:** `rule: Rule`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `rule.key.slice(rule.story.length + 3)`.

<details>
<summary>Details & Provenance (`parse.ts:L11`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/parse.ts:11-11` (offsets `580..657`, hash `62c5d793676c`)

</details>

### `isKind` (exported function)

- **Author intent (jsdoc):** Whether a spec is a kind: a library of record types and the rules their instances must meet, under kinds/ in the project or in std/, or std/machine.md, which says what a machine is to them. Quint evaluates a kind's rules on each instance (gen/kinds.ts); nothing translates one, so it may use Quint a spec may not: tuples, sets of records.
- **Inputs:** `spec: Pick<Spec, "name" | "file">`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `spec.name.startsWith("kinds__") || (isStd(spec.file) && (spec.name === "machine" || spec.…`.

<details>
<summary>Details & Provenance (`parse.ts:L41`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/parse.ts:41-41` (offsets `2782..2964`, hash `02899171fa6f`)

</details>

### `specIndex` (function)

- **Inputs:** `specs: Spec[]`
- **Contract (declared/inferred):** Returns `Map<string, Spec>`

**Execution sequence:**
1. Stores as `index`: Calls `specIndexCache.get(specs)`.
2. **If** `!index`:
   1. Mutates state: index = new Map(specs.map((s) => [s.name, s])).
   2. Mutates state: Stores `specs` → `index` in `specIndexCache`.
3. Returns `index`.

<details>
<summary>Details & Provenance (`parse.ts:L45-L52`, status: explained)</summary>

- Raw return type: `Map<string, Spec>`
- Source span: `packages/vibestack/src/parse.ts:45-52` (offsets `3137..3360`, hash `745623678671`)

</details>

### `modules` (exported function)

- **Author intent (jsdoc):** The Quint a spec's module reads, its own and that of each module it imports, by the name each has in gen/.
- **Inputs:** `spec: Spec`, `specs: Spec[]`, `into: Record<string, Input>`
- **Contract (declared/inferred):** Returns `Record<string, Input>`

**Execution sequence:**
1. Stores as `byName`: Calls `specIndex(specs)`.
2. Sets `add` to `(s: Spec) => { const file = `${s.name}.qnt`; if (Object.hasOwn(into, file)) return;…`.
3. Calls `add(spec)`.
4. Returns `into`.

<details>
<summary>Details & Provenance (`parse.ts:L54-L64`, status: explained)</summary>

- Raw return type: `Record<string, Input>`
- Source span: `packages/vibestack/src/parse.ts:54-64` (offsets `3475..3865`, hash `5a40817e4830`)

</details>

### `isStd` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `file.startsWith("std/")`.

<details>
<summary>Details & Provenance (`parse.ts:L68`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/parse.ts:68-68` (offsets `4007..4070`, hash `be3942147a34`)

</details>

### `located` (exported function)

- **Author intent (jsdoc):** Where a spec's file, or its proof file, is: in the project, or in the package for a spec from std/.
- **Inputs:** `root: string`, `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(isStd(file) ? PACKAGE : root, file)`.

<details>
<summary>Details & Provenance (`parse.ts:L70`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/parse.ts:70-70` (offsets `4178..4279`, hash `44d876b59b19`)

</details>

### `badSpecName` (exported function)

- **Author intent (jsdoc):** Why a name cannot name a spec, or undefined if it can.
- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!/^[a-z][A-Za-z0-9]*$/.test(name)`:
   1. Returns ``a spec's file name becomes a module name, so it must look like \`order.md\` or \`orderBo…`.

<details>
<summary>Details & Provenance (`parse.ts:L73-L75`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/parse.ts:73-75` (offsets `4343..4555`, hash `1ba79406bbaf`)

</details>

### `specName` (exported function)

- **Author intent (jsdoc):** The relative path gives a unique module name; a nested index names its directory.
- **Inputs:** `file: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `normalized`: Calls `file.replaceAll(path.sep, "/")`.
2. Sets `stripped` to `normalized.startsWith("std/") ? normalized.slice(4) : normalized.startsWith(`${spec…`.
3. Stores as `parts`: Calls `stripped.replace(/\.md$/, "").split("/")`.
4. **Loops (for-of)** over `const part of parts`:
   1. Stores as `bad`: Calls `badSpecName(part)`. *(callee intent: Why a name cannot name a spec, or undefined if it can.)*
   2. **If** `bad`:
      1. **Throws** `new Error(`${file}: ${bad}`)`.
5. **If** `parts.length > 1 && parts.at(-1) === "index"`:
   1. Calls `parts.pop()`.
6. Returns result of: Calls `parts.join("__")`.

<details>
<summary>Details & Provenance (`parse.ts:L78-L90`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/parse.ts:78-90` (offsets `4646..5229`, hash `747de225fff1`)

</details>

### `parseSpec` (exported function)

- **Author intent (jsdoc):** A spec is Markdown. `##` starts a story (or any grouping), `###` starts a rule, and the ```quint blocks under a rule are its formal half. Tangling keeps every line on its own line number, so Quint errors point into the Markdown file. A fence of any other kind is prose; scan.ts reads the fences.
- **Inputs:** `root: string`, `file: string`, `text: any`, `specDir: string`
- **Contract (declared/inferred):** Returns `Spec`

**Execution sequence:**
1. Returns result of: Calls `parseSpecInternal(root, file, text, specDir, false)`.

<details>
<summary>Details & Provenance (`parse.ts:L98-L100`, status: explained)</summary>

- Raw return type: `Spec`
- Source span: `packages/vibestack/src/parse.ts:98-100` (offsets `5547..5743`, hash `7820597cbefa`)

</details>

### `parseSpecInternal` (function)

- **Inputs:** `root: string`, `file: string`, `text: any`, `specDir: string`, `deferFinish: boolean`
- **Contract (declared/inferred):** Returns `Spec`

**Execution sequence:**
1. Stores as `name`: Calls `specName(file, specDir)`. *(callee intent: The relative path gives a unique module name; a nested index names its directory.)*
2. Sets `rules` to `[]`.
3. Sets `stories` to `[]`.
4. Sets `storyByTitle` to `new Map<string, Story>()`.
5. Sets `ruleKeys` to `new Set<string>()`.
6. Sets `qnt` to `[]`.
7. Sets `written` to `[]`.
8. Sets `references` to `[]`.
9. Sets `preamble` to `""`.
10. Sets `story` to `undefined`.
11. Sets `rule` to `undefined`.
12. Sets `quint` to `false`.
13. Sets `block` to `""`.
14. Sets `depth` to `0`.
15. Sets `declare` to `(text: string, r: Rule, mask: Uint8Array) => { let at = 0; let top: number | undefi…`.
16. Calls `scanSpec(plainText(file, text)).forEach(({ text, kind }, i) => { if (!story && !rule &&…`.
17. **If** `quint`:
   1. Stores as `scanned`: Calls `scan(block)`. *(callee intent: Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.)*
   2. **If** `scanned.mode`:
      1. **Throws** `new Error(`${file}: a quint block is never closed, and a comment or string in i…`.
   3. Calls `declare(block, rule!, scanned.mask)`.
18. Stores as `tangled`: Calls `qnt.join("\n")`.
19. Stores as `scannedTangled`: Calls `scan(tangled)`. *(callee intent: Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.)*
20. **Loops (for-of)** over `const m of tangled.matchAll(/\bstd_/g)`:
   1. **If** `scannedTangled.mask[m.index] & SCAN_CODE`:
      1. Sets `line` to `1`.
      2. **Loops (for)** over `let j = tangled.indexOf("\n"); j >= 0 && j < m.index; j = tangled.indexOf("\n", j +…`:
         1. Mutates state: Increments `line`.
      3. **Throws** `new Error(`${file}:${line}: a name beginning std_ is reserved for generated col…`.
21. **Runs protected scope** with failure handling:
   1. Stores as `sources`: Calls `importsOf(tangled, scannedTangled)`. *(callee intent: Imports keep their positions even when whitespace or comments split the declaration.)*
   2. Sets `spec` to `{ name, file, preamble, references, links: [], rules, stories, imports: sources.map…`.
   3. **If** `!deferFinish`:
      1. Calls `finish(spec, tangled)`. *(callee intent: Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.)*
   4. Mutates state: Stores `spec` → `sources` in `importSources`.
   5. Mutates state: Stores `spec` → `written` in `quintLines`.
   6. Returns `spec`.
   **On failure** (`error (e)`):
      1. **Throws** `new Error(`${file}:${(e as Error).message}`, { cause: e })`.

<details>
<summary>Details & Provenance (`parse.ts:L102-L212`, status: explained)</summary>

- Raw return type: `Spec`
- Source span: `packages/vibestack/src/parse.ts:102-212` (offsets `5745..11606`, hash `09339486b70b`)

</details>

### `finish` (function)

- **Author intent (jsdoc):** Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.
- **Inputs:** `spec: Spec`, `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `expanded`: Calls `expandBuiltins(expandListHelpers(text), spec.name)`. *(callee intent: Expand total collection operations without moving the source lines.)*
2. Mutates state: spec.qnt = expanded.text + "\n}\n".
3. Mutates state: spec.builtins = expanded.names.
4. Mutates state: spec.code = codeOf(spec.qnt).

<details>
<summary>Details & Provenance (`parse.ts:L215-L220`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/parse.ts:215-220` (offsets `11731..11951`, hash `d0b9b4cbc451`)

</details>

### `scan` (function)

- **Author intent (jsdoc):** Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`

**Execution sequence:**
1. Sets `mask` to `new Uint8Array(text.length)`.
2. Sets `strings` to `new Set<number>()`.
3. Sets `mode` to `""`.
4. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `ch` to `text[i]`.
   2. **If** `mode === "" && ch === '"'`:
      1. Calls `strings.add(i)`.
      2. Mutates state: mask[i] = SCAN_QUOTED.
      3. Mutates state: mode = '"'.
      **Otherwise:**
         1. **If** `mode === "" && (ch === "/" && text[i + 1] === "/")`:
            1. Mutates state: mask[i] = mask[i + 1] = SCAN_COMMENT.
            2. Mutates state: Increments `i`.
            3. Mutates state: mode = "//".
            **Otherwise:**
               1. **If** `mode === "" && (ch === "/" && text[i + 1] === "*")`:
                  1. Mutates state: mask[i] = mask[i + 1] = SCAN_COMMENT.
                  2. Mutates state: Increments `i`.
                  3. Mutates state: mode = "/*".
                  **Otherwise:**
                     1. **If** `mode === ""`:
                        1. Mutates state: mask[i] = SCAN_CODE.
                        **Otherwise:**
                           1. **If** `mode === '"'`:
                              1. Mutates state: mask[i] = SCAN_QUOTED.
                              2. **If** `ch === '"'`:
                                 1. Mutates state: mode = "".
                              **Otherwise:**
                                 1. **If** `mode === "//" && ch === "\n"`:
                                    1. Mutates state: mode = "".
                                    **Otherwise:**
                                       1. **If** `mode === "//"`:
                                          1. Mutates state: mask[i] = SCAN_COMMENT.
                                          **Otherwise:**
                                             1. **If** `mode === "/*" && (ch === "*" && text[i + 1] === "/")`:
                                                1. Mutates state: mask[i] = mask[i + 1] = SCAN_COMMENT.
                                                2. Mutates state: Increments `i`.
                                                3. Mutates state: mode = "".
                                                **Otherwise:**
                                                   1. **If** `mode === "/*"`:
                                                      1. Mutates state: mask[i] = SCAN_COMMENT.
5. Returns `{ mask, strings, mode: mode === "//" ? "" : mode }`.

<details>
<summary>Details & Provenance (`parse.ts:L230-L247`, status: explained)</summary>

- Raw return type: `{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`
- Source span: `packages/vibestack/src/parse.ts:230-247` (offsets `12274..13383`, hash `daf082dc0c62`)

</details>

### `codeOf` (exported function)

- **Author intent (jsdoc):** Quint as Quint reads it: every comment it skips, prose included, and every run of space outside a string, as one space, so that prose, comments and layout leave it the same; strings whole, and a `///` doc comment, which Quint reads.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `parts` to `[]`.
2. Sets `runStart` to `-1`.
3. Sets `gap` to `false`.
4. Sets `mode` to `""`.
5. Sets `doc` to `false`.
6. Sets `emit` to `(i: number, keep: boolean) => { if (keep) { if (runStart < 0) { if (gap && parts.le…`.
7. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Stores as `c`: Calls `text.charCodeAt(i)`.
   2. **If** `mode === ""`:
      1. **If** `c === 34`:
         1. Mutates state: mode = '"'.
         2. Calls `emit(i, true)`.
         **Otherwise:**
            1. **If** `c === 47 && text.charCodeAt(i + 1) === 47`:
               1. Mutates state: doc = text.charCodeAt(i + 2) === 47.
               2. Mutates state: mode = "//".
               3. Calls `emit(i, doc)`.
               4. Calls `emit(i + 1, doc)`.
               5. Mutates state: Increments `i`.
               **Otherwise:**
                  1. **If** `c === 47 && text.charCodeAt(i + 1) === 42`:
                     1. Mutates state: doc = false.
                     2. Mutates state: mode = "/*".
                     3. Calls `emit(i, false)`.
                     4. Calls `emit(i + 1, false)`.
                     5. Mutates state: Increments `i`.
                     **Otherwise:**
                        1. Sets `space` to `c === 32 || (c >= 9 && c <= 13) || (c > 127 && /\s/.test(text[i]))`.
                        2. Calls `emit(i, !space)`.
      **Otherwise:**
         1. **If** `mode === '"'`:
            1. Calls `emit(i, true)`.
            2. **If** `c === 34`:
               1. Mutates state: mode = "".
            **Otherwise:**
               1. **If** `mode === "//"`:
                  1. **If** `c === 10`:
                     1. Mutates state: mode = "".
                     2. Calls `emit(i, false)`.
                     **Otherwise:**
                        1. Calls `emit(i, doc)`.
                  **Otherwise:**
                     1. **If** `c === 42 && text.charCodeAt(i + 1) === 47`:
                        1. Mutates state: mode = "".
                        2. Calls `emit(i, false)`.
                        3. Calls `emit(i + 1, false)`.
                        4. Mutates state: Increments `i`.
                        **Otherwise:**
                           1. Calls `emit(i, false)`.
8. **If** `runStart >= 0`:
   1. Calls `parts.push(text.slice(runStart))`.
9. Returns result of: Calls `parts.join("")`.

<details>
<summary>Details & Provenance (`parse.ts:L253-L317`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/parse.ts:253-317` (offsets `13632..15291`, hash `7caadfaceae6`)

</details>

### `importsOf` (function)

- **Author intent (jsdoc):** Imports keep their positions even when whitespace or comments split the declaration.
- **Inputs:** `text: string`, `scanned: { mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`
- **Contract (declared/inferred):** Returns `SpecImport[]`

**Execution sequence:**
1. Sets `{ mask, strings }` to `scanned`.
2. Sets `tokens` to `[]`.
3. Sets `word` to `/[A-Za-z_]\w*|[.*]/y`.
4. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. **If** `strings.has(i)`:
      1. Sets `end` to `i + 1`.
      2. **Loops (while)** over `end < text.length && (mask[end] & SCAN_QUOTED)`:
         1. Mutates state: Increments `end`.
      3. Calls `tokens.push({ text: text.slice(i, end), index: i })`.
      4. Mutates state: i = end - 1.
      **Otherwise:**
         1. **If** `mask[i] & SCAN_CODE`:
            1. Mutates state: word.lastIndex = i.
            2. Stores as `token`: Calls `word.exec(text)`.
            3. **If** `token`:
               1. Calls `tokens.push({ text: token[0], index: i })`.
               2. Mutates state: i += token[0].length - 1.
5. Sets `posLine` to `1`.
6. Sets `posOffset` to `0`.
7. Sets `lineStart` to `0`.
8. Sets `position` to `(offset: number) => { if (offset < posOffset) { posLine = 1; posOffset = 0; lineSta…`.
9. Returns result of: Calls `tokens.flatMap((token, i): SpecImport[] => { if (token.text !== "import" || !(mask[toke…`.

<details>
<summary>Details & Provenance (`parse.ts:L320-L367`, status: explained)</summary>

- Raw return type: `SpecImport[]`
- Source span: `packages/vibestack/src/parse.ts:320-367` (offsets `15385..17454`, hash `9666aec819dc`)

</details>

### `LIST_HELPER_NAMES` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `LIST_HELPER_NAMES`: Calls `Object.keys(LIST_HELPERS).join("|")`.

<details>
<summary>Details & Provenance (`parse.ts:L369`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/parse.ts:369-369` (offsets `17456..17518`, hash `72cc13f7f6df`)

</details>

### `expandListHelpers` (exported function)

- **Author intent (jsdoc):** Rewrite `xs.every(x => e)`, `.some`, `.listMap` and `.includes(v)` into Quint's built-in `foldl`, in place and without moving a line (see LIST_HELPERS in gen/print.ts for why). Strings and comments are left alone.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!HAS_LIST_HELPER.test(text)`:
   1. Returns `text`.
2. Stores as `{ mask }`: Calls `scan(text)`. *(callee intent: Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.)*
3. Sets `count` to `0`.
4. Sets `breaks` to `(s: string) => s.replace(/[^\n]/g, "")`.
5. Sets `expand` to `(from: number, to: number): string => { let out = ""; let at = from; let pos = from…`.
6. Returns result of: Calls `expand(0, text.length)`.

<details>
<summary>Details & Provenance (`parse.ts:L379-L415`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/parse.ts:379-415` (offsets `17977..19716`, hash `732d8375d5eb`)

</details>

### `originalColumn` (exported function)

- **Author intent (jsdoc):** Where a column Quint reports on an expanded line of `qnt` lies on the line as tangled: the same column before the first rewrite, shifted after the last, and undefined inside a rewrite, where no column of the original matches.
- **Inputs:** `tangled: string`, `qnt: string`, `line: number`, `col: number`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Sets `was` to `tangled.split("\n")[line] ?? ""`.
2. Sets `is` to `qnt.split("\n")[line] ?? ""`.
3. **If** `was === is`:
   1. Returns `col`.
4. Sets `head` to `0`.
5. **Loops (while)** over `head < was.length && head < is.length && was[head] === is[h…`:
   1. Mutates state: Increments `head`.
6. **If** `col < head`:
   1. Returns `col`.
7. Sets `tail` to `0`.
8. **Loops (while)** over `tail < was.length - head && tail < is.length - head && was[…`:
   1. Mutates state: Increments `tail`.
9. Returns `col >= is.length - tail ? col - (is.length - was.length) : undefined`.

<details>
<summary>Details & Provenance (`parse.ts:L421-L431`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/parse.ts:421-431` (offsets `19958..20540`, hash `0a6a18755576`)

</details>

### `bareQuint` (exported function)

- **Author intent (jsdoc):** Quint with every string and comment blanked out, line breaks kept.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `{ mask }`: Calls `scan(text)`. *(callee intent: Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.)*
2. Sets `out` to `[]`.
3. Sets `start` to `0`.
4. Sets `inCode` to `false`.
5. **Loops (for)** over `let i = 0; i < text.length; i++`:
   1. Sets `keep` to `(mask[i] & SCAN_CODE) !== 0 || text.charCodeAt(i) === 10`.
   2. **If** `keep !== inCode`:
      1. **If** `i > start`:
         1. Calls `out.push(inCode ? text.slice(start, i) : " ".repeat(i - start))`.
      2. Mutates state: start = i.
      3. Mutates state: inCode = keep.
6. **If** `text.length > start`:
   1. Calls `out.push(inCode ? text.slice(start) : " ".repeat(text.length - start))`.
7. Returns result of: Calls `out.join("")`.

<details>
<summary>Details & Provenance (`parse.ts:L434-L449`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/parse.ts:434-449` (offsets `20616..21161`, hash `652818ff2cf5`)

</details>

### `expandBuiltins` (exported function)

- **Author intent (jsdoc):** Expand total collection operations without moving the source lines.
- **Inputs:** `text: string`, `module: string`
- **Contract (declared/inferred):** Returns `{ text: string; names: string[]; }`

**Execution sequence:**
1. **If** `!HAS_BUILTIN.test(text)`:
   1. Returns `{ text, names: [] }`.
2. Stores as `{ mask }`: Calls `scan(text)`. *(callee intent: Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.)*
3. Sets `used` to `new Set<string>()`.
4. Stores as `renamed`: Calls `text.replace(/\.(\w+)\s*\(/g, (call, name: string, at: number) => ((mask[at] & SCAN_COD…`.
5. Returns `{ text: renamed + [...used].map((n) => `\npure def std_${n}_${module}${BUILTINS[n]}`).joi…`.

<details>
<summary>Details & Provenance (`parse.ts:L452-L458`, status: explained)</summary>

- Raw return type: `{ text: string; names: string[]; }`
- Source span: `packages/vibestack/src/parse.ts:452-458` (offsets `21238..21816`, hash `86bdef4a4fa2`)

</details>

### `specFiles` (exported function)

- **Author intent (jsdoc):** All Markdown sources under spec/, without reading unfinished contents.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `{ spec: specConfig }`: Calls `loadConfig(root)`.
2. Stores as `dir`: Calls `path.join(root, specConfig.dir)`.
3. Sets `files` to `[]`.
4. Sets `walk` to `(folder: string) => { for (const entry of fs.readdirSync(folder, { withFileTypes: t…`.
5. **If** `fs.existsSync(dir)`:
   1. **If** `fs.lstatSync(dir).isSymbolicLink()`:
      1. **Throws** `new Error(`${specConfig.dir}/: the spec directory cannot be a symbolic link`)`.
   2. Calls `walk(dir)`.
6. Returns `files`.

<details>
<summary>Details & Provenance (`parse.ts:L461-L480`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/parse.ts:461-480` (offsets `21896..22849`, hash `5fd8568e5cfa`)

</details>

### `readSpecs` (exported function)

- **Author intent (jsdoc):** Every spec after its imports; text snapshots also support Studio's unpublished changes.
- **Inputs:** `root: string`, `texts?: Record<string, string>`, `ownerName?: string`
- **Contract (declared/inferred):** Returns `Spec[]`

**Execution sequence:**
1. Stores as `{ spec: specConfig }`: Calls `loadConfig(root)`.
2. Sets `specDir` to `specConfig.dir`.
3. Sets `files` to `texts ? Object.keys(texts).filter((file) => !isExcludedSpecPath(file, specConfig)).…`.
4. Sets `available` to `new Set(files)`.
5. **If** `!files.length`:
   1. **Throws** `new Error(`there are no specs: ${path.join(root, specDir)} holds no .md file`)`.
6. Sets `all` to `[]`.
7. Sets `byFile` to `new Map<string, Spec>()`.
8. Sets `byName` to `new Map<string, Spec>()`.
9. Sets `add` to `(spec: Spec) => { if (spec.name === "machine" && !isStd(spec.file)) throw new Error…`.
10. **Loops (for-of)** over `const file of files`:
   1. **If** `ownerName === undefined || file.startsWith(`${specDir}/${ownerName}/`)`:
      1. Calls `add(parseSpecInternal(root, file, texts?.[file], specDir, true))`.
11. **If** `!all.length`:
   1. **Throws** `new Error(`${ownerName}: no specs under ${specDir}/${ownerName}/`)`.
12. Stores as `roots`: Calls `all.slice()`.
13. Sets `resolveTarget` to `(spec: Spec, target: string, line: number, library: boolean, allowExcluded: boolean…`.
14. **Loops (for-of)** over `const spec of all`:
   1. Sets `replacements` to `[]`.
   2. Sets `imports` to `importSources.get(spec) ?? []`.
   3. Mutates state: spec.uses = imports.map((imported) => { if (!imported.target) throw new….
   4. Stores as `lines`: Calls `spec.tangled.split("\n")`.
   5. **Loops (for-of)** over `const { line, column, length, value… of replacements.sort((a, b) => b.line - a.line || b.…`:
      1. Mutates state: lines[line - 1] = lines[line - 1].slice(0, column) + value + lines[line - 1].….
   6. Stores as `held`: Calls `lines.map(() => "")`.
   7. Sets `hold` to `(from: number, to: number) => { for (let i = from; i <= to; i++) { held[i] = lines[…`.
   8. **If** `!isKind(spec)`:
      1. Stores as `kinds`: Calls `spec.uses.filter((use) => isKind(byName.get(use.module)!))`.
      2. Sets `typed` to `new Map(kinds.flatMap((use) => [...bareQuint(byName.get(use.module)!.tangled).match…`.
      3. **Loops (for-of)** over `const [at, use] of spec.uses.entries()`:
         1. **If** `kinds.includes(use)`:
            1. Calls `hold(imports[at].line - 1, (imports[at].pathLine ?? imports[at].line) - 1)`.
      4. Sets `quint` to `quintLines.get(spec) ?? []`.
      5. Sets `starts` to `(i: number) => (quint[i] ? lines[i].match(/^(\s*)(?:pure\s+)?(?:def|val|type|const|…`.
      6. **Loops (for)** over `let i = 0; i < lines.length; i++`:
         1. Stores as `start`: Calls `starts(i)`.
         2. **If** `!start || !/^\s*pure\s+val\s/.test(lines[i]) || !typed.has(start[3])`:
            1. **[Opaque expression]** `continue;` (`parse.ts:L561`).
         3. Sets `end` to `i`.
         4. **Loops (while)** over `quint[end + 1] && !((starts(end + 1)?.[1].length ?? Infinit…`:
            1. Mutates state: Increments `end`.
         5. Calls `spec.instances.push({ name: start[2], type: start[3], line: i + 1 })`.
         6. Calls `hold(i, end)`.
         7. Mutates state: i = end.
      7. Mutates state: spec.kinds = kinds.
      8. Mutates state: spec.uses = spec.uses.filter((use) => !kinds.includes(use)).
      9. Mutates state: spec.held = held.join("\n").
   9. Mutates state: spec.imports = spec.uses.map((i) => i.module).
   10. **Runs protected scope** with failure handling:
      1. Calls `finish(spec, replacements.length || spec.kinds.length ? lines.join("\n") : spec.tangled)`. *(callee intent: Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.)*
      **On failure** (`error (e)`):
         1. **Throws** `new Error(`${spec.file}:${(e as Error).message}`, { cause: e })`.
   11. Mutates state: spec.links = [...new Set(spec.references.flatMap(({ target, line }) => {….
15. Sets `ordered` to `[]`.
16. Sets `visited` to `new Set<Spec>()`.
17. Sets `trail` to `[]`.
18. Sets `inTrail` to `new Set<string>()`.
19. Sets `visit` to `(spec: Spec) => { if (visited.has(spec)) return; if (inTrail.has(spec.name)) throw …`.
20. Calls `roots.forEach(visit)`.
21. Sets `ownersAndImports` to `ordered.length`.
22. Calls `all.slice(roots.length).forEach(visit)`.
23. Returns `ownerName === undefined ? ordered : ordered.slice(0, ownersAndImports)`.

<details>
<summary>Details & Provenance (`parse.ts:L483-L602`, status: explained)</summary>

- Raw return type: `Spec[]`
- Source span: `packages/vibestack/src/parse.ts:483-602` (offsets `22946..30993`, hash `6440bae2d954`)

</details>
