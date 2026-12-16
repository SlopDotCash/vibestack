# rust-lex.ts

*Source: [packages/vibestack/src/testing/rust-lex.ts](../../../../../packages/vibestack/src/testing/rust-lex.ts) · TypeScript · rev `a8a16fa275e9`*

## Types & Contracts

- **`RustInclude`** *(interface)* — `path: string`, `manifest: boolean`, `source: boolean` · [rust-lex.ts:128–132](../../../../../packages/vibestack/src/testing/rust-lex.ts#L128-L132)
- **`RustUse`** *(interface)* — `path: string[]`, `name: string`, `line: number` · [rust-lex.ts:183–187](../../../../../packages/vibestack/src/testing/rust-lex.ts#L183-L187)

## Behavior

### `rustLex(text)`

*Takes `text: string`; returns `{ comments: [number, number][]; code: string[]; }`.*

- Computes `comments` as `[]`.
- Computes `code` as `[]`.
- Computes `special` as `/\/\/|\/\*|(?:\b[bc]?r(#+)?)?"|'(?:\\(?:u\{[\da-fA-F_]+\}|x[\da-fA-F]{2}|.)|[^'\\\n…`.
- Computes `block` as `/\/\*|\*\//g`.
- Computes `last` as `0`.
- **For let match; (match = special.exec(text)); :**
  - Computes `start` as `match.index`.
  - Computes `token` as `match[0]`.
  - Computes `end` as `special.lastIndex`.
  - **If** `token` is "//":
    - Calls `text.indexOf("\n", end)` (as `newline`).
    - Updates `end = newline < 0 ? text.length : newline`.
    - Calls `comments.push([start, end])`.
  - **Otherwise:**
    - **If** `token` is "/*":
      - Updates `block.lastIndex = end`.
      - Computes `depth` as `1`.
      - **For depth > 0:**
        - Calls `block.exec(text)` (as `nested`).
        - **If** `nested` is missing or false:
          - Updates `end = text.length`.
          - Reads `break;`.
        - Updates `depth += nested[0] === "/*" ? 1 : -1`.
        - Updates `end = block.lastIndex`.
      - Calls `comments.push([start, end])`.
    - **Otherwise:**
      - **If** `token` is '"':
        - **For end < text.length:**
          - Computes `ch` as `text[end++]`.
          - **If** `ch` is "\\":
            - Increments `end`.
          - **Otherwise:**
            - If `ch` is '"', reads `break;`.
      - **Otherwise:**
        - **If** `!token.startsWith("'")`:
          - Computes `delimiter` as `'"' + (match[1] ?? "")`.
          - Calls `text.indexOf(delimiter, end)` (as `close`).
          - Updates `end = close < 0 ? text.length : close + delimiter.length`.
  - Calls `code.push(text.slice(last, start), text.slice(start, end).replace(/[^\r\n]/g, " "))`.
  - Updates `last = special.lastIndex = end`.
- Calls `code.push(text.slice(last))`.
- Returns `{ comments, code: code.join("").split("\n") }`.

*Source: [rust-lex.ts:4–44](../../../../../packages/vibestack/src/testing/rust-lex.ts#L4-L44)*

### `rustCodeLines(text)`

*Takes `text: string`; returns `string[]`.*

Returns `rustLex(text).code`.

*Source: [rust-lex.ts:46](../../../../../packages/vibestack/src/testing/rust-lex.ts#L46)*

### `rustPathLiteral(text)`

*Takes `text: string`; returns `string | undefined`.*

- Calls `/^\s*(?:r(#*))?"([^"\r\n]+)"\1\s*,?\s*[)\]}]/.exec(text)` (as `literal`).
- Returns `undefined` if `literal` is missing or false.
- Computes `value` as `literal[2]`.
- Returns `value` if `literal[1]` is not `undefined`.
- Returns `undefined` if `value.replaceAll("\\\\", "").includes("\\")`.
- Returns the result of `value.replaceAll("\\\\", "\\")`.

*Source: [rust-lex.ts:48–55](../../../../../packages/vibestack/src/testing/rust-lex.ts#L48-L55)*

### `rustModules(file, raw, code)`

*Takes `file: string`, `raw: string`, `code: string`; returns `Generator<{ name: string; candidates: any[]; explicit: boolean; }, void, unknown>`.*

- Calls `path.dirname(file)` (as `dir`).
- Calls `path.basename(file, ".rs")` (as `stem`).
- Computes `integration` as `path.basename(dir) === "tests" && fs.existsSync(path.join(dir, "..", "Cargo.toml"))`.
- Computes `bases` as `integration || ["main", "lib", "mod"].includes(stem) ? [dir] : [path.join(dir, stem…`.
- **For const match of code.matchAll(/^[ \t]*(?:#\s*\[[^\]]*\]\s*)*(?:pu…:**
  - Computes `name` as `match[1]`.
  - Calls `/#\s*\[\s*path\s*=/.exec(match[0])` (as `override`).
  - **If** `override`:
    - Calls `rustPathLiteral(raw.slice(match.index + override.index + override[0].length))` (as `literal`).
    - Reads `yield { name, candidates: literal ? [path.resolve(dir, literal)] : [], explicit: tr…`.
  - **Otherwise:**
    - Reads `yield { name, candidates: bases.flatMap((base) => [path.join(base, name + ".rs"), p…`.

*Source: [rust-lex.ts:57–72](../../../../../packages/vibestack/src/testing/rust-lex.ts#L57-L72)*

### `rustTestModule(file)`

*Takes `file: string`; returns `{ entry: any; entries: any[]; ambiguous: boolean; prefix: string; } | undefined`.*

- Calls `path.dirname(file)` (as `crate`).
- **For !fs.existsSync(path.join(crate, "Cargo.toml")):**
  - Returns `undefined` if `crate` is `path.dirname(crate)` or `fs.existsSync(path.join(crate, ".git"))`.
  - Updates `crate = path.dirname(crate)`.
- Calls `path.relative(crate, file).split(path.sep).join("/")` (as `relative`).
- Calls `/^(src(?:\/bin\/[^/]+)?|tests\/[^/]+)\/(.+)\.rs$/.exec(relative)` (as `source`).
- Returns `undefined` if `source` is missing or false or `/^(?:main|lib|bin\/[^/]+)$/.test(source[2]!)`.
- Calls `path.join(crate, source[1]!)` (as `directory`).
- Calls `path.dirname(directory)` (as `parentDir`).
- Computes `integration` as `path.basename(parentDir) === "tests"`.
- Calls `(integration ? ["main.rs"] : ["lib.rs", "main.rs"]).map((name) => path.join(directory, …` (as `entries`).
- **If** `integration` and `fs.existsSync(parentDir)`:
  - **For const sibling of fs.readdirSync(parentDir, { withFileTypes: true }):**
    - If `sibling.isFile()` and `sibling.name.endsWith(".rs")`, calls `entries.push(path.join(parentDir, sibling.name))`.
- Computes `matches` as `[]`.
- **For const entry of entries:**
  - Computes `current` as `entry`.
  - Computes `ambiguous` as `false`.
  - Computes `prefix` as `[]`.
  - Computes `visited` as `new Set<string>()`.
  - **For !visited.has(current):**
    - Calls `visited.add(current)`.
    - Computes `modules` as `[...rustModules(current, fs.readFileSync(current, "utf8"))]`.
    - Computes `parent` as `undefined`.
    - **For const { name, candidates } of modules:**
      - Calls `candidates.find((p) => fs.existsSync(p))` (as `candidate`).
      - If `candidate` is missing or false, reads `continue;`.
      - Computes `base` as `path.basename(candidate) === "mod.rs" ? path.dirname(candidate) : candidate.slice(0…`.
      - Computes `ancestor` as `file.startsWith(base + path.sep) && base.startsWith(path.dirname(entry) + path.sep)`.
      - If `candidate` is not `file` and `ancestor` is missing or false, reads `continue;`.
      - Updates `ambiguous ||= modules.some((other) => other.name === name && !other.candi…`.
      - Calls `prefix.push(name)`.
      - **If** `candidate` is `file`:
        - Calls `matches.push({ entry, prefix: prefix.join("::") + "::", ambiguous })`.
        - Reads `break;`.
      - Updates `parent = candidate`.
      - Reads `break;`.
    - If `parent` is missing or false, reads `break;`.
    - Updates `current = parent`.
- Computes `first` as `matches[0]`.
- Returns `{ ...first, entries: matches.map((match) => match.entry), ambiguous: first.ambiguous || m…` if `first`.
- Returns `entries.length && !integration ? { entry: entries[0]!, entries, ambiguous: false, prefix:…`.

*Source: [rust-lex.ts:74–126](../../../../../packages/vibestack/src/testing/rust-lex.ts#L74-L126)*

### `rustIncludes(text, code?)`

*Takes `text: string`, `code: string`; returns `(RustInclude | undefined)[]`.*

- Returns `[]` if `!text.includes("include")` and `!text.includes("path")`.
- Computes `files` as `[]`.
- Computes `source` as `code ?? rustCodeLines(text).join("\n")`.
- **If** `source.includes("path")`:
  - Computes `depth` as `0`.
  - **For const attr of source.matchAll(/[{}]|#\s*\[\s*(?:cfg_attr\s*\([^…:**
    - **If** `attr[0]` is "{":
      - Increments `depth`.
    - **Otherwise:**
      - **If** `attr[0]` is "}":
        - Decrements `depth`.
      - **Otherwise:**
        - Computes `literal` as `depth === 0 && rustPathLiteral(text.slice(attr.index + attr[0].length))`.
        - Calls `files.push(literal ? { path: literal, manifest: false, source: true } : undefined)`.
- **For const call of source.matchAll(/\binclude(_str|_bytes)?\s*!\s*[(…:**
  - Calls `text.slice(call.index + call[0].length)` (as `expr`).
  - Calls `rustPathLiteral(expr)` (as `literal`).
  - **If** `literal`:
    - Calls `files.push({ path: literal, manifest: false, source: !call[1] })`.
    - Reads `continue;`.
  - Calls `/^\s*concat!\s*\(\s*env!\s*\(\s*"CARGO_MANIFEST_DIR"\s*\)\s*,\s*"\/([^"\\\r\n]+)"\s*,?\…` (as `cargo`).
  - Calls `files.push(cargo ? { path: cargo[1]!, manifest: true, source: !call[1] } : undefined)`.
- Returns `files`.

*Source: [rust-lex.ts:134–160](../../../../../packages/vibestack/src/testing/rust-lex.ts#L134-L160)*

### `resolveRustInclude(root, file, include)`

*Takes `root: string`, `file: string`, `include: RustInclude | undefined`; returns `string | undefined`.*

- Returns `undefined` if `include` is missing or false.
- Calls `path.dirname(file)` (as `dir`).
- **If** `include.manifest`:
  - **For !fs.existsSync(path.join(dir, "Cargo.toml")):**
    - Returns `undefined` if `dir` is `root` or `dir` is `path.dirname(dir)`.
    - Updates `dir = path.dirname(dir)`.
- Calls `path.resolve(dir, include.path)` (as `asset`).
- Calls `path.relative(root, asset)` (as `rel`).
- Returns `undefined` if `rel` is missing or false or `rel` is ".." or `rel.startsWith(".." + path.sep)` or `path.isAbsolute(rel)`.
- **Tries the following:**
  - Returns `undefined` if `!fs.statSync(asset, { throwIfNoEntry: false })?.isFile()`.
  - Computes `raw` as `path.isAbsolute(include.path) ? include.path : `${dir}${path.sep}${include.path}``.
  - Returns `fs.realpathSync.native(raw) === path.resolve(fs.realpathSync.native(root), rel) ? asset :…`.
  **On failure:**
    - Returns `undefined`.

*Source: [rust-lex.ts:162–181](../../../../../packages/vibestack/src/testing/rust-lex.ts#L162-L181)*

### `rustPaths(code, qualified)`

*Takes `code: string`, `qualified: boolean`; returns `RustUse[]`.*

- Calls `code.replace(/\br#(?=[A-Za-z_])/g, "")` (as `source`).
- Computes `uses` as `[]`.
- Computes `line` as `1`.
- Computes `offset` as `0`.
- **For const match of source.matchAll(/\b(?:use|extern\s+crate)\s+([^;]…:**
  - **For offset < match.index:**
    - If `source[offset++]` is "\n", increments `line`.
  - Computes `tokens` as `match[1]!.match(/[A-Za-z_]\w*|[*{},]/g) ?? []`.
  - Computes `prefixes` as `[]`.
  - Computes `path` as `[]`.
  - **For let i = 0; i < tokens.length; i++:**
    - Computes `token` as `tokens[i]`.
    - **If** `token` is "{":
      - Calls `prefixes.push(path.length)`.
    - **Otherwise:**
      - **If** `token` is "}":
        - Updates `path.length = prefixes.pop() ?? 0`.
      - **Otherwise:**
        - **If** `token` is ",":
          - Updates `path.length = prefixes.at(-1) ?? 0`.
        - **Otherwise:**
          - If `token` is not "self" or `path.length` is missing or false, calls `path.push(token)`.
          - Computes `next` as `tokens[i + 1]`.
          - If `next` and `next` is not "as" and `next` is not "," and `next` is not "}", reads `continue;`.
          - Computes `name` as `next === "as" ? tokens[i += 2] : path.at(-1)`.
          - If `name`, calls `uses.push({ path: [...path], line, name })`.
- Returns `uses` if `qualified` is missing or false.
- Calls `source.replace(/\b(?:use|extern\s+crate)\s+[^;]+;/g, (m) => m.replace(/[^\n]/g, " "))` (as `withoutImports`).
- Updates `line = 1`.
- Updates `offset = 0`.
- **For const match of withoutImports.matchAll(/\b[A-Za-z_]\w*(?:\s*::\s…:**
  - **For offset < match.index:**
    - If `source[offset++]` is "\n", increments `line`.
  - Calls `match[0].split(/\s*::\s*/)` (as `parts`).
  - Calls `uses.push({ path: parts, name: parts.at(-1)!, line })`.
- Returns `uses`.

*Source: [rust-lex.ts:189–223](../../../../../packages/vibestack/src/testing/rust-lex.ts#L189-L223)*
