# parse.ts

*Source: [packages/vibestack/src/parse.ts](../../../../packages/vibestack/src/parse.ts) · TypeScript · rev `2c0761dc0f68`*

## Overview

```mermaid
flowchart LR
    modules["modules"]
    specIndex["specIndex"]
    located["located"]
    isStd["isStd"]
    specName["specName"]
    badSpecName["badSpecName"]
    parseSpec["parseSpec"]
    parseSpecInternal["parseSpecInternal"]
    scan["scan"]
    importsOf["importsOf"]
    finish["finish"]
    expandListHelpers["expandListHelpers"]
    expandBuiltins["expandBuiltins"]
    codeOf["codeOf"]
    SpecImport["SpecImport"]
    bareQuint["bareQuint"]
    readSpecs["readSpecs"]
    isKind["isKind"]
    modules --> specIndex
    located --> isStd
    specName --> badSpecName
    parseSpec --> parseSpecInternal
    parseSpecInternal --> specName
    parseSpecInternal --> scan
    parseSpecInternal --> importsOf
    parseSpecInternal --> finish
    finish --> expandListHelpers
    finish --> expandBuiltins
    finish --> codeOf
    importsOf --> SpecImport
    expandListHelpers --> scan
    bareQuint --> scan
    expandBuiltins --> scan
    readSpecs --> parseSpecInternal
    readSpecs --> isKind
    readSpecs --> finish
```

## Data Shapes & Contracts

### `Rule` *(Data Shape)* · [parse.ts:9](../../../../packages/vibestack/src/parse.ts#L9)

`defs` are the rule's top-level definitions and types; `locals` the names it binds inside a definition (`val x = …` in a body).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | text | required |
| **story** | text | required |
| **line** | number | required |
| **prose** | text | required |
| **code** | text | required |
| **defs** | list of text | required |
| **locals** | list of text | required |

### `Story` *(Data Shape)* · [parse.ts:13](../../../../packages/vibestack/src/parse.ts#L13)

A `##` heading: a story or another group of rules. Its prose is the text between the heading and its first rule.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **title** | text | required |
| **line** | number | required |
| **prose** | text | required |

### `Import` *(Data Shape)* · [parse.ts:18](../../../../packages/vibestack/src/parse.ts#L18)

One `import` of another spec: `import m.*` (star), `import m.x` (names), `import m as A` (alias), or `import m`, whose names are reached only as `m::x`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **module** | text | required |
| **alias** | text | optional |
| **star** | yes/no flag | required |
| **names** | list of text | required |

### `SpecReference` *(Data Shape)* · [parse.ts:19](../../../../packages/vibestack/src/parse.ts#L19)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **target** | text | required |
| **line** | number | required |

### `Instance` *(Data Shape)* · [parse.ts:24](../../../../packages/vibestack/src/parse.ts#L24)

A value of a kind's record type that a spec declares, `pure val holdRoute: Endpoint = …`: its name, the type as the spec writes it, and the line it starts on. Its lines are held back from the spec's own module (`Spec.held`).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **type** | text | required |
| **line** | number | required |

### `SpecImport` *(Data Shape)* · [parse.ts:25](../../../../packages/vibestack/src/parse.ts#L25)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **target** | text | optional |
| **line** | number | required |
| **column** | number | required |
| **pathLine** | number | optional |
| **pathColumn** | number | optional |
| **pathLength** | number | optional |

### `Spec` *(Data Shape)* · [parse.ts:31–35](../../../../packages/vibestack/src/parse.ts#L31-L35)

`tangled` is `qnt` before the list helpers were expanded, to map Quint's columns back. `code` is `qnt` as Quint reads it (`codeOf`): what decides a run of Quint on `qnt`, whatever its prose, comments and layout.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **file** | text | required |
| **preamble** | text | required |
| **references** | list of `SpecReference` | required |
| **links** | list of text | required |
| **rules** | list of `Rule` | required |
| **stories** | list of `Story` | required |
| **imports** | list of text | required |
| **uses** | list of `Import` | required |
| **qnt** | text | required |
| **tangled** | text | required |
| **code** | text | required |
| **builtins** | list of text | required |
| **kinds** | list of `Import` | required |
| **instances** | list of `Instance` | required |
| **held** | text | required |

## Behavior

### `heading(rule)`

A rule's own heading, without its story.

*Takes `rule` (`Rule`); returns text.*

Delegates to `rule.key.slice(rule.story.length + 3)`.

