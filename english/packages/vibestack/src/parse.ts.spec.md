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

Delegates to `rule.key.slice(rule.story.length + 3)`.

*Source: [parse.ts:11](../../../../packages/vibestack/src/parse.ts#L11)*

### `isKind(spec)`

Whether a spec is a kind: a library of record types and the rules their instances must meet, under kinds/ in the project or in std/, or std/machine.md, which says what a machine is to them. Quint evaluates a kind's rules on each instance (gen/kinds.ts); nothing translates one, so it may use Quint a spec may not: tuples, sets of records.

*Takes `spec` (`Pick<Spec, "name" | "file">`); returns `boolean`.*

Returns whether the spec's name starts with "kinds__" or `(isStd(spec.file) && (spec.name` is `"machine" || spec.…`.

*Source: [parse.ts:41](../../../../packages/vibestack/src/parse.ts#L41)*

### `specIndex(specs)`

*Takes `specs` (`Spec[]`); returns `Map<string, Spec>`.*

- Looks up the specs in the spec index cache.
- When the index is missing:
  - Updates the index to `new Map(specs.map((s) => [s.name, s]))`.
  - Saves the specs in the spec index cache.
- Returns the index.

*Source: [parse.ts:45–52](../../../../packages/vibestack/src/parse.ts#L45-L52)*

### `modules(spec, specs, into?)`

The Quint a spec's module reads, its own and that of each module it imports, by the name each has in gen/.

*Takes `spec` (`Spec`), `specs` (`Spec[]`), and optional `into` (`Record<string, Input>`); returns `Record<string, Input>`.*

Calls `specIndex(specs)`, sets the add to `(s: Spec) => { const file = `${s.name}.qnt`; if (Object.hasOwn(into, file)) return;…`, calls `add(spec)`, and returns the into.

*Source: [parse.ts:54–64](../../../../packages/vibestack/src/parse.ts#L54-L64)*

### `isStd(file)`

*Takes `file` (`string`); returns `boolean`.*

Delegates to `file.startsWith("std/")`.

*Source: [parse.ts:68](../../../../packages/vibestack/src/parse.ts#L68)*

### `located(root, file)`

Where a spec's file, or its proof file, is: in the project, or in the package for a spec from std/.

*Takes `root` (`string`) and `file` (`string`).*

Delegates to `path.join(isStd(file) ? PACKAGE : root, file)`.

*Source: [parse.ts:70](../../../../packages/vibestack/src/parse.ts#L70)*

### `badSpecName(name)`

Why a name cannot name a spec, or undefined if it can.

*Takes `name` (`string`); returns `string | undefined`.*

Returns ``a spec's file name becomes a module name, so it must look like \`order.md\` or \`orderBo…` if `!/^[a-z][A-Za-z0-9]*$/.test(name)`.

*Source: [parse.ts:73–75](../../../../packages/vibestack/src/parse.ts#L73-L75)*

### `specName(file, specDir?)`

The relative path gives a unique module name; a nested index names its directory.

*Takes `file` (`string`) and optional `specDir` (`string`); returns `string`.*

- Calls `file.replaceAll(path.sep, "/")`.
- Sets the stripped to `normalized.slice(4)` when the normalized starts with "std/", otherwise `normalized.startsWith(`${spec…`.
- Calls `stripped.replace(/\.md$/, "").split("/")`.
- Walks through each part in the parts:
  - Calls `badSpecName(part)` (Why a name cannot name a spec, or undefined if it can.).
  - Throws an error (`${file}: ${bad}`) if the bad exists.
- If the parts' length exceeds 1 and `parts.at(-1)` is "index", calls `parts.pop()`.
- Delegates to `parts.join("__")`.

*Source: [parse.ts:78–90](../../../../packages/vibestack/src/parse.ts#L78-L90)*

### `parseSpec(root, file, text?, specDir?)`

A spec is Markdown. `##` starts a story (or any grouping), `###` starts a rule, and the ```quint blocks under a rule are its formal half. Tangling keeps every line on its own line number, so Quint errors point into the Markdown file. A fence of any other kind is prose; scan.ts reads the fences.

*Takes `root` (`string`), `file` (`string`), optional `text`, and optional `specDir` (`string`); returns `Spec`.*

Delegates to `parseSpecInternal(root, file, text, specDir, false)`.

*Source: [parse.ts:98–100](../../../../packages/vibestack/src/parse.ts#L98-L100)*

### `parseSpecInternal(root, file, text?, specDir?, deferFinish?)`

*Takes `root` (`string`), `file` (`string`), optional `text`, optional `specDir` (`string`), and optional `deferFinish` (`boolean`); returns `Spec`.*

- Calls `specName(file, specDir)` (The relative path gives a unique module name; a nested index names its directory.).
- Sets the rules to an empty list.
- Sets the stories to an empty list.
- Sets the story by title to whether `new Map<string, Story>()`.
- Sets the rule keys to whether `new Set<string>()`.
- Sets the qnt to an empty list.
- Sets the written to an empty list.
- Sets the references to an empty list.
- Sets the preamble to "".
- Sets the story to nothing (`undefined`).
- Sets the rule to nothing (`undefined`).
- Sets the quint to false.
- Sets the block to "".
- Sets the depth to 0.
- Sets the declare to `(text: string, r: Rule, mask: Uint8Array) => { let at = 0; let top: number | undefi…`.
- Calls `scanSpec(plainText(file, text)).forEach(({ text, kind }, i) => { if (!story && !rule &&…`.
- When the quint exists:
  - Calls `scan(block)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
  - Throws an error if `scanned.mode`.
  - Calls `declare(block, rule!, scanned.mask)`.
- Calls `qnt.join("\n")`.
- Calls `scan(tangled)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Walks through each m in `tangled.matchAll(/\bstd_/g)`:
  - When `scannedTangled.mask[m.index] & SCAN_CODE`:
    - Sets the line to 1.
    - For let j = tangled.indexOf("\n"); j >= 0 && j < m.index; j = tangled.indexOf("\n", j +…:
      - Increments the line.
    - Throws an error.
- Tries the following:
  - Calls `importsOf(tangled, scannedTangled)` (Imports keep their positions even when whitespace or comments split the declaration.).
  - Sets the spec to `{ name, file, preamble, references, links: [], rules, stories, imports: sources.map…`.
  - If the defer finish is missing, calls `finish(spec, tangled)` (Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.).
  - Saves the spec in the import sources.
  - Saves the spec in the quint lines.
  - Returns the spec.
  If `error (e)` occurs:
    - Throws an error.

*Source: [parse.ts:102–212](../../../../packages/vibestack/src/parse.ts#L102-L212)*

### `finish(spec, text)`

Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.

*Takes `spec` (`Spec`) and `text` (`string`).*

Calls `expandBuiltins(expandListHelpers(text), spec.name)` (Expand total collection operations without moving the source lines.), updates `spec.qnt = expanded.text + "\n}\n"`, updates `spec.builtins = expanded.names`, and updates `spec.code = codeOf(spec.qnt)`.

*Source: [parse.ts:215–220](../../../../packages/vibestack/src/parse.ts#L215-L220)*

### `scan(text)`

Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.

*Takes `text` (`string`); returns `{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`.*

- Sets the mask to `new Uint8Array(text.length)`.
- Sets the strings to whether `new Set<number>()`.
- Sets the mode to "".
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for the i in text.
  - When the mode is "" and the ch is '"':
    - Adds the i to the strings.
    - Updates `mask[i] = SCAN_QUOTED`.
    - Updates the mode to '"'.
  - Otherwise:
    - When the mode is "" and the ch is "/" and the next entry in the text is "/":
      - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
      - Increments the i.
      - Updates the mode to "//".
    - Otherwise:
      - When the mode is "" and the ch is "/" and the next entry in the text is "*":
        - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
        - Increments the i.
        - Updates the mode to "/*".
      - Otherwise:
        - When the mode is "":
          - Updates `mask[i] = SCAN_CODE`.
        - Otherwise:
          - When the mode is '"':
            - Updates `mask[i] = SCAN_QUOTED`.
            - If the ch is '"', updates the mode to "".
          - Otherwise:
            - When the mode is "//" and the ch is "\n":
              - Updates the mode to "".
            - Otherwise:
              - When the mode is "//":
                - Updates `mask[i] = SCAN_COMMENT`.
              - Otherwise:
                - When the mode is "/*" and the ch is "*" and the next entry in the text is "/":
                  - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
                  - Increments the i.
                  - Updates the mode to "".
                - Otherwise:
                  - If the mode is "/*", updates `mask[i] = SCAN_COMMENT`.
- Returns whether `{ mask, strings, mode: mode` is `"//" ? "" : mode }`.

*Source: [parse.ts:230–247](../../../../packages/vibestack/src/parse.ts#L230-L247)*

### `codeOf(text)`

Quint as Quint reads it: every comment it skips, prose included, and every run of space outside a string, as one space, so that prose, comments and layout leave it the same; strings whole, and a `///` doc comment, which Quint reads.

*Takes `text` (`string`); returns `string`.*

- Sets the parts to an empty list.
- Sets the run start to -1.
- Sets the gap to false.
- Sets the mode to "".
- Sets the doc to false.
- Sets the emit to `(i: number, keep: boolean) => { if (keep) { if (runStart < 0) { if (gap && parts.le…`.
- For let i = 0; i < text.length; i++:
  - Calls `text.charCodeAt(i)`.
  - When the mode is "":
    - When the c is 34:
      - Updates the mode to '"'.
      - Calls `emit(i, true)`.
    - Otherwise:
      - When the c is 47 and `text.charCodeAt(i + 1)` is 47:
        - Updates the doc to whether `text.charCodeAt(i + 2)` is 47.
        - Updates the mode to "//".
        - Calls `emit(i, doc)`.
        - Calls `emit(i + 1, doc)`.
        - Increments the i.
      - Otherwise:
        - When the c is 47 and `text.charCodeAt(i + 1)` is 42:
          - Updates the doc to false.
          - Updates the mode to "/*".
          - Calls `emit(i, false)`.
          - Calls `emit(i + 1, false)`.
          - Increments the i.
        - Otherwise:
          - Sets the space to whether the c is 32 or the c is at least 9 and the c is at most 13 or the c exceeds 127 and `/\s/.test(text[i])`.
          - Calls `emit(i, !space)`.
  - Otherwise:
    - When the mode is '"':
      - Calls `emit(i, true)`.
      - If the c is 34, updates the mode to "".
    - Otherwise:
      - When the mode is "//":
        - When the c is 10:
          - Updates the mode to "".
          - Calls `emit(i, false)`.
        - Otherwise:
          - Calls `emit(i, doc)`.
      - Otherwise:
        - When the c is 42 and `text.charCodeAt(i + 1)` is 47:
          - Updates the mode to "".
          - Calls `emit(i, false)`.
          - Calls `emit(i + 1, false)`.
          - Increments the i.
        - Otherwise:
          - Calls `emit(i, false)`.
- If the run start is at least 0, appends `text.slice(runStart)` to the parts.
- Delegates to `parts.join("")`.

*Source: [parse.ts:253–317](../../../../packages/vibestack/src/parse.ts#L253-L317)*

### `importsOf(text, scanned?)`

Imports keep their positions even when whitespace or comments split the declaration.

*Takes `text` (`string`) and optional `scanned` (`{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`); returns `SpecImport[]`.*

- Sets `{ mask, strings }` to the scanned.
- Sets the tokens to an empty list.
- Sets the word to `/[A-Za-z_]\w*|[.*]/y`.
- For let i = 0; i < text.length; i++:
  - When the strings already contains the i:
    - Sets the end to `i + 1`.
    - While the end is below the text's length and `mask[end] & SCAN_QUOTED`:
      - Increments the end.
    - Appends `{ text: text.slice(i, end), index: i }` to the tokens.
    - Updates the i to `end - 1`.
  - Otherwise:
    - When `mask[i] & SCAN_CODE`:
      - Updates `word.lastIndex = i`.
      - Calls `word.exec(text)`.
      - When the token exists:
        - Appends `{ text: token[0], index: i }` to the tokens.
        - Updates `i += token[0].length - 1`.
- Sets the position line to 1.
- Sets the position offset to 0.
- Sets the line start to 0.
- Sets the position to `(offset: number) => { if (offset < posOffset) { posLine = 1; posOffset = 0; lineSta…`.
- Delegates to `tokens.flatMap((token, i): SpecImport[] => { if (token.text !== "import" || !(mask[toke…`.

*Source: [parse.ts:320–367](../../../../packages/vibestack/src/parse.ts#L320-L367)*

### `LIST_HELPER_NAMES`

*Returns `string`.*

Calls `Object.keys(LIST_HELPERS).join("|")`.

*Source: [parse.ts:369](../../../../packages/vibestack/src/parse.ts#L369)*

### `expandListHelpers(text)`

Rewrite `xs.every(x => e)`, `.some`, `.listMap` and `.includes(v)` into Quint's built-in `foldl`, in place and without moving a line (see LIST_HELPERS in gen/print.ts for why). Strings and comments are left alone.

*Takes `text` (`string`); returns `string`.*

- Returns the text if `!HAS_LIST_HELPER.test(text)`.
- Calls `scan(text)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Sets the count to 0.
- Sets the breaks to `(s: string) => s.replace(/[^\n]/g, "")`.
- Sets the expand to `(from: number, to: number): string => { let out = ""; let at = from; let pos = from…`.
- Delegates to `expand(0, text.length)`.

*Source: [parse.ts:379–415](../../../../packages/vibestack/src/parse.ts#L379-L415)*

### `originalColumn(tangled, qnt, line, col)`

Where a column Quint reports on an expanded line of `qnt` lies on the line as tangled: the same column before the first rewrite, shifted after the last, and undefined inside a rewrite, where no column of the original matches.

*Takes `tangled` (`string`), `qnt` (`string`), `line` (`number`), and `col` (`number`); returns `number | undefined`.*

- Sets the was to tangled.split("\n")[line] ?? ".
- Sets the is to qnt.split("\n")[line] ?? ".
- Returns the col if the was is the is.
- Sets the head to 0.
- While the head is below the was' length and the head is below the is' length and the entry for the head in was is `is[h…`:
  - Increments the head.
- Returns the col if the col is below the head.
- Sets the tail to 0.
- While the tail is below the was' length minus the head and the tail is below the is' length minus the head and `was[…`:
  - Increments the tail.
- Returns whether the col is at least `is.length - tail ? col - (is.length - was.length) : undefined`.

*Source: [parse.ts:421–431](../../../../packages/vibestack/src/parse.ts#L421-L431)*

### `bareQuint(text)`

Quint with every string and comment blanked out, line breaks kept.

*Takes `text` (`string`); returns `string`.*

- Calls `scan(text)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Sets the out to an empty list.
- Sets the start to 0.
- Sets the in code to false.
- For let i = 0; i < text.length; i++:
  - Sets the keep to whether `(mask[i] & SCAN_CODE)` is not 0 or `text.charCodeAt(i)` is 10.
  - When the keep is not the in code:
    - If the i exceeds the start, appends `inCode ? text.slice(start, i) : " ".repeat(i - start)` to the out.
    - Updates the start to the i.
    - Updates the in code to the keep.
- If the text's length exceeds the start, appends `inCode ? text.slice(start) : " ".repeat(text.length - start)` to the out.
- Delegates to `out.join("")`.

*Source: [parse.ts:434–449](../../../../packages/vibestack/src/parse.ts#L434-L449)*

### `expandBuiltins(text, module)`

Expand total collection operations without moving the source lines.

*Takes `text` (`string`) and `module` (`string`); returns `{ text: string; names: string[]; }`.*

- Returns `{ text, names: [] }` if `!HAS_BUILTIN.test(text)`.
- Calls `scan(text)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Sets the used to whether `new Set<string>()`.
- Calls `text.replace(/\.(\w+)\s*\(/g, (call, name: string, at: number) => ((mask[at] & SCAN_COD…`.
- Returns `{ text: renamed + [...used].map((n) => `\npure def std_${n}_${module}${BUILTINS[n]}`).joi…`.

*Source: [parse.ts:452–458](../../../../packages/vibestack/src/parse.ts#L452-L458)*

### `specFiles(root)`

All Markdown sources under spec/, without reading unfinished contents.

*Takes `root` (`string`); returns `string[]`.*

- Calls `loadConfig(root)`.
- Calls `path.join(root, specConfig.dir)`.
- Sets the files to an empty list.
- Sets the walk to `(folder: string) => { for (const entry of fs.readdirSync(folder, { withFileTypes: t…`.
- When `fs.existsSync(dir)`:
  - Throws an error (`${specConfig.dir}/: the spec directory cannot be a symbolic link`) if `fs.lstatSync(dir).isSymbolicLink()`.
  - Calls `walk(dir)`.
- Returns the files.

*Source: [parse.ts:461–480](../../../../packages/vibestack/src/parse.ts#L461-L480)*

### `readSpecs(root, texts?, ownerName?)`

Every spec after its imports; text snapshots also support Studio's unpublished changes.

*Takes `root` (`string`), optional `texts` (`Record<string, string>`), and optional `ownerName` (`string`); returns `Spec[]`.*

- Calls `loadConfig(root)`.
- Sets the spec directory to the spec config's directory.
- Sets the files to `texts ? Object.keys(texts).filter((file) => !isExcludedSpecPath(file, specConfig)).…`.
- Sets the available to `new Set(files)`.
- Throws an error (`there are no specs: ${path.join(root, specDir)} holds no .md file`) if the files' length is missing.
- Sets the all to an empty list.
- Sets the by file to whether `new Map<string, Spec>()`.
- Sets the by name to whether `new Map<string, Spec>()`.
- Sets the add to `(spec: Spec) => { if (spec.name === "machine" && !isStd(spec.file)) throw new Error…`.
- Walks through each file in the files:
  - If the owner name is missing or the file starts with `${specDir}/${ownerName}/`, calls `add(parseSpecInternal(root, file, texts?.[file], specDir, true))`.
- Throws an error (`${ownerName}: no specs under ${specDir}/${ownerName}/`) if the all's length is missing.
- Calls `all.slice()`.
- Sets the resolve target to `(spec: Spec, target: string, line: number, library: boolean, allowExcluded: boolean…`.
- Walks through each spec in the all:
  - Sets the replacements to an empty list.
  - Sets the imports to `importSources.get(spec) ?? []`.
  - Updates `spec.uses = imports.map((imported) => { if (!imported.target) throw new…`.
  - Calls `spec.tangled.split("\n")`.
  - For each `{ line, column, length, value…` in `replacements.sort((a, b) => b.line - a.line || b.column - a…`:
    - Updates `lines[line - 1] = lines[line - 1].slice(0, column) + value + lines[line - 1].…`.
  - Calls `lines.map(() => "")`.
  - Sets the hold to `(from: number, to: number) => { for (let i = from; i <= to; i++) { held[i] = lines[…`.
  - When `!isKind(spec)`:
    - Calls `spec.uses.filter((use) => isKind(byName.get(use.module)!))`.
    - Sets the typed to `new Map(kinds.flatMap((use) => [...bareQuint(byName.get(use.module)!.tangled).match…`.
    - For each `[at, use]` in `spec.uses.entries()`:
      - If `kinds.includes(use)`, calls `hold(imports[at].line - 1, (imports[at].pathLine ?? imports[at].line) - 1)`.
    - Sets the quint to `quintLines.get(spec) ?? []`.
    - Sets the starts to `(i: number) => (quint[i] ? lines[i].match(/^(\s*)(?:pure\s+)?(?:def|val|type|const|…`.
    - For let i = 0; i < lines.length; i++:
      - Calls `starts(i)`.
      - When the start exists or `!/^\s*pure\s+val\s/.test(lines[i])` or the typed does not contain `start[3]`:
        - Sets the end to the i.
        - While `quint[end + 1]` and `!((starts(end + 1)?.[1].length ?? Infinit…`:
          - Increments the end.
        - Appends `{ name: start[2], type: start[3], line: i + 1 }` to its instances.
        - Calls `hold(i, end)`.
        - Updates the i to the end.
    - Updates `spec.kinds = kinds`.
    - Updates `spec.uses = spec.uses.filter((use) => !kinds.includes(use))`.
    - Updates `spec.held = held.join("\n")`.
  - Updates `spec.imports = spec.uses.map((i) => i.module)`.
  - Tries to call `finish(spec, replacements.length || spec.kinds.length ? lines.join("\n") : spec.tangled)` (Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.); if that fails, throws an error.
  - Updates `spec.links = [...new Set(spec.references.flatMap(({ target, line }) => {…`.
- Sets the ordered to an empty list.
- Sets the visited to whether `new Set<Spec>()`.
- Sets the trail to an empty list.
- Sets the in trail to whether `new Set<string>()`.
- Sets the visit to `(spec: Spec) => { if (visited.has(spec)) return; if (inTrail.has(spec.name)) throw …`.
- Calls `roots.forEach(visit)`.
- Sets the owners and imports to the ordered's length.
- Calls `all.slice(roots.length).forEach(visit)`.
- Returns whether the owner name is `undefined ? ordered : ordered.slice(0, ownersAndImports)`.

*Source: [parse.ts:483–602](../../../../packages/vibestack/src/parse.ts#L483-L602)*
