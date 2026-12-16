# Module Specification: `rust-lex.ts`

- **Source:** `packages/vibestack/src/testing/rust-lex.ts` (TypeScript, rev `a8a16fa275e9`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `RustInclude` | `path: string`, `manifest: boolean`, `source: boolean` | `rust-lex.ts:L128-L132` |
| interface | `RustUse` | `path: string[]`, `name: string`, `line: number` | `rust-lex.ts:L183-L187` |

## Behaviors

### `rustLex` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ comments: [number, number][]; code: string[]; }`

**Execution sequence:**
1. Sets `comments` to `[]`.
2. Sets `code` to `[]`.
3. Sets `special` to `/\/\/|\/\*|(?:\b[bc]?r(#+)?)?"|'(?:\\(?:u\{[\da-fA-F_]+\}|x[\da-fA-F]{2}|.)|[^'\\\n…`.
4. Sets `block` to `/\/\*|\*\//g`.
5. Sets `last` to `0`.
6. **Loops (for)** over `let match; (match = special.exec(text)); `:
   1. Sets `start` to `match.index`.
   2. Sets `token` to `match[0]`.
   3. Sets `end` to `special.lastIndex`.
   4. **If** `token === "//"`:
      1. Stores as `newline`: Calls `text.indexOf("\n", end)`.
      2. Mutates state: end = newline < 0 ? text.length : newline.
      3. Calls `comments.push([start, end])`.
      **Otherwise:**
         1. **If** `token === "/*"`:
            1. Mutates state: block.lastIndex = end.
            2. Sets `depth` to `1`.
            3. **Loops (while)** over `depth > 0`:
               1. Stores as `nested`: Calls `block.exec(text)`.
               2. **If** `!nested`:
                  1. Mutates state: end = text.length.
                  2. **[Opaque expression]** `break;` (`rust-lex.ts:L23`).
               3. Mutates state: depth += nested[0] === "/*" ? 1 : -1.
               4. Mutates state: end = block.lastIndex.
            4. Calls `comments.push([start, end])`.
            **Otherwise:**
               1. **If** `token === '"'`:
                  1. **Loops (while)** over `end < text.length`:
                     1. Sets `ch` to `text[end++]`.
                     2. **If** `ch === "\\"`:
                        1. Mutates state: Increments `end`.
                        **Otherwise:**
                           1. **If** `ch === '"'`:
                              1. **[Opaque expression]** `break;` (`rust-lex.ts:L32`).
                  **Otherwise:**
                     1. **If** `!token.startsWith("'")`:
                        1. Sets `delimiter` to `'"' + (match[1] ?? "")`.
                        2. Stores as `close`: Calls `text.indexOf(delimiter, end)`.
                        3. Mutates state: end = close < 0 ? text.length : close + delimiter.length.
   5. Calls `code.push(text.slice(last, start), text.slice(start, end).replace(/[^\r\n]/g, " "))`.
   6. Mutates state: last = special.lastIndex = end.
7. Calls `code.push(text.slice(last))`.
8. Returns `{ comments, code: code.join("").split("\n") }`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L4-L44`, status: explained)</summary>

- Raw return type: `{ comments: [number, number][]; code: string[]; }`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:4-44` (offsets `57..1545`, hash `96d2c8a89534`)

</details>

### `rustCodeLines` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `rustLex(text).code`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L46`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:46-46` (offsets `1547..1613`, hash `f11fa4ee2a99`)

</details>

### `rustPathLiteral` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `literal`: Calls `/^\s*(?:r(#*))?"([^"\r\n]+)"\1\s*,?\s*[)\]}]/.exec(text)`.
2. **If** `!literal`:
   1. Returns `undefined`.
3. Sets `value` to `literal[2]`.
4. **If** `literal[1] !== undefined`:
   1. Returns `value`.
5. **If** `value.replaceAll("\\\\", "").includes("\\")`:
   1. Returns `undefined`.
6. Returns result of: Calls `value.replaceAll("\\\\", "\\")`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L48-L55`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:48-55` (offsets `1615..1979`, hash `89bdeb64300f`)

</details>

### `rustModules` (exported function)

- **Inputs:** `file: string`, `raw: string`, `code: string`
- **Contract (declared/inferred):** Returns `Generator<{ name: string; candidates: any[]; explicit: boolean; }, void, unknown>`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(file)`.
2. Stores as `stem`: Calls `path.basename(file, ".rs")`.
3. Sets `integration` to `path.basename(dir) === "tests" && fs.existsSync(path.join(dir, "..", "Cargo.toml"))`.
4. Sets `bases` to `integration || ["main", "lib", "mod"].includes(stem) ? [dir] : [path.join(dir, stem…`.
5. **Loops (for-of)** over `const match of code.matchAll(/^[ \t]*(?:#\s*\[[^\]]*\]\s*)*(?:pu…`:
   1. Sets `name` to `match[1]`.
   2. Stores as `override`: Calls `/#\s*\[\s*path\s*=/.exec(match[0])`.
   3. **If** `override`:
      1. Stores as `literal`: Calls `rustPathLiteral(raw.slice(match.index + override.index + override[0].length))`.
      2. **[Opaque expression]** `yield { name, candidates: literal ? [path.resolve(dir, literal)] : [], explicit: tr…` (`rust-lex.ts:L67`).
      **Otherwise:**
         1. **[Opaque expression]** `yield { name, candidates: bases.flatMap((base) => [path.join(base, name + ".rs"), p…` (`rust-lex.ts:L69`).

<details>
<summary>Details & Provenance (`rust-lex.ts:L57-L72`, status: explained)</summary>

- Raw return type: `Generator<{ name: string; candidates: any[]; explicit: boolean; }, void, unknown>`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:57-72` (offsets `1981..2966`, hash `8dc3d4905332`)

</details>

### `rustTestModule` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `{ entry: any; entries: any[]; ambiguous: boolean; prefix: string; } | undefined`

**Execution sequence:**
1. Stores as `crate`: Calls `path.dirname(file)`.
2. **Loops (while)** over `!fs.existsSync(path.join(crate, "Cargo.toml"))`:
   1. **If** `crate === path.dirname(crate) || fs.existsSync(path.join(crate, ".git"))`:
      1. Returns `undefined`.
   2. Mutates state: crate = path.dirname(crate).
3. Stores as `relative`: Calls `path.relative(crate, file).split(path.sep).join("/")`.
4. Stores as `source`: Calls `/^(src(?:\/bin\/[^/]+)?|tests\/[^/]+)\/(.+)\.rs$/.exec(relative)`.
5. **If** `!source || /^(?:main|lib|bin\/[^/]+)$/.test(source[2]!)`:
   1. Returns `undefined`.
6. Stores as `directory`: Calls `path.join(crate, source[1]!)`.
7. Stores as `parentDir`: Calls `path.dirname(directory)`.
8. Sets `integration` to `path.basename(parentDir) === "tests"`.
9. Stores as `entries`: Calls `(integration ? ["main.rs"] : ["lib.rs", "main.rs"]).map((name) => path.join(directory, …`.
10. **If** `integration && fs.existsSync(parentDir)`:
   1. **Loops (for-of)** over `const sibling of fs.readdirSync(parentDir, { withFileTypes: true })`:
      1. **If** `sibling.isFile() && sibling.name.endsWith(".rs")`:
         1. Calls `entries.push(path.join(parentDir, sibling.name))`.
11. Sets `matches` to `[]`.
12. **Loops (for-of)** over `const entry of entries`:
   1. Sets `current` to `entry`.
   2. Sets `ambiguous` to `false`.
   3. Sets `prefix` to `[]`.
   4. Sets `visited` to `new Set<string>()`.
   5. **Loops (while)** over `!visited.has(current)`:
      1. Calls `visited.add(current)`.
      2. Sets `modules` to `[...rustModules(current, fs.readFileSync(current, "utf8"))]`.
      3. Sets `parent` to `undefined`.
      4. **Loops (for-of)** over `const { name, candidates } of modules`:
         1. Stores as `candidate`: Calls `candidates.find((p) => fs.existsSync(p))`.
         2. **If** `!candidate`:
            1. **[Opaque expression]** `continue;` (`rust-lex.ts:L104`).
         3. Sets `base` to `path.basename(candidate) === "mod.rs" ? path.dirname(candidate) : candidate.slice(0…`.
         4. Sets `ancestor` to `file.startsWith(base + path.sep) && base.startsWith(path.dirname(entry) + path.sep)`.
         5. **If** `candidate !== file && !ancestor`:
            1. **[Opaque expression]** `continue;` (`rust-lex.ts:L107`).
         6. Mutates state: ambiguous ||= modules.some((other) => other.name === name && !other.candi….
         7. Calls `prefix.push(name)`.
         8. **If** `candidate === file`:
            1. Calls `matches.push({ entry, prefix: prefix.join("::") + "::", ambiguous })`.
            2. **[Opaque expression]** `break;` (`rust-lex.ts:L112`).
         9. Mutates state: parent = candidate.
         10. **[Opaque expression]** `break;` (`rust-lex.ts:L115`).
      5. **If** `!parent`:
         1. **[Opaque expression]** `break;` (`rust-lex.ts:L117`).
      6. Mutates state: current = parent.
13. Sets `first` to `matches[0]`.
14. **If** `first`:
   1. Returns `{ ...first, entries: matches.map((match) => match.entry), ambiguous: first.ambiguous || m…`.
15. Returns `entries.length && !integration ? { entry: entries[0]!, entries, ambiguous: false, prefix:…`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L74-L126`, status: explained)</summary>

- Raw return type: `{ entry: any; entries: any[]; ambiguous: boolean; prefix: string; } | undefined`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:74-126` (offsets `2968..5624`, hash `c79d02af7053`)

</details>

### `rustIncludes` (exported function)

- **Inputs:** `text: string`, `code?: string`
- **Contract (declared/inferred):** Returns `(RustInclude | undefined)[]`

**Execution sequence:**
1. **If** `!text.includes("include") && !text.includes("path")`:
   1. Returns `[]`.
2. Sets `files` to `[]`.
3. Sets `source` to `code ?? rustCodeLines(text).join("\n")`.
4. **If** `source.includes("path")`:
   1. Sets `depth` to `0`.
   2. **Loops (for-of)** over `const attr of source.matchAll(/[{}]|#\s*\[\s*(?:cfg_attr\s*\([^…`:
      1. **If** `attr[0] === "{"`:
         1. Mutates state: Increments `depth`.
         **Otherwise:**
            1. **If** `attr[0] === "}"`:
               1. Mutates state: Decrements `depth`.
               **Otherwise:**
                  1. Sets `literal` to `depth === 0 && rustPathLiteral(text.slice(attr.index + attr[0].length))`.
                  2. Calls `files.push(literal ? { path: literal, manifest: false, source: true } : undefined)`.
5. **Loops (for-of)** over `const call of source.matchAll(/\binclude(_str|_bytes)?\s*!\s*[(…`:
   1. Stores as `expr`: Calls `text.slice(call.index + call[0].length)`.
   2. Stores as `literal`: Calls `rustPathLiteral(expr)`.
   3. **If** `literal`:
      1. Calls `files.push({ path: literal, manifest: false, source: !call[1] })`.
      2. **[Opaque expression]** `continue;` (`rust-lex.ts:L154`).
   4. Stores as `cargo`: Calls `/^\s*concat!\s*\(\s*env!\s*\(\s*"CARGO_MANIFEST_DIR"\s*\)\s*,\s*"\/([^"\\\r\n]+)"\s*,?\…`.
   5. Calls `files.push(cargo ? { path: cargo[1]!, manifest: true, source: !call[1] } : undefined)`.
6. Returns `files`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L134-L160`, status: explained)</summary>

- Raw return type: `(RustInclude | undefined)[]`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:134-160` (offsets `5709..6964`, hash `805930e625ce`)

</details>

### `resolveRustInclude` (exported function)

- **Inputs:** `root: string`, `file: string`, `include: RustInclude | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!include`:
   1. Returns `undefined`.
2. Stores as `dir`: Calls `path.dirname(file)`.
3. **If** `include.manifest`:
   1. **Loops (while)** over `!fs.existsSync(path.join(dir, "Cargo.toml"))`:
      1. **If** `dir === root || dir === path.dirname(dir)`:
         1. Returns `undefined`.
      2. Mutates state: dir = path.dirname(dir).
4. Stores as `asset`: Calls `path.resolve(dir, include.path)`.
5. Stores as `rel`: Calls `path.relative(root, asset)`.
6. **If** `!rel || rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)`:
   1. Returns `undefined`.
7. **Runs protected scope** with failure handling:
   1. **If** `!fs.statSync(asset, { throwIfNoEntry: false })?.isFile()`:
      1. Returns `undefined`.
   2. Sets `raw` to `path.isAbsolute(include.path) ? include.path : `${dir}${path.sep}${include.path}``.
   3. Returns `fs.realpathSync.native(raw) === path.resolve(fs.realpathSync.native(root), rel) ? asset :…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L162-L181`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:162-181` (offsets `6966..7886`, hash `263a51118ef5`)

</details>

### `rustPaths` (exported function)

- **Inputs:** `code: string`, `qualified: boolean`
- **Contract (declared/inferred):** Returns `RustUse[]`

**Execution sequence:**
1. Stores as `source`: Calls `code.replace(/\br#(?=[A-Za-z_])/g, "")`.
2. Sets `uses` to `[]`.
3. Sets `line` to `1`.
4. Sets `offset` to `0`.
5. **Loops (for-of)** over `const match of source.matchAll(/\b(?:use|extern\s+crate)\s+([^;]…`:
   1. **Loops (while)** over `offset < match.index`:
      1. **If** `source[offset++] === "\n"`:
         1. Mutates state: Increments `line`.
   2. Sets `tokens` to `match[1]!.match(/[A-Za-z_]\w*|[*{},]/g) ?? []`.
   3. Sets `prefixes` to `[]`.
   4. Sets `path` to `[]`.
   5. **Loops (for)** over `let i = 0; i < tokens.length; i++`:
      1. Sets `token` to `tokens[i]`.
      2. **If** `token === "{"`:
         1. Calls `prefixes.push(path.length)`.
         **Otherwise:**
            1. **If** `token === "}"`:
               1. Mutates state: path.length = prefixes.pop() ?? 0.
               **Otherwise:**
                  1. **If** `token === ","`:
                     1. Mutates state: path.length = prefixes.at(-1) ?? 0.
                     **Otherwise:**
                        1. **If** `token !== "self" || !path.length`:
                           1. Calls `path.push(token)`.
                        2. Sets `next` to `tokens[i + 1]`.
                        3. **If** `next && next !== "as" && next !== "," && next !== "}"`:
                           1. **[Opaque expression]** `continue;` (`rust-lex.ts:L207`).
                        4. Sets `name` to `next === "as" ? tokens[i += 2] : path.at(-1)`.
                        5. **If** `name`:
                           1. Calls `uses.push({ path: [...path], line, name })`.
6. **If** `!qualified`:
   1. Returns `uses`.
7. Stores as `withoutImports`: Calls `source.replace(/\b(?:use|extern\s+crate)\s+[^;]+;/g, (m) => m.replace(/[^\n]/g, " "))`.
8. Mutates state: line = 1.
9. Mutates state: offset = 0.
10. **Loops (for-of)** over `const match of withoutImports.matchAll(/\b[A-Za-z_]\w*(?:\s*::\s…`:
   1. **Loops (while)** over `offset < match.index`:
      1. **If** `source[offset++] === "\n"`:
         1. Mutates state: Increments `line`.
   2. Stores as `parts`: Calls `match[0].split(/\s*::\s*/)`.
   3. Calls `uses.push({ path: parts, name: parts.at(-1)!, line })`.
11. Returns `uses`.

<details>
<summary>Details & Provenance (`rust-lex.ts:L189-L223`, status: explained)</summary>

- Raw return type: `RustUse[]`
- Source span: `packages/vibestack/src/testing/rust-lex.ts:189-223` (offsets `7961..9498`, hash `a1407adb5814`)

</details>