*Source: [parse.ts:11](../../../../packages/vibestack/src/parse.ts#L11)*

### `isKind(spec)`

Whether a spec is a kind: a library of record types and the rules their instances must meet, under kinds/ in the project or in std/, or std/machine.md, which says what a machine is to them. Quint evaluates a kind's rules on each instance (gen/kinds.ts); nothing translates one, so it may use Quint a spec may not: tuples, sets of records.

*Takes `spec` (`Pick<Spec, "name"` or `"file">`); returns yes/no flag.*

Returns whether the spec's name starts with "kinds__" or `(isStd(spec.file) && (spec.name` is `"machine" || spec.…`.

*Source: [parse.ts:41](../../../../packages/vibestack/src/parse.ts#L41)*

### `specIndex(specs)`

*Takes `specs` (list of `Spec`); returns map from text to `Spec`.*

- Looks up the specs in the spec index cache.
- When the index is missing:
  - Updates the index to `new Map(specs.map((s) => [s.name, s]))`.
  - Saves the specs in the spec index cache.
- Returns the index.

*Source: [parse.ts:45–52](../../../../packages/vibestack/src/parse.ts#L45-L52)*

### `modules(spec, specs, into?)`

The Quint a spec's module reads, its own and that of each module it imports, by the name each has in gen/.

*Takes `spec` (`Spec`), `specs` (list of `Spec`), and optional `into` (map from text to `Input`); returns map from text to `Input`.*

- Calls `specIndex(specs)`.
- Helper **`add(s)`:**
  - Sets the file to ``${s.name}.qnt``.
  - Returns if `Object.hasOwn(into, file)`.
  - Updates `into[file] = { text: s.qnt, key: s.code }`.
  - Walks through each name in the s' imports:
    - Calls `add(byName.get(name)!)`.
- Calls `add(spec)`.
- Returns the into.

*Source: [parse.ts:54–64](../../../../packages/vibestack/src/parse.ts#L54-L64)*

### `isStd(file)`

*Takes `file` (text); returns yes/no flag.*

Delegates to `file.startsWith("std/")`.

*Source: [parse.ts:68](../../../../packages/vibestack/src/parse.ts#L68)*

### `located(root, file)`

Where a spec's file, or its proof file, is: in the project, or in the package for a spec from std/.

*Takes `root` (text) and `file` (text).*

Builds a temporary path alongside the destination.

*Source: [parse.ts:70](../../../../packages/vibestack/src/parse.ts#L70)*

### `badSpecName(name)`

Why a name cannot name a spec, or undefined if it can.

*Takes `name` (text); returns optional text.*

Returns ``a spec's file name becomes a module name, so it must look like \`order.md\` or \`orderBo…` if `!/^[a-z][A-Za-z0-9]*$/.test(name)`.

*Source: [parse.ts:73–75](../../../../packages/vibestack/src/parse.ts#L73-L75)*

### `specName(file, specDir?)`

The relative path gives a unique module name; a nested index names its directory.

*Takes `file` (text) and optional `specDir` (text); returns text.*

```mermaid
flowchart TD
    s1(["specName"])
    s2["file.replaceAll(path.sep, /)"]
    s1 --> s2
    s3["Set stripped"]
    s2 --> s3
    s4["Splits stripped.replace(/\.md$/, ) on /"]
    s3 --> s4
    s5["For each part in parts"]
    s4 --> s5
    s6{"the parts' length exceeds 1 and parts.at(-1…?"}
    s5 --> s6
    s7["parts.pop()"]
    s6 -- "Yes" --> s7
    s8["Joins parts with __"]
    s6 --> s8
```

- Calls `file.replaceAll(path.sep, "/")`.
- Sets the stripped to `normalized.slice(4)` when the normalized starts with "std/", otherwise `normalized.startsWith(`${spec…`.
- Splits `stripped.replace(/\.md$/, "")` on "/".
- Walks through each part in the parts:
  - Calls `badSpecName(part)` (Why a name cannot name a spec, or undefined if it can.).
  - Throws an error (`${file}: ${bad}`) if the bad exists.
- If the parts' length exceeds 1 and `parts.at(-1)` is "index", calls `parts.pop()`.
- Joins `parts` with "__".

*Source: [parse.ts:78–90](../../../../packages/vibestack/src/parse.ts#L78-L90)*

### `parseSpec(root, file, text?, specDir?)`

A spec is Markdown. `##` starts a story (or any grouping), `###` starts a rule, and the ```quint blocks under a rule are its formal half. Tangling keeps every line on its own line number, so Quint errors point into the Markdown file. A fence of any other kind is prose; scan.ts reads the fences.

*Takes `root` (text), `file` (text), optional `text`, and optional `specDir` (text); returns `Spec`.*

Delegates to `parseSpecInternal(root, file, text, specDir, false)`.

*Source: [parse.ts:98–100](../../../../packages/vibestack/src/parse.ts#L98-L100)*

### `parseSpecInternal(root, file, text?, specDir?, deferFinish?)`

*Takes `root` (text), `file` (text), optional `text`, optional `specDir` (text), and optional `deferFinish` (yes/no flag); returns `Spec`.*

```mermaid
flowchart TD
    s1(["parseSpecInternal"])
    s2["specName(file, specDir)"]
    s1 --> s2
    s3["Set rules"]
    s2 --> s3
    s4["Set stories"]
    s3 --> s4
    s5["Set story by title"]
    s4 --> s5
    s6["Set rule keys"]
    s5 --> s6
    s7["Set qnt"]
    s6 --> s7
    s8["Set written"]
    s7 --> s8
    s9["Set references"]
    s8 --> s9
    s10["Set preamble"]
    s9 --> s10
    s11["Set story"]
    s10 --> s11
    s12["Set rule"]
    s11 --> s12
    s13["Set quint"]
    s12 --> s13
    s14["Set block"]
    s13 --> s14
    s15["Set depth"]
    s14 --> s15
    s16["Set declare(text, r, mask)"]
    s15 --> s16
    s17["scanSpec(plainText(file, text)).forEach(({ te…"]
    s16 --> s17
    s18{"the quint exists?"}
    s17 --> s18
    s19["scan(block)"]
    s18 -- "Yes" --> s19
    s20["Joins qnt with \n"]
    s18 --> s20
    s21["scan(tangled)"]
    s20 --> s21
    s22["For each m in tangled.matchAll(/\bstd_/g)"]
    s21 --> s22
    s23["Protected scope + error handlers"]
    s22 --> s23
```

- Calls `specName(file, specDir)` (The relative path gives a unique module name; a nested index names its directory.).
- Sets the rules to an empty list.
- Sets the stories to an empty list.
- Sets the story by title to `new Map<string, Story>()`.
- Sets the rule keys to `new Set<string>()`.
- Sets the qnt to an empty list.
- Sets the written to an empty list.
- Sets the references to an empty list.
- Sets the preamble to "".
- Sets the story to nothing (`undefined`).
- Sets the rule to nothing (`undefined`).
- Sets the quint to false.
- Sets the block to "".
- Sets the depth to 0.
- Helper **`declare(text, r, mask)`:**
  - Sets the at to 0.
  - Sets the top to nothing (`undefined`).
  - Walks through each line in `text.split("\n")`:
    - Sets the indent to `line.length - line.trimStart().length`.
    - Calls `line.match(/^\s*(?:pure\s+)?(def|val|type|const)\s+(\w+)/)`.
    - When the def exists and `mask[at + indent] & SCAN_CODE`:
      - When `def[1]` is "type" or `def[1]` is "const" or the depth is 0 and the top is missing or the indent is at most the top:
        - Appends `def[2]` to the r's defs.
        - If the depth is 0, updates the top to the indent.
      - Otherwise:
        - Appends `def[2]` to the r's locals.
    - For let i = 0; i < line.length; i++:
      - If `mask[at + i] & SCAN_CODE`, updates `depth += "([{".includes(line[i]) ? 1 : ")]}".includes(line[i]) ? -1 …`.
    - Updates the depth to `Math.max(depth, 0)`.
    - Updates `at += line.length + 1`.
- Calls `scanSpec(plainText(file, text)).forEach(({ text, kind }, i) => { if (!story && !rule &&…`.
- When the quint exists:
  - Calls `scan(block)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
  - Throws an error if `scanned.mode`.
  - Calls `declare(block, rule!, scanned.mask)`.
- Joins `qnt` with "\n".
- Calls `scan(tangled)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Walks through each `m` in `tangled.matchAll(/\bstd_/g)`:
  - When `scannedTangled.mask[m.index] & SCAN_CODE`:
    - Sets the line to 1.
    - For let j = tangled.indexOf("\n"); j >= 0 && j < m.index; j = tangled.indexOf("\n", j +…:
      - Increments the line.
    - Throws an error.
- Tries the following:
  - Calls `importsOf(tangled, scannedTangled)` (Imports keep their positions even when whitespace or comments split the declaration.).
  - Sets the spec to an object containing `name`, `preamble`, `links`, `rules`, and `imports`.
  - If the defer finish is missing, calls `finish(spec, tangled)` (Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.).
  - Saves the spec in the import sources.
  - Saves the spec in the quint lines.
  - Returns the spec.
  If `error (e)` occurs:
    - Throws an error.

*Source: [parse.ts:102–212](../../../../packages/vibestack/src/parse.ts#L102-L212)*

### `finish(spec, text)`

Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.

*Takes `spec` (`Spec`) and `text` (text).*

Calls `expandBuiltins(expandListHelpers(text), spec.name)` (Expand total collection operations without moving the source lines.), updates `spec.qnt = expanded.text + "\n}\n"`, updates `spec.builtins = expanded.names`, and updates `spec.code = codeOf(spec.qnt)`.

*Source: [parse.ts:215–220](../../../../packages/vibestack/src/parse.ts#L215-L220)*

### `scan(text)`

Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.

*Takes `text` (text); returns `{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`.*

```mermaid
flowchart TD
    s1(["scan"])
    s2["Set mask"]
    s1 --> s2
    s3["Set strings"]
    s2 --> s3
    s4["Set mode"]
    s3 --> s4
    s5["For let i = 0; i text.length; i++"]
    s4 --> s5
    s6(["Return { mask, strings, mode: mode === // …"])
    s5 --> s6
```

- Sets the mask to `new Uint8Array(text.length)`.
- Sets the strings to `new Set<number>()`.
- Sets the mode to "".
- For let i = 0; i < text.length; i++:
  - Sets the ch to the entry for `i` in text.
  - When the mode is "" and the ch is '"':
    - Adds `i` to the strings.
    - Updates `mask[i] = SCAN_QUOTED`.
    - Updates the mode to '"'.
  - Otherwise:
    - When the mode is "" and the ch is "/" and the next entry in the text is "/":
      - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
      - Increments `i`.
      - Updates the mode to "//".
    - Otherwise:
      - When the mode is "" and the ch is "/" and the next entry in the text is "*":
        - Updates `mask[i] = mask[i + 1] = SCAN_COMMENT`.
        - Increments `i`.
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
                  - Increments `i`.
                  - Updates the mode to "".
                - Otherwise:
                  - If the mode is "/*", updates `mask[i] = SCAN_COMMENT`.
- Returns an object containing `mask` and `mode`.

*Source: [parse.ts:230–247](../../../../packages/vibestack/src/parse.ts#L230-L247)*

### `codeOf(text)`

Quint as Quint reads it: every comment it skips, prose included, and every run of space outside a string, as one space, so that prose, comments and layout leave it the same; strings whole, and a `///` doc comment, which Quint reads.

*Takes `text` (text); returns text.*

- Sets the parts to an empty list.
- Sets the run start to -1.
- Sets the gap to false.
- Sets the mode to "".
- Sets the doc to false.
- Helper **`emit(i, keep)`:**
  - When the keep exists:
    - When the run start is below 0:
      - If the gap exists and `parts.length`, appends " " to the parts.
      - Updates the run start to `i`.
      - Updates the gap to false.
  - Otherwise:
    - When the run start is at least 0:
      - Appends `text.slice(runStart, i)` to the parts.
      - Updates the run start to -1.
    - Updates the gap to true.
- For let i = 0; i < text.length; i++:
  - Calls `text.charCodeAt(i)`.
  - When the mode is "":
    - When `c` is 34:
      - Updates the mode to '"'.
      - Calls `emit(i, true)`.
    - Otherwise:
      - When `c` is 47 and `text.charCodeAt(i + 1)` is 47:
        - Updates the doc to whether `text.charCodeAt(i + 2)` is 47.
        - Updates the mode to "//".
        - Calls `emit(i, doc)`.
        - Calls `emit(i + 1, doc)`.
        - Increments `i`.
      - Otherwise:
        - When `c` is 47 and `text.charCodeAt(i + 1)` is 42:
          - Updates the doc to false.
          - Updates the mode to "/*".
          - Calls `emit(i, false)`.
          - Calls `emit(i + 1, false)`.
          - Increments `i`.
        - Otherwise:
          - Sets the space to whether `c` is 32 or `c` is at least 9 and `c` is at most 13 or `c` exceeds 127 and `/\s/.test(text[i])`.
          - Calls `emit(i, !space)`.
  - Otherwise:
    - When the mode is '"':
      - Calls `emit(i, true)`.
      - If `c` is 34, updates the mode to "".
    - Otherwise:
      - When the mode is "//":
        - When `c` is 10:
          - Updates the mode to "".
          - Calls `emit(i, false)`.
        - Otherwise:
          - Calls `emit(i, doc)`.
      - Otherwise:
        - When `c` is 42 and `text.charCodeAt(i + 1)` is 47:
          - Updates the mode to "".
          - Calls `emit(i, false)`.
          - Calls `emit(i + 1, false)`.
          - Increments `i`.
        - Otherwise:
          - Calls `emit(i, false)`.
- If the run start is at least 0, appends `text.slice(runStart)` to the parts.
- Joins `parts` with "".

*Source: [parse.ts:253–317](../../../../packages/vibestack/src/parse.ts#L253-L317)*

### `importsOf(text, scanned?)`

Imports keep their positions even when whitespace or comments split the declaration.

*Takes `text` (text) and optional `scanned` (`{ mask: Uint8Array; strings: Set<number>; mode: "" | "\"" | "//" | "/*"; }`); returns list of `SpecImport`.*

```mermaid
flowchart TD
    s1(["importsOf"])
    s2["Set { mask, strings }"]
    s1 --> s2
    s3["Set tokens"]
    s2 --> s3
    s4["Set word"]
    s3 --> s4
    s5["For let i = 0; i text.length; i++"]
    s4 --> s5
    s6["Set position line"]
    s5 --> s6
    s7["Set position offset"]
    s6 --> s7
    s8["Set line start"]
    s7 --> s8
    s9["Set position(offset)"]
    s8 --> s9
    s10["tokens.flatMap((token, i): SpecImport[] = { i…"]
    s9 --> s10
```

- Sets `{ mask, strings }` to the scanned.
- Sets the tokens to an empty list.
- Sets the word to `/[A-Za-z_]\w*|[.*]/y`.
- For let i = 0; i < text.length; i++:
  - When the strings already contains `i`:
    - Sets the end to `i + 1`.
    - While the end is below the text's length and `mask[end] & SCAN_QUOTED`:
      - Increments the end.
    - Appends `{ text: text.slice(i, end), index: i }` to the tokens.
    - Updates `i` to `end - 1`.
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
- Helper **`position(offset)`:**
  - When the offset is below the position offset:
    - Updates the position line to 1.
    - Updates the position offset to 0.
    - Updates the line start to 0.
  - For let nl = text.indexOf("\n", p…; nl >= 0 && nl < offset; nl = text.indexOf("\n", nl + …:
    - Increments the position line.
    - Updates the line start to `nl + 1`.
  - Updates the position offset to the offset.
  - Returns `{ line: posLine, column: offset - lineStart }`.
- Delegates to `tokens.flatMap((token, i): SpecImport[] => { if (token.text !== "import" || !(mask[toke…`.

*Source: [parse.ts:320–367](../../../../packages/vibestack/src/parse.ts#L320-L367)*

### `LIST_HELPER_NAMES`

*Returns text.*

Joins `Object.keys(LIST_HELPERS)` with "|".

*Source: [parse.ts:369](../../../../packages/vibestack/src/parse.ts#L369)*

### `expandListHelpers(text)`

Rewrite `xs.every(x => e)`, `.some`, `.listMap` and `.includes(v)` into Quint's built-in `foldl`, in place and without moving a line (see LIST_HELPERS in gen/print.ts for why). Strings and comments are left alone.

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["expandListHelpers"])
    s2{"!HAS_LIST_HELPER.test(text)?"}
    s1 --> s2
    s3["Return text"]
    s2 -- "Yes" --> s3
    s4["scan(text)"]
    s2 --> s4
    s5["Set count"]
    s4 --> s5
    s6["Set breaks(s)"]
    s5 --> s6
    s7["Set expand(from, to)"]
    s6 --> s7
    s8["expand(0, text.length)"]
    s7 --> s8
```

- Returns the text if `!HAS_LIST_HELPER.test(text)`.
- Calls `scan(text)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Sets the count to 0.
- Helper **`breaks(s)`** — Delegates to `s.replace(/[^\n]/g, "")`.
- Helper **`expand(from, to)`:**
  - Sets the out to "".
  - Sets the at to the from.
  - Sets the position to the from.
  - For ; ; :
    - Updates `LIST_HELPER_RE.lastIndex = pos`.
    - Calls `LIST_HELPER_RE.exec(text)`.
    - If `m` is missing or the m's index is at least the to, exits the loop.
    - Sets the match end to the list helper re's last index.
    - When `!(mask[m.index] & SCAN_CODE)`:
      - Updates the position to the match end.
      - Skips to the next iteration.
    - Sets the end to the match end.
    - For let depth = 1; depth; end++:
      - Throws an error if the end is at least the to.
      - When `mask[end] & SCAN_CODE` and the entry for the end in text is "(":
        - Increments the depth.
      - Otherwise:
        - If `mask[end] & SCAN_CODE` and the entry for the end in text is ")", decrements the depth.
    - Calls `expand(matchEnd, end - 1)`.
    - Sets `n` to `count++`.
    - Sets the acc to ``std_${m[1]}_${n}``.
    - Calls `arg.match(/^(\s*(?:(\w+)|\(\s*(\w+)\s*\))\s*=>)([\s\S]*)$/)`.
    - Sets the item to ``std_x_${n}`` when `m[1]` is "includes" or the lambda is missing, otherwise `(lambda[2] ?? lambda[3])`.
    - Sets the body to ``${item} == (${arg})`` when `m[1]` is "includes", otherwise `lambda ? breaks(lambda[1]) + lambda[4…`.
    - Updates `out += `${text.slice(at, m.index)}.foldl(${LIST_HELPERS[m[1]].init…`.
    - Updates the at to `pos = end`.
  - Returns `out + text.slice(at, to)`.
- Delegates to `expand(0, text.length)`.

*Source: [parse.ts:379–415](../../../../packages/vibestack/src/parse.ts#L379-L415)*

### `originalColumn(tangled, qnt, line, col)`

Where a column Quint reports on an expanded line of `qnt` lies on the line as tangled: the same column before the first rewrite, shifted after the last, and undefined inside a rewrite, where no column of the original matches.

*Takes `tangled` (text), `qnt` (text), `line` (number), and `col` (number); returns optional number.*

```mermaid
flowchart TD
    s1(["originalColumn"])
    s2["Set was"]
    s1 --> s2
    s3["Set is"]
    s2 --> s3
    s4{"the was is the is?"}
    s3 --> s4
    s5["Return col"]
    s4 -- "Yes" --> s5
    s6["Set head"]
    s4 --> s6
    s7["For head was.length && head is.length && was[…"]
    s6 --> s7
    s8{"the col is below the head?"}
    s7 --> s8
    s9["Return col"]
    s8 -- "Yes" --> s9
    s10["Set tail"]
    s8 --> s10
    s11["For tail was.length - head && tail is.length …"]
    s10 --> s11
    s12(["Return col = is.length - tail ? col - (is.…"])
    s11 --> s12
```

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

*Takes `text` (text); returns text.*

```mermaid
flowchart TD
    s1(["bareQuint"])
    s2["scan(text)"]
    s1 --> s2
    s3["Set out"]
    s2 --> s3
    s4["Set start"]
    s3 --> s4
    s5["Set in code"]
    s4 --> s5
    s6["For let i = 0; i text.length; i++"]
    s5 --> s6
    s7{"the text's length exceeds the start?"}
    s6 --> s7
    s8["Appends inCode ? text.slice(start) : .repea…"]
    s7 -- "Yes" --> s8
    s9["Joins out with"]
    s7 --> s9
```

- Calls `scan(text)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Sets the out to an empty list.
- Sets the start to 0.
- Sets the in code to false.
- For let i = 0; i < text.length; i++:
  - Sets the keep to whether `(mask[i] & SCAN_CODE)` is not 0 or `text.charCodeAt(i)` is 10.
  - When the keep is not the in code:
    - If `i` exceeds the start, appends `inCode ? text.slice(start, i) : " ".repeat(i - start)` to the out.
    - Updates the start to `i`.
    - Updates the in code to the keep.
- If the text's length exceeds the start, appends `inCode ? text.slice(start) : " ".repeat(text.length - start)` to the out.
- Joins `out` with "".

*Source: [parse.ts:434–449](../../../../packages/vibestack/src/parse.ts#L434-L449)*

### `expandBuiltins(text, module)`

Expand total collection operations without moving the source lines.

*Takes `text` (text) and `module` (text); returns `{ text: string; names: string[]; }`.*

- Returns `{ text, names: [] }` if `!HAS_BUILTIN.test(text)`.
- Calls `scan(text)` (Which characters of Quint are code, as opposed to part of a string or a comment, which are comments, which are in a string, its quotes included, and what is still open at the end. A string ends at its next quote: Quint's have no escapes.).
- Sets the used to `new Set<string>()`.
- Calls `text.replace(/\.(\w+)\s*\(/g, (call, name: string, at: number) => ((mask[at] & SCAN_COD…`.
- Returns an object containing `text`, `n`, and `module`.

*Source: [parse.ts:452–458](../../../../packages/vibestack/src/parse.ts#L452-L458)*

### `specFiles(root)`

All Markdown sources under spec/, without reading unfinished contents.

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["specFiles"])
    s2["loadConfig(root)"]
    s1 --> s2
    s3["Builds path from root / specConfig.dir"]
    s2 --> s3
    s4["Set files"]
    s3 --> s4
    s5["Set walk(folder)"]
    s4 --> s5
    s6{"fs.existsSync(dir)?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8(["Return files"])
    s6 --> s8
```

- Calls `loadConfig(root)`.
- Builds a temporary path alongside the destination.
- Sets the files to an empty list.
- Helper **`walk(folder)`:**
  - Walks through each entry in `fs.readdirSync(folder, { withFileTypes: true }).sort((a, b)…`:
    - Builds a temporary path alongside the destination.
    - Joins `path.relative(root, file).split(path.sep)` with "/".
    - When `!(isExcludedSpecPath(rel, specConfig))`:
      - Throws an error (`${rel}: specs and their directories cannot be symbolic links`) if `entry.isSymbolicLink()`.
      - When `entry.isDirectory()`:
        - Calls `walk(file)`.
      - Otherwise:
        - If `entry.isFile()` and its name ends with ".md", appends the direction to the files.
- When `fs.existsSync(dir)`:
  - Throws an error (`${specConfig.dir}/: the spec directory cannot be a symbolic link`) if `fs.lstatSync(dir).isSymbolicLink()`.
  - Calls `walk(dir)`.
- Returns the files.

*Source: [parse.ts:461–480](../../../../packages/vibestack/src/parse.ts#L461-L480)*

### `readSpecs(root, texts?, ownerName?)`

Every spec after its imports; text snapshots also support Studio's unpublished changes.

*Takes `root` (text), optional `texts` (map from text to text), and optional `ownerName` (text); returns list of `Spec`.*

- Calls `loadConfig(root)`.
- Sets the spec directory to the spec config's directory.
- Sets the files to `texts ? Object.keys(texts).filter((file) => !isExcludedSpecPath(file, specConfig)).…`.
- Sets the available to `new Set(files)`.
- Throws an error (`there are no specs: ${path.join(root, specDir)} holds no .md file`) if the files' length is missing.
- Sets the all to an empty list.
- Sets the by file to `new Map<string, Spec>()`.
- Sets the by name to `new Map<string, Spec>()`.
- Helper **`add(spec)`:**
  - Throws an error if the spec's name is "machine" and the spec's file is not a std.
  - Looks up the spec's name in the by name.
  - Throws an error if the previous exists.
  - Appends the spec to the all.
  - Saves the spec's file in the by file.
  - Saves the spec's name in the by name.
  - Returns the spec.
- Walks through each file in the files:
  - If the owner name is missing or the file starts with `${specDir}/${ownerName}/`, calls `add(parseSpecInternal(root, file, texts?.[file], specDir, true))`.
- Throws an error (`${ownerName}: no specs under ${specDir}/${ownerName}/`) if the all's length is missing.
- Calls `all.slice()`.
- Helper **`resolveTarget(spec, target, line, library, allowExcluded)`:**
  - Helper **`fail(reason)`** — Throws an error (`${spec.file}:${line}: ${target}: ${reason}`).
  - Sets the link to nothing (`undefined`).
  - Tries to updates the link to `decodeURIComponent(target.split(/[?#]/, 1)[0])`; if that fails, delegates to `fail("invalid path encoding")`.
  - If the link is missing or `link.includes("\\")` or `link.includes("\0")` or `path.posix.isAbsolute(link)` or `/^[a-z][a-z0-9+.-]*:/i.test(link)`, delegates to `fail(`use a relative path within ${specDir}/`)`.
  - Sets the scope to "std" when the spec's file is a std, otherwise the spec directory.
  - Calls `path.posix.normalize(path.posix.join(path.posix.dirname(spec.file), link)).replace(/\/$…`.
  - If the dest is not the scope and the dest does not start with `${scope}/`, delegates to `fail(`the target must stay within ${scope}/`)`.
  - When the spec's file is not a std and `isExcludedSpecPath(dest, specConfig)`:
    - Returns nothing (`undefined`) if the allow excluded exists.
    - Delegates to `fail("target is inside an excluded spec directory")`.
  - Sets the candidates to `[dest]` when `path.posix.extname(dest)`, otherwise `[`${dest}.md`, `${dest}/index.md`]`.
  - Calls `candidates.flatMap((file) => { const existing = byFile.get(file); if (existing !== unde…`.
  - When the found's length is missing and the library exists or the spec's file is a std:
    - Calls `path.posix.relative(specDir, dest).replace(/\.md$/, "")`.
    - Sets the sibling to `link.match(/^(?:\.\/)?([a-z][A-Za-z0-9]*)(?:\.md)?$/)` (falling back to `(isKind({ name: below.spli…`).
    - Sets the bundled to the candidates when the spec's file is a std, otherwise `sibling ? [`std/${sibling[1]}.md`] : []`.
    - Walks through each file in the bundled:
      - If `fs.existsSync(located(root, file))`, appends `byFile.get(file)` (falling back to `add(parseSpecInternal(root, file, undef…`) to the found.
  - If the found's length is not 1, delegates to `fail(found.length ? "the path is ambiguous: name the .md file" : "no spec at this path …`.
  - Returns the first item in the found.
- Walks through each spec in the all:
  - Sets the replacements to an empty list.
  - Sets the imports to `importSources.get(spec)` (falling back to an empty list).
  - Updates `spec.uses = imports.map((imported) => { if (!imported.target) throw new…`.
  - Splits `spec.tangled` on "\n".
  - Walks through each item in `replacements.sort((a, b) => b.line - a.line || b.column - a…`:
    - Updates `lines[line - 1] = lines[line - 1].slice(0, column) + value + lines[line - 1].…`.
  - Transforms each item of the lines.
  - Helper **`hold(from, to)`:**
    - For let i = from; i <= to; i++:
      - Updates `held[i] = lines[i]`.
      - Updates `lines[i] = ""`.
  - When the spec is not a kind:
    - Filters its uses to items where `isKind(byName.get(use.module)!)`.
    - Sets the typed to `new Map(kinds.flatMap((use) => [...bareQuint(byName.get(use.module)!.tangled).match…`.
    - Walks through each entry (`at` and `use`) in `spec.uses.entries()`:
      - If `kinds.includes(use)`, calls `hold(imports[at].line - 1, (imports[at].pathLine ?? imports[at].line) - 1)`.
    - Sets the quint to `quintLines.get(spec)` (falling back to an empty list).
    - Helper **`starts(i)`** — Returns `quint[i] ? lines[i].match(/^(\s*)(?:pure\s+)?(?:def|val|type|const|import)\s+(\w+)(?:\s*:…`.
    - For let i = 0; i < lines.length; i++:
      - Calls `starts(i)`.
      - When the start exists or `!/^\s*pure\s+val\s/.test(lines[i])` or the typed does not contain `start[3]`:
        - Sets the end to `i`.
        - While `quint[end + 1]` and `!((starts(end + 1)?.[1].length ?? Infinit…`:
          - Increments the end.
        - Appends `{ name: start[2], type: start[3], line: i + 1 }` to its instances.
        - Calls `hold(i, end)`.
        - Updates `i` to the end.
    - Updates `spec.kinds = kinds`.
    - Updates `spec.uses = spec.uses.filter((use) => !kinds.includes(use))`.
    - Updates `spec.held = held.join("\n")`.
  - Updates `spec.imports = spec.uses.map((i) => i.module)`.
  - Tries to call `finish(spec, replacements.length || spec.kinds.length ? lines.join("\n") : spec.tangled)` (Set what follows from a spec's final Quint: the text Quint reads, the definitions added for builtins, and its code.); if that fails, throws an error.
  - Updates `spec.links = [...new Set(spec.references.flatMap(({ target, line }) => {…`.
- Sets the ordered to an empty list.
- Sets the visited to `new Set<Spec>()`.
- Sets the trail to an empty list.
- Sets the in trail to `new Set<string>()`.
- Helper **`visit(spec)`:**
  - Returns if the visited already contains the spec.
  - Throws an error if the in trail already contains the spec's name.
  - Appends the spec's name to the trail.
  - Adds the spec's name to the in trail.
  - Walks through each name in `[...spec.imports, ...spec.kinds.map((kind) => kind.module)]`:
    - Calls `visit(byName.get(name)!)`.
  - Removes the spec's name from the in trail.
  - Calls `trail.pop()`.
  - Adds the spec to the visited.
  - Appends the spec to the ordered.
- Calls `roots.forEach(visit)`.
- Sets the owners and imports to the ordered's length.
- Calls `all.slice(roots.length).forEach(visit)`.
- Returns whether the owner name is `undefined ? ordered : ordered.slice(0, ownersAndImports)`.

*Source: [parse.ts:483–602](../../../../packages/vibestack/src/parse.ts#L483-L602)*
