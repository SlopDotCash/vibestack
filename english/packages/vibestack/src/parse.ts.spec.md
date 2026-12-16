# parse.ts

*Source: [packages/vibestack/src/parse.ts](../../../../packages/vibestack/src/parse.ts) · TypeScript · rev `2c0761dc0f68`*

## Types & Contracts

- **`Rule`** *(interface)* — `defs` are the rule's top-level definitions and types; `locals` the names it binds inside a definition (`val x = …` in a body). (`key: string`, `story: string`, `line: number`, `prose: string`, `code: string`, `defs: string[]`, `locals: string[]`) · [parse.ts:9](../../../../packages/vibestack/src/parse.ts#L9)
- **`Story`** *(interface)* — A `##` heading: a story or another group of rules. Its prose is the text between the heading and its first rule. (`title: string`, `line: number`, `prose: string`) · [parse.ts:13](../../../../packages/vibestack/src/parse.ts#L13)
- **`Import`** *(interface)* — One `import` of another spec: `import m.*` (star), `import m.x` (names), `import m as A` (alias), or `import m`, whose names are reached only as `m::x`. (`module: string`, `alias?: string`, `star: boolean`, `names: string[]`) · [parse.ts:18](../../../../packages/vibestack/src/parse.ts#L18)
- **`SpecReference`** *(interface)* — `target: string`, `line: number` · [parse.ts:19](../../../../packages/vibestack/src/parse.ts#L19)
- **`Instance`** *(interface)* — A value of a kind's record type that a spec declares, `pure val holdRoute: Endpoint = …`: its name, the type as the spec writes it, and the line it starts on. Its lines are held back from the spec's own module (`Spec.held`). (`name: string`, `type: string`, `line: number`) · [parse.ts:24](../../../../packages/vibestack/src/parse.ts#L24)
- **`SpecImport`** *(interface)* — `target?: string`, `line: number`, `column: number`, `pathLine?: number`, `pathColumn?: number`, `pathLength?: number` · [parse.ts:25](../../../../packages/vibestack/src/parse.ts#L25)
- **`Spec`** *(interface)* — `tangled` is `qnt` before the list helpers were expanded, to map Quint's columns back. `code` is `qnt` as Quint reads it (`codeOf`): what decides a run of Quint on `qnt`, whatever its prose, comments and layout. (`name: string`, `file: string`, `preamble: string`, `references: SpecReference[]`, `links: string[]`, `rules: Rule[]`, `stories: Story[]`, `imports: string[]`, `uses: Import[]`, `qnt: string`, `tangled: string`, `code: string`, `builtins: string[]`, `kinds: Import[]`, `instances: Instance[]`, `held: string`) · [parse.ts:31–35](../../../../packages/vibestack/src/parse.ts#L31-L35)

## Behavior

### `heading(rule)`

A rule's own heading, without its story.

*Takes `rule` (`Rule`); returns `string`.*

Returns the result of `rule.key.slice(rule.story.length + 3)`.

*Source: [parse.ts:11](../../../../packages/vibestack/src/parse.ts#L11)*

### `isKind(spec)`

Whether a spec is a kind: a library of record types and the rules their instances must meet, under kinds/ in the project or in std/, or std/machine.md, which says what a machine is to them. Quint evaluates a kind's rules on each instance (gen/kinds.ts); nothing translates one, so it may use Quint a spec may not: tuples, sets of records.

*Takes `spec` (`Pick<Spec, "name" | "file">`); returns `boolean`.*

Returns `spec.name.startsWith("kinds__") || (isStd(spec.file) && (spec.name === "machine" || spec.…`.

*Source: [parse.ts:41](../../../../packages/vibestack/src/parse.ts#L41)*

### `specIndex(specs)`

*Takes `specs` (`Spec[]`); returns `Map<string, Spec>`.*

- Calls `specIndexCache.get(specs)` (as `index`).
- **If** `index` is missing or false:
  - Updates `index = new Map(specs.map((s) => [s.name, s]))`.
  - Saves `specs` in `specIndexCache`.
- Returns `index`.

*Source: [parse.ts:45–52](../../../../packages/vibestack/src/parse.ts#L45-L52)*

### `modules(spec, specs, into?)`

The Quint a spec's module reads, its own and that of each module it imports, by the name each has in gen/.

*Takes `spec` (`Spec`), `specs` (`Spec[]`), and optional `into` (`Record<string, Input>`); returns `Record<string, Input>`.*

Calls `specIndex(specs)` (as `byName`), sets `add` to `(s: Spec) => { const file = `${s.name}.qnt`; if (Object.hasOwn(into, file)) return;…`, calls `add(spec)`, and returns `into`.

*Source: [parse.ts:54–64](../../../../packages/vibestack/src/parse.ts#L54-L64)*

### `isStd(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `file.startsWith("std/")`.

*Source: [parse.ts:68](../../../../packages/vibestack/src/parse.ts#L68)*

### `located(root, file)`

Where a spec's file, or its proof file, is: in the project, or in the package for a spec from std/.

*Takes `root` (`string`) and `file` (`string`).*

Returns the result of `path.join(isStd(file) ? PACKAGE : root, file)`.

*Source: [parse.ts:70](../../../../packages/vibestack/src/parse.ts#L70)*

### `badSpecName(name)`

Why a name cannot name a spec, or undefined if it can.

*Takes `name` (`string`); returns `string | undefined`.*

Returns ``a spec's file name becomes a module name, so it must look like \`order.md\` or \`orderBo…` if `!/^[a-z][A-Za-z0-9]*$/.test(name)`.

*Source: [parse.ts:73–75](../../../../packages/vibestack/src/parse.ts#L73-L75)*

### `specName(file, specDir?)`

The relative path gives a unique module name; a nested index names its directory.

*Takes `file` (`string`) and optional `specDir` (`string`); returns `string`.*

- Calls `file.replaceAll(path.sep, "/")` (as `normalized`).
- Sets `stripped` to `normalized.slice(4)` when `normalized` starts with `"std/"`, otherwise `normalized.startsWith(`${spec…`.
- Calls `stripped.replace(/\.md$/, "").split("/")` (as `parts`).
- **For each `part` in `parts`:**
  - Calls `badSpecName(part)` — Why a name cannot name a spec, or undefined if it can. (as `bad`).
  - Throws `Error` (``${file}: ${bad}``) if `bad`.
- If `parts.length` exceeds `1` and `parts.at(-1)` is "index", calls `parts.pop()`.
- Returns the result of `parts.join("__")`.

*Source: [parse.ts:78–90](../../../../packages/vibestack/src/parse.ts#L78-L90)*

### `parseSpec(root, file, text?, specDir?)`

A spec is Markdown. `##` starts a story (or any grouping), `###` starts a rule, and the ```quint blocks under a rule are its formal half. Tangling keeps every line on its own line number, so Quint errors point into the Markdown file. A fence of any other kind is prose; scan.ts reads the fences.

*Takes `root` (`string`), `file` (`string`), optional `text`, and optional `specDir` (`string`); returns `Spec`.*

Returns the result of `parseSpecInternal(root, file, text, specDir, false)`.

*Source: [parse.ts:98–100](../../../../packages/vibestack/src/parse.ts#L98-L100)*

### `parseSpecInternal(root, file, text?, specDir?, deferFinish?)`

*Takes `root` (`string`), `file` (`string`), optional `text`, optional `specDir` (`string`), and optional `deferFinish` (`boolean`); returns `Spec`.*

- Calls `specName(file, specDir)` — The relative path gives a unique module name; a nested index names its directory. (as `name`).
- Sets `rules` to `[]`.
- Sets `stories` to `[]`.
- Sets `storyByTitle` to `new Map<string, Story>()`.
- Sets `ruleKeys` to `new Set<string>()`.
- Sets `qnt` to `[]`.
- Sets `written` to `[]`.
- Sets `references` to `[]`.
- Sets `preamble` to `""`.
- Sets `story` to `undefined`.
- Sets `rule` to `undefined`.
- Sets `quint` to `false`.
- Sets `block` to `""`.
- Sets `depth` to `0`.
- Sets `declare` to `(text: string, r: Rule, mask: Uint8Array) => { let at = 0; let top: number | undefi…`.
- Calls `scanSpec(plainText(file, text)).forEach(({ text, kind }, i) => { if (!story && !rule &&…`.
- **If** `quint`:
  - Calls `scan(block)` — Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes. (as `scanned`).
  - Throws `Error` if `scanned.mode`.
  - Calls `declare(block, rule!, scanned.mask)`.
- Calls `qnt.join("\n")` (as `tangled`).
- Calls `scan(tangled)` — Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes. (as `scannedTangled`).
- **For each `m` in `tangled.matchAll(/\bstd_/g)`:**
  - **If** `scannedTangled.mask[m.index] & SCAN_CODE`:
    - Sets `line` to `1`.
    - **For let j = tangled.indexOf("\n"); j >= 0 && j < m.index; j = tangled.indexOf("\n", j +…:**
      - Increments `line`.
    - Throws `Error`.
- **Tries the following:**
  - Calls `importsOf(tangled, scannedTangled)` — Imports keep their positions even when whitespace or comments split the declaration. (as `sources`).
  - Sets `spec` to `{ name, file, preamble, references, links: [], rules, stories, imports: sources.map…`.
  - If `deferFinish` is missing or false, calls `finish(spec, tangled)` — Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code..
  - Saves `spec` in `importSources`.
  - Saves `spec` in `quintLines`.
  - Returns `spec`.
  **If `error (e)` occurs:**
    - Throws `Error`.

*Source: [parse.ts:102–212](../../../../packages/vibestack/src/parse.ts#L102-L212)*

### `finish(spec, text)`

Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.

*Takes `spec` (`Spec`) and `text` (`string`).*

Calls `expandBuiltins(expandListHelpers(text), spec.name)` — Expand total collection operations without moving the source lines. (as `expanded`), updates `spec.qnt = expanded.text + "\n}\n"`, updates `spec.builtins = expanded.names`, and updates `spec.code = codeOf(spec.qnt)`.

*Source: [parse.ts:215–220](../../../../packages/vibestack/src/parse.ts#L215-L220)*

### `scan(text)`

Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.

*Takes `text` (`string`); returns `{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`.*

- Sets `mask` to `new Uint8Array(text.length)`.
- Sets `strings` to `new Set<number>()`.
- Sets `mode` to `""`.
- **For let i = 0; i < text.length; i++:**
  - Sets `ch` to `text[i]`.
  - **If** `mode` is "" and `ch` is '"':
    - Calls `strings.add(i)`.
    - Updates `mask[i] = SCAN_QUOTED`.
    - Updates `mode = '"'`.
  - **Otherwise:**
    - **If** `mode` is "" and `ch` is "/" and `text[i + 1]` is "/":
      - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
      - Increments `i`.
      - Updates `mode = "//"`.
    - **Otherwise:**
      - **If** `mode` is "" and `ch` is "/" and `text[i + 1]` is "*":
        - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
        - Increments `i`.
        - Updates `mode = "/*"`.
      - **Otherwise:**
        - **If** `mode` is "":
          - Updates `mask[i] = SCAN_CODE`.
        - **Otherwise:**
          - **If** `mode` is '"':
            - Updates `mask[i] = SCAN_QUOTED`.
            - If `ch` is '"', updates `mode = ""`.
          - **Otherwise:**
            - **If** `mode` is "//" and `ch` is "\n":
              - Updates `mode = ""`.
            - **Otherwise:**
              - **If** `mode` is "//":
                - Updates `mask[i] = SCAN_COMMENT`.
              - **Otherwise:**
                - **If** `mode` is "/*" and `ch` is "*" and `text[i + 1]` is "/":
                  - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
                  - Increments `i`.
                  - Updates `mode = ""`.
                - **Otherwise:**
                  - If `mode` is "/*", updates `mask[i] = SCAN_COMMENT`.
- Returns `{ mask, strings, mode: mode === "//" ? "" : mode }`.

*Source: [parse.ts:230–247](../../../../packages/vibestack/src/parse.ts#L230-L247)*

### `codeOf(text)`

Quint as Quint reads it: every comment it skips, prose included, and every run of space outside a string, as one space, so that prose, comments and layout leave it the same; strings whole, and a `///` doc comment, which Quint reads.

*Takes `text` (`string`); returns `string`.*

- Sets `parts` to `[]`.
- Sets `runStart` to `-1`.
- Sets `gap` to `false`.
- Sets `mode` to `""`.
- Sets `doc` to `false`.
- Sets `emit` to `(i: number, keep: boolean) => { if (keep) { if (runStart < 0) { if (gap && parts.le…`.
- **For let i = 0; i < text.length; i++:**
  - Calls `text.charCodeAt(i)` (as `c`).
  - **If** `mode` is "":
    - **If** `c` is `34`:
      - Updates `mode = '"'`.
      - Calls `emit(i, true)`.
    - **Otherwise:**
      - **If** `c` is `47` and `text.charCodeAt(i + 1)` is `47`:
        - Updates `doc = text.charCodeAt(i + 2) === 47`.
        - Updates `mode = "//"`.
        - Calls `emit(i, doc)`.
        - Calls `emit(i + 1, doc)`.
        - Increments `i`.
      - **Otherwise:**
        - **If** `c` is `47` and `text.charCodeAt(i + 1)` is `42`:
          - Updates `doc = false`.
          - Updates `mode = "/*"`.
          - Calls `emit(i, false)`.
          - Calls `emit(i + 1, false)`.
          - Increments `i`.
        - **Otherwise:**
          - Sets `space` to `c === 32 || (c >= 9 && c <= 13) || (c > 127 && /\s/.test(text[i]))`.
          - Calls `emit(i, !space)`.
  - **Otherwise:**
    - **If** `mode` is '"':
      - Calls `emit(i, true)`.
      - If `c` is `34`, updates `mode = ""`.
    - **Otherwise:**
      - **If** `mode` is "//":
        - **If** `c` is `10`:
          - Updates `mode = ""`.
          - Calls `emit(i, false)`.
        - **Otherwise:**
          - Calls `emit(i, doc)`.
      - **Otherwise:**
        - **If** `c` is `42` and `text.charCodeAt(i + 1)` is `47`:
          - Updates `mode = ""`.
          - Calls `emit(i, false)`.
          - Calls `emit(i + 1, false)`.
          - Increments `i`.
        - **Otherwise:**
          - Calls `emit(i, false)`.
- If `runStart` is at least `0`, appends `text.slice(runStart)` to `parts`.
- Returns the result of `parts.join("")`.

*Source: [parse.ts:253–317](../../../../packages/vibestack/src/parse.ts#L253-L317)*

### `importsOf(text, scanned?)`

Imports keep their positions even when whitespace or comments split the declaration.

*Takes `text` (`string`) and optional `scanned` (`{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`); returns `SpecImport[]`.*

- Sets `{ mask, strings }` to `scanned`.
- Sets `tokens` to `[]`.
- Sets `word` to `/[A-Za-z_]\w*|[.*]/y`.
- **For let i = 0; i < text.length; i++:**
  - **If** `strings` already contains `i`:
    - Sets `end` to `i + 1`.
    - **For end < text.length && (mask[end] & SCAN_QUOTED):**
      - Increments `end`.
    - Appends `{ text: text.slice(i, end), index: i }` to `tokens`.
    - Updates `i = end - 1`.
  - **Otherwise:**
    - **If** `mask[i] & SCAN_CODE`:
      - Updates `word.lastIndex = i`.
      - Calls `word.exec(text)` (as `token`).
      - **If** `token`:
        - Appends `{ text: token[0], index: i }` to `tokens`.
        - Updates `i += token[0].length - 1`.
- Sets `posLine` to `1`.
- Sets `posOffset` to `0`.
- Sets `lineStart` to `0`.
- Sets `position` to `(offset: number) => { if (offset < posOffset) { posLine = 1; posOffset = 0; lineSta…`.
- Returns the result of `tokens.flatMap((token, i): SpecImport[] => { if (token.text !== "import" || !(mask[toke…`.

*Source: [parse.ts:320–367](../../../../packages/vibestack/src/parse.ts#L320-L367)*

### `LIST_HELPER_NAMES`

*Returns `string`.*

Calls `Object.keys(LIST_HELPERS).join("|")` (as `LIST_HELPER_NAMES`).

*Source: [parse.ts:369](../../../../packages/vibestack/src/parse.ts#L369)*

### `expandListHelpers(text)`

Rewrite `xs.every(x => e)`, `.some`, `.listMap` and `.includes(v)` into Quint's built-in `foldl`, in place and without moving a line (see LIST_HELPERS in gen/print.ts for why). Strings and comments are left alone.

*Takes `text` (`string`); returns `string`.*

- Returns `text` if `!HAS_LIST_HELPER.test(text)`.
- Calls `scan(text)` — Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes. (as `{ mask }`).
- Sets `count` to `0`.
- Sets `breaks` to `(s: string) => s.replace(/[^\n]/g, "")`.
- Sets `expand` to `(from: number, to: number): string => { let out = ""; let at = from; let pos = from…`.
- Returns the result of `expand(0, text.length)`.

*Source: [parse.ts:379–415](../../../../packages/vibestack/src/parse.ts#L379-L415)*

### `originalColumn(tangled, qnt, line, col)`

Where a column Quint reports on an expanded line of `qnt` lies on the line as tangled: the same column before the first rewrite, shifted after the last, and undefined inside a rewrite, where no column of the original matches.

*Takes `tangled` (`string`), `qnt` (`string`), `line` (`number`), and `col` (`number`); returns `number | undefined`.*

- Sets `was` to `tangled.split("\n")[line] ?? ""`.
- Sets `is` to `qnt.split("\n")[line] ?? ""`.
- Returns `col` if `was` is `is`.
- Sets `head` to `0`.
- **For head < was.length && head < is.length && was[head] === is[h…:**
  - Increments `head`.
- Returns `col` if `col` is below `head`.
- Sets `tail` to `0`.
- **For tail < was.length - head && tail < is.length - head && was[…:**
  - Increments `tail`.
- Returns `col >= is.length - tail ? col - (is.length - was.length) : undefined`.

*Source: [parse.ts:421–431](../../../../packages/vibestack/src/parse.ts#L421-L431)*

### `bareQuint(text)`

Quint with every string and comment blanked out, line breaks kept.

*Takes `text` (`string`); returns `string`.*

- Calls `scan(text)` — Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes. (as `{ mask }`).
- Sets `out` to `[]`.
- Sets `start` to `0`.
- Sets `inCode` to `false`.
- **For let i = 0; i < text.length; i++:**
  - Sets `keep` to `(mask[i] & SCAN_CODE) !== 0 || text.charCodeAt(i) === 10`.
  - **If** `keep` is not `inCode`:
    - If `i` exceeds `start`, appends `inCode ? text.slice(start, i) : " ".repeat(i - start)` to `out`.
    - Updates `start = i`.
    - Updates `inCode = keep`.
- If `text.length` exceeds `start`, appends `inCode ? text.slice(start) : " ".repeat(text.length - start)` to `out`.
- Returns the result of `out.join("")`.

*Source: [parse.ts:434–449](../../../../packages/vibestack/src/parse.ts#L434-L449)*

### `expandBuiltins(text, module)`

Expand total collection operations without moving the source lines.

*Takes `text` (`string`) and `module` (`string`); returns `{ text: string; names: string[]; }`.*

- Returns `{ text, names: [] }` if `!HAS_BUILTIN.test(text)`.
- Calls `scan(text)` — Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes. (as `{ mask }`).
- Sets `used` to `new Set<string>()`.
- Calls `text.replace(/\.(\w+)\s*\(/g, (call, name: string, at: number) => ((mask[at] & SCAN_COD…` (as `renamed`).
- Returns `{ text: renamed + [...used].map((n) => `\npure def std_${n}_${module}${BUILTINS[n]}`).joi…`.

*Source: [parse.ts:452–458](../../../../packages/vibestack/src/parse.ts#L452-L458)*

### `specFiles(root)`

All Markdown sources under spec/, without reading unfinished contents.

*Takes `root` (`string`); returns `string[]`.*

- Calls `loadConfig(root)` (as `{ spec: specConfig }`).
- Calls `path.join(root, specConfig.dir)` (as `dir`).
- Sets `files` to `[]`.
- Sets `walk` to `(folder: string) => { for (const entry of fs.readdirSync(folder, { withFileTypes: t…`.
- **If** `fs.existsSync(dir)`:
  - Throws `Error` if `fs.lstatSync(dir).isSymbolicLink()`.
  - Calls `walk(dir)`.
- Returns `files`.

*Source: [parse.ts:461–480](../../../../packages/vibestack/src/parse.ts#L461-L480)*

### `readSpecs(root, texts?, ownerName?)`

Every spec after its imports; text snapshots also support Studio's unpublished changes.

*Takes `root` (`string`), optional `texts` (`Record<string, string>`), and optional `ownerName` (`string`); returns `Spec[]`.*

- Calls `loadConfig(root)` (as `{ spec: specConfig }`).
- Sets `specDir` to `specConfig.dir`.
- Sets `files` to `texts ? Object.keys(texts).filter((file) => !isExcludedSpecPath(file, specConfig)).…`.
- Sets `available` to `new Set(files)`.
- Throws `Error` if `files.length` is missing or false.
- Sets `all` to `[]`.
- Sets `byFile` to `new Map<string, Spec>()`.
- Sets `byName` to `new Map<string, Spec>()`.
- Sets `add` to `(spec: Spec) => { if (spec.name === "machine" && !isStd(spec.file)) throw new Error…`.
- **For each `file` in `files`:**
  - If `ownerName` is missing or `file` starts with ``${specDir}/${ownerName}/``, calls `add(parseSpecInternal(root, file, texts?.[file], specDir, true))`.
- Throws `Error` if `all.length` is missing or false.
- Calls `all.slice()` (as `roots`).
- Sets `resolveTarget` to `(spec: Spec, target: string, line: number, library: boolean, allowExcluded: boolean…`.
- **For each `spec` in `all`:**
  - Sets `replacements` to `[]`.
  - Sets `imports` to `importSources.get(spec) ?? []`.
  - Updates `spec.uses = imports.map((imported) => { if (!imported.target) throw new…`.
  - Calls `spec.tangled.split("\n")` (as `lines`).
  - **For each `{ line, column, length, value…` in `replacements.sort((a, b) => b.line - a.line || b.column - a…`:**
    - Updates `lines[line - 1] = lines[line - 1].slice(0, column) + value + lines[line - 1].…`.
  - Calls `lines.map(() => "")` (as `held`).
  - Sets `hold` to `(from: number, to: number) => { for (let i = from; i <= to; i++) { held[i] = lines[…`.
  - **If** `!isKind(spec)`:
    - Calls `spec.uses.filter((use) => isKind(byName.get(use.module)!))` (as `kinds`).
    - Sets `typed` to `new Map(kinds.flatMap((use) => [...bareQuint(byName.get(use.module)!.tangled).match…`.
    - **For each `[at, use]` in `spec.uses.entries()`:**
      - If `kinds.includes(use)`, calls `hold(imports[at].line - 1, (imports[at].pathLine ?? imports[at].line) - 1)`.
    - Sets `quint` to `quintLines.get(spec) ?? []`.
    - Sets `starts` to `(i: number) => (quint[i] ? lines[i].match(/^(\s*)(?:pure\s+)?(?:def|val|type|const|…`.
    - **For let i = 0; i < lines.length; i++:**
      - Calls `starts(i)` (as `start`).
      - If `start` is missing or false or `!/^\s*pure\s+val\s/.test(lines[i])` or `typed` does not contain `start[3]`, skips to the next iteration.
      - Sets `end` to `i`.
      - **For quint[end + 1] && !((starts(end + 1)?.[1].length ?? Infinit…:**
        - Increments `end`.
      - Appends `{ name: start[2], type: start[3], line: i + 1 }` to `spec.instances`.
      - Calls `hold(i, end)`.
      - Updates `i = end`.
    - Updates `spec.kinds = kinds`.
    - Updates `spec.uses = spec.uses.filter((use) => !kinds.includes(use))`.
    - Updates `spec.held = held.join("\n")`.
  - Updates `spec.imports = spec.uses.map((i) => i.module)`.
  - Tries to call `finish(spec, replacements.length || spec.kinds.length ? lines.join("\n") : spec.tangled)` — Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.; if that fails, throws `Error`.
  - Updates `spec.links = [...new Set(spec.references.flatMap(({ target, line }) => {…`.
- Sets `ordered` to `[]`.
- Sets `visited` to `new Set<Spec>()`.
- Sets `trail` to `[]`.
- Sets `inTrail` to `new Set<string>()`.
- Sets `visit` to `(spec: Spec) => { if (visited.has(spec)) return; if (inTrail.has(spec.name)) throw …`.
- Calls `roots.forEach(visit)`.
- Sets `ownersAndImports` to `ordered.length`.
- Calls `all.slice(roots.length).forEach(visit)`.
- Returns `ownerName === undefined ? ordered : ordered.slice(0, ownersAndImports)`.

*Source: [parse.ts:483–602](../../../../packages/vibestack/src/parse.ts#L483-L602)*
