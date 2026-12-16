# rust-lex.ts

*Source: [packages/vibestack/src/testing/rust-lex.ts](../../../../../packages/vibestack/src/testing/rust-lex.ts) · TypeScript · rev `a8a16fa275e9`*

## Types & Contracts

- **`RustInclude`** *(interface)* — `path: string`, `manifest: boolean`, `source: boolean` · [rust-lex.ts:128–132](../../../../../packages/vibestack/src/testing/rust-lex.ts#L128-L132)
- **`RustUse`** *(interface)* — `path: string[]`, `name: string`, `line: number` · [rust-lex.ts:183–187](../../../../../packages/vibestack/src/testing/rust-lex.ts#L183-L187)

## Behavior

### `rustLex(text)`

*Takes `text` (`string`); returns `{ comments: [number, number][]; code: string[]; }`.*

- Sets `comments` to `[]`.
- Sets `code` to `[]`.
- Sets `special` to `/\/\/|\/\*|(?:\b[bc]?r(#+)?)?"|'(?:\\(?:u\{[\da-fA-F_]+\}|x[\da-fA-F]{2}|.)|[^'\\\n…`.
- Sets `block` to `/\/\*|\*\//g`.
- Sets `last` to `0`.
- **For let match; (match = special.exec(text)); :**
  - Sets `start` to `match.index`.
  - Sets `token` to `match[0]`.
  - Sets `end` to `special.lastIndex`.
  - **If** `token` is "//":
    - Calls `text.indexOf("\n", end)` (as `newline`).
    - Updates `end = newline < 0 ? text.length : newline`.
    - Appends `[start, end]` to `comments`.
  - **Otherwise:**
    - **If** `token` is "/*":
      - Updates `block.lastIndex = end`.
      - Sets `depth` to `1`.
      - **For depth > 0:**
        - Calls `block.exec(text)` (as `nested`).
        - **If** `nested` is missing or false:
          - Updates `end = text.length`.
          - Exits the loop.
        - Updates `depth += nested[0] === "/*" ? 1 : -1`.
        - Updates `end = block.lastIndex`.
      - Appends `[start, end]` to `comments`.
    - **Otherwise:**
      - **If** `token` is '"':
        - **For end < text.length:**
          - Sets `ch` to `text[end++]`.
          - **If** `ch` is "\\":
            - Increments `end`.
          - **Otherwise:**
            - If `ch` is '"', exits the loop.
      - **Otherwise:**
        - **If** `token` does not start with `"'"`:
          - Sets `delimiter` to `'"' + (match[1] ?? "")`.
          - Calls `text.indexOf(delimiter, end)` (as `close`).
          - Updates `end = close < 0 ? text.length : close + delimiter.length`.
  - Appends `text.slice(last, start)` to `code`.
  - Updates `last = special.lastIndex = end`.
- Appends `text.slice(last)` to `code`.
- Returns `{ comments, code: code.join("").split("\n") }`.

*Source: [rust-lex.ts:4–44](../../../../../packages/vibestack/src/testing/rust-lex.ts#L4-L44)*

### `rustCodeLines(text)`

*Takes `text` (`string`); returns `string[]`.*

Returns `rustLex(text).code`.

*Source: [rust-lex.ts:46](../../../../../packages/vibestack/src/testing/rust-lex.ts#L46)*

### `rustPathLiteral(text)`

*Takes `text` (`string`); returns `string | undefined`.*

- Calls `/^\s*(?:r(#*))?"([^"\r\n]+)"\1\s*,?\s*[)\]}]/.exec(text)` (as `literal`).
- Returns `undefined` if `literal` is missing or false.
- Sets `value` to `literal[2]`.
- Returns `value` if `literal[1]` is not `undefined`.
- Returns `undefined` if `value.replaceAll("\\\\", "").includes("\\")`.
- Returns the result of `value.replaceAll("\\\\", "\\")`.

*Source: [rust-lex.ts:48–55](../../../../../packages/vibestack/src/testing/rust-lex.ts#L48-L55)*

### `rustModules(file, raw, code?)`

*Takes `file` (`string`), `raw` (`string`), and optional `code` (`string`); returns `Generator<{ name: string; candidates: any[]; explicit: boolean; }, void, unknown>`.*

- Calls `path.dirname(file)` (as `dir`).
- Calls `path.basename(file, ".rs")` (as `stem`).
- Sets `integration` to `path.basename(dir) === "tests" && fs.existsSync(path.join(dir, "..", "Cargo.toml"))`.
- Sets `bases` to `[dir]` when `integration` or `["main", "lib", "mod"].includes(stem)`, otherwise `[path.join(dir, stem…`.
- **For each `match` in `code.matchAll(/^[ \t]*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]…`:**
  - Sets `name` to `match[1]`.
  - Calls `/#\s*\[\s*path\s*=/.exec(match[0])` (as `override`).
  - **If** `override`:
    - Calls `rustPathLiteral(raw.slice(match.index + override.index + override[0].length))` (as `literal`).
    - Reads `yield { name, candidates: literal ? [path.resolve(dir, literal)] : [], explicit: tr…`.
  - **Otherwise:**
    - Reads `yield { name, candidates: bases.flatMap((base) => [path.join(base, name + ".rs"), p…`.

*Source: [rust-lex.ts:57–72](../../../../../packages/vibestack/src/testing/rust-lex.ts#L57-L72)*

### `rustTestModule(file)`

*Takes `file` (`string`); returns `{ entry: any; entries: any[]; ambiguous: boolean; prefix: string; } | undefined`.*

- Calls `path.dirname(file)` (as `crate`).
- **For !fs.existsSync(path.join(crate, "Cargo.toml")):**
  - Returns `undefined` if `crate` is `path.dirname(crate)` or `fs.existsSync(path.join(crate, ".git"))`.
  - Updates `crate = path.dirname(crate)`.
- Calls `path.relative(crate, file).split(path.sep).join("/")` (as `relative`).
- Calls `/^(src(?:\/bin\/[^/]+)?|tests\/[^/]+)\/(.+)\.rs$/.exec(relative)` (as `source`).
- Returns `undefined` if `source` is missing or false or `/^(?:main|lib|bin\/[^/]+)$/.test(source[2]!)`.
- Calls `path.join(crate, source[1]!)` (as `directory`).
- Calls `path.dirname(directory)` (as `parentDir`).
- Sets `integration` to `path.basename(parentDir) === "tests"`.
- Calls `(integration ? ["main.rs"] : ["lib.rs", "main.rs"]).map((name) => path.join(directory, …` (as `entries`).
- **If** `integration` and `fs.existsSync(parentDir)`:
  - **For each `sibling` in `fs.readdirSync(parentDir, { withFileTypes: true })`:**
    - If `sibling.isFile()` and `sibling.name` ends with `".rs"`, appends `path.join(parentDir, sibling.name)` to `entries`.
- Sets `matches` to `[]`.
- **For each `entry` in `entries`:**
  - Sets `current` to `entry`.
  - Sets `ambiguous` to `false`.
  - Sets `prefix` to `[]`.
  - Sets `visited` to `new Set<string>()`.
  - **For !visited.has(current):**
    - Calls `visited.add(current)`.
    - Sets `modules` to `[...rustModules(current, fs.readFileSync(current, "utf8"))]`.
    - Sets `parent` to `undefined`.
    - **For each `{ name, candidates }` in `modules`:**
      - Finds the matching item in `candidates` ((p) => fs.existsSync(p)) (as `candidate`).
      - If `candidate` is missing or false, skips to the next iteration.
      - Sets `base` to `path.dirname(candidate)` when `path.basename(candidate)` is "mod.rs", otherwise `candidate.slice(0…`.
      - Sets `ancestor` to `file.startsWith(base + path.sep) && base.startsWith(path.dirname(entry) + path.sep)`.
      - If `candidate` is not `file` and `ancestor` is missing or false, skips to the next iteration.
      - Updates `ambiguous ||= modules.some((other) => other.name === name && !other.candi…`.
      - Appends `name` to `prefix`.
      - **If** `candidate` is `file`:
        - Appends `{ entry, prefix: prefix.join("::") + "::", ambiguous }` to `matches`.
        - Exits the loop.
      - Updates `parent = candidate`.
      - Exits the loop.
    - If `parent` is missing or false, exits the loop.
    - Updates `current = parent`.
- Sets `first` to `matches[0]`.
- Returns `{ ...first, entries: matches.map((match) => match.entry), ambiguous: first.ambiguous || m…` if `first`.
- Returns `entries.length && !integration ? { entry: entries[0]!, entries, ambiguous: false, prefix:…`.

*Source: [rust-lex.ts:74–126](../../../../../packages/vibestack/src/testing/rust-lex.ts#L74-L126)*

### `rustIncludes(text, code?)`

*Takes `text` (`string`) and optional `code` (`string`); returns `(RustInclude | undefined)[]`.*

- Returns `[]` if `!text.includes("include")` and `!text.includes("path")`.
- Sets `files` to `[]`.
- Sets `source` to `code ?? rustCodeLines(text).join("\n")`.
- **If** `source.includes("path")`:
  - Sets `depth` to `0`.
  - **For each `attr` in `source.matchAll(/[{}]|#\s*\[\s*(?:cfg_attr\s*\([^\]]*?,\s*)…`:**
    - **If** `attr[0]` is "{":
      - Increments `depth`.
    - **Otherwise:**
      - **If** `attr[0]` is "}":
        - Decrements `depth`.
      - **Otherwise:**
        - Sets `literal` to `depth === 0 && rustPathLiteral(text.slice(attr.index + attr[0].length))`.
        - Appends `literal ? { path: literal, manifest: false, source: true } …` to `files`.
- **For each `call` in `source.matchAll(/\binclude(_str|_bytes)?\s*!\s*[([{]/g)`:**
  - Calls `text.slice(call.index + call[0].length)` (as `expr`).
  - Calls `rustPathLiteral(expr)` (as `literal`).
  - **If** `literal`:
    - Appends `{ path: literal, manifest: false, source: !call[1] }` to `files`.
    - Skips to the next iteration.
  - Calls `/^\s*concat!\s*\(\s*env!\s*\(\s*"CARGO_MANIFEST_DIR"\s*\)\s*,\s*"\/([^"\\\r\n]+)"\s*,?\…` (as `cargo`).
  - Appends `cargo ? { path: cargo[1]!, manifest: true, source: !call[1]…` to `files`.
- Returns `files`.

*Source: [rust-lex.ts:134–160](../../../../../packages/vibestack/src/testing/rust-lex.ts#L134-L160)*

### `resolveRustInclude(root, file, include)`

*Takes `root` (`string`), `file` (`string`), and `include` (`RustInclude | undefined`); returns `string | undefined`.*

- Returns `undefined` if `include` is missing or false.
- Calls `path.dirname(file)` (as `dir`).
- **If** `include.manifest`:
  - **For !fs.existsSync(path.join(dir, "Cargo.toml")):**
    - Returns `undefined` if `dir` is `root` or `dir` is `path.dirname(dir)`.
    - Updates `dir = path.dirname(dir)`.
- Calls `path.resolve(dir, include.path)` (as `asset`).
- Calls `path.relative(root, asset)` (as `rel`).
- Returns `undefined` if `rel` is missing or false or `rel` is ".." or `rel` starts with `".." + path.sep` or `path.isAbsolute(rel)`.
- **Tries the following:**
  - Returns `undefined` if `!fs.statSync(asset, { throwIfNoEntry: false })?.isFile()`.
  - Sets `raw` to `include.path` when `path.isAbsolute(include.path)`, otherwise ``${dir}${path.sep}${include.path}``.
  - Returns `fs.realpathSync.native(raw) === path.resolve(fs.realpathSync.native(root), rel) ? asset :…`.
  **On failure:**
    - Returns `undefined`.

*Source: [rust-lex.ts:162–181](../../../../../packages/vibestack/src/testing/rust-lex.ts#L162-L181)*

### `rustPaths(code, qualified)`

*Takes `code` (`string`) and `qualified` (`boolean`); returns `RustUse[]`.*

- Calls `code.replace(/\br#(?=[A-Za-z_])/g, "")` (as `source`).
- Sets `uses` to `[]`.
- Sets `line` to `1`.
- Sets `offset` to `0`.
- **For each `match` in `source.matchAll(/\b(?:use|extern\s+crate)\s+([^;]+);/g)`:**
  - **For offset < match.index:**
    - If `source[offset++]` is "\n", increments `line`.
  - Sets `tokens` to `match[1]!.match(/[A-Za-z_]\w*|[*{},]/g) ?? []`.
  - Sets `prefixes` to `[]`.
  - Sets `path` to `[]`.
  - **For let i = 0; i < tokens.length; i++:**
    - Sets `token` to `tokens[i]`.
    - **If** `token` is "{":
      - Appends `path.length` to `prefixes`.
    - **Otherwise:**
      - **If** `token` is "}":
        - Updates `path.length = prefixes.pop() ?? 0`.
      - **Otherwise:**
        - **If** `token` is ",":
          - Updates `path.length = prefixes.at(-1) ?? 0`.
        - **Otherwise:**
          - If `token` is not "self" or `path.length` is missing or false, appends `token` to `path`.
          - Sets `next` to `tokens[i + 1]`.
          - If `next` and `next` is not "as" and `next` is not "," and `next` is not "}", skips to the next iteration.
          - Sets `name` to `tokens[i += 2]` when `next` is "as", otherwise `path.at(-1)`.
          - If `name`, appends `{ path: [...path], line, name }` to `uses`.
- Returns `uses` if `qualified` is missing or false.
- Calls `source.replace(/\b(?:use|extern\s+crate)\s+[^;]+;/g, (m) => m.replace(/[^\n]/g, " "))` (as `withoutImports`).
- Updates `line = 1`.
- Updates `offset = 0`.
- **For each `match` in `withoutImports.matchAll(/\b[A-Za-z_]\w*(?:\s*::\s*[A-Za-z_]…`:**
  - **For offset < match.index:**
    - If `source[offset++]` is "\n", increments `line`.
  - Calls `match[0].split(/\s*::\s*/)` (as `parts`).
  - Appends `{ path: parts, name: parts.at(-1)!, line }` to `uses`.
- Returns `uses`.

*Source: [rust-lex.ts:189–223](../../../../../packages/vibestack/src/testing/rust-lex.ts#L189-L223)*
