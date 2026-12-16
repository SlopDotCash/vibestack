# rust-lex.ts

*Source: [packages/vibestack/src/testing/rust-lex.ts](../../../../../packages/vibestack/src/testing/rust-lex.ts) · TypeScript · rev `a8a16fa275e9`*

## Overview

```mermaid
flowchart LR
    rustModules["rustModules"]
    rustPathLiteral["rustPathLiteral"]
    rustIncludes["rustIncludes"]
    rustModules --> rustPathLiteral
    rustIncludes --> rustPathLiteral
```

## Data Shapes & Contracts

### `RustInclude` *(Data Shape)* · [rust-lex.ts:128–132](../../../../../packages/vibestack/src/testing/rust-lex.ts#L128-L132)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required |
| **manifest** | yes/no flag | required |
| **source** | yes/no flag | required |

### `RustUse` *(Data Shape)* · [rust-lex.ts:183–187](../../../../../packages/vibestack/src/testing/rust-lex.ts#L183-L187)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | list of text | required |
| **name** | text | required |
| **line** | number | required |

## Behavior

### `rustLex(text)`

*Takes `text` (text); returns `{ comments: [number, number][]; code: string[]; }`.*

```mermaid
flowchart TD
    s1(["rustLex"])
    s2["Set comments"]
    s1 --> s2
    s3["Set code"]
    s2 --> s3
    s4["Set special"]
    s3 --> s4
    s5["Set block"]
    s4 --> s5
    s6["Set last"]
    s5 --> s6
    s7["For let match; (match = special.exec(text));"]
    s6 --> s7
    s8["Appends text.slice(last) to code"]
    s7 --> s8
    s9(["Return { comments, code: code.join().split…"])
    s8 --> s9
```

- Sets the comments to an empty list.
- Sets the code to an empty list.
- Sets the special to `/\/\/|\/\*|(?:\b[bc]?r(#+)?)?"|'(?:\\(?:u\{[\da-fA-F_]+\}|x[\da-fA-F]{2}|.)|[^'\\\n…`.
- Sets the block to `/\/\*|\*\//g`.
- Sets the last to 0.
- For let match; (match = special.exec(text)); :
  - Sets the start to the match's index.
  - Sets the token to the first item in the match.
  - Sets the end to the special's last index.
  - When the token is "//":
    - Calls `text.indexOf("\n", end)`.
    - Updates the end to whether the newline is below `0 ? text.length : newline`.
    - Appends `[start, end]` to the comments.
  - Otherwise:
    - When the token is "/*":
      - Updates `block.lastIndex = end`.
      - Sets the depth to 1.
      - While the depth exceeds 0:
        - Calls `block.exec(text)`.
        - When the nested is missing:
          - Updates the end to the text's length.
          - Exits the loop.
        - Updates `depth += nested[0] === "/*" ? 1 : -1`.
        - Updates the end to the block's last index.
      - Appends `[start, end]` to the comments.
    - Otherwise:
      - When the token is '"':
        - While the end is below the text's length:
          - Sets the ch to `text[end++]`.
          - When the ch is "\\":
            - Increments the end.
          - Otherwise:
            - If the ch is '"', exits the loop.
      - Otherwise:
        - When the token does not start with "'":
          - Sets the delimiter to "' + (match[1] ?? "").
          - Calls `text.indexOf(delimiter, end)`.
          - Updates the end to whether the close is below `0 ? text.length : close + delimiter.length`.
  - Appends `text.slice(last, start)` to the code.
  - Updates the last to `special.lastIndex = end`.
- Appends `text.slice(last)` to the code.
- Returns `{ comments, code: code.join("").split("\n") }`.

*Source: [rust-lex.ts:4–44](../../../../../packages/vibestack/src/testing/rust-lex.ts#L4-L44)*

### `rustCodeLines(text)`

*Takes `text` (text); returns list of text.*

Returns `rustLex(text).code`.

*Source: [rust-lex.ts:46](../../../../../packages/vibestack/src/testing/rust-lex.ts#L46)*

### `rustPathLiteral(text)`

*Takes `text` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["rustPathLiteral"])
    s2["/^\s*(?:r(#*))?([^\r\n]+)\1\s*,?\s*[)\]}]/.ex…"]
    s1 --> s2
    s3{"the literal is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set value"]
    s3 --> s5
    s6{"literal[1] is not undefined?"}
    s5 --> s6
    s7["Return value"]
    s6 -- "Yes" --> s7
    s8{"value.replaceAll(\\\\, ).includes(\\)?"}
    s6 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10["value.replaceAll(\\\\, \\)"]
    s8 --> s10
```

- Calls `/^\s*(?:r(#*))?"([^"\r\n]+)"\1\s*,?\s*[)\]}]/.exec(text)`.
- Returns nothing (`undefined`) if the literal is missing.
- Sets the value to `literal[2]`.
- Returns the value if `literal[1]` is not undefined.
- Returns nothing (`undefined`) if `value.replaceAll("\\\\", "").includes("\\")`.
- Delegates to `value.replaceAll("\\\\", "\\")`.

*Source: [rust-lex.ts:48–55](../../../../../packages/vibestack/src/testing/rust-lex.ts#L48-L55)*

### `rustModules(file, raw, code?)`

*Takes `file` (text), `raw` (text), and optional `code` (text); returns `Generator<{ name: string; candidates: any[]; explicit: boolean; }, void, unknown>`.*

- Gets the parent directory of `file`.
- Gets the file name of `file`.
- Sets the integration to whether `path.basename(dir)` is "tests" and `fs.existsSync(path.join(dir, "..", "Cargo.toml"))`.
- Sets the bases to `[dir]` when the integration exists or `["main", "lib", "mod"].includes(stem)`, otherwise `[path.join(dir, stem…`.
- Walks through each match in `code.matchAll(/^[ \t]*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]…`:
  - Sets the name to `match[1]`.
  - Calls `/#\s*\[\s*path\s*=/.exec(match[0])`.
  - When the override exists:
    - Calls `rustPathLiteral(raw.slice(match.index + override.index + override[0].length))`.
    - Reads `yield { name, candidates: literal ? [path.resolve(dir, literal)] : [], explicit: tr…`.
  - Otherwise:
    - Reads `yield { name, candidates: bases.flatMap((base) => [path.join(base, name + ".rs"), p…`.

*Source: [rust-lex.ts:57–72](../../../../../packages/vibestack/src/testing/rust-lex.ts#L57-L72)*

### `rustTestModule(file)`

*Takes `file` (text); returns optional `{ entry: any; entries: any[]; ambiguous: boolean; prefix: string; }`.*

```mermaid
flowchart TD
    s1(["rustTestModule"])
    s2["Gets the parent directory of file"]
    s1 --> s2
    s3["For !fs.existsSync(path.join(crate, Cargo.tom…"]
    s2 --> s3
    s4["Joins path.relative(crate, file).split(path.s…"]
    s3 --> s4
    s5["/^(src(?:\/bin\/[^/]+)?/tests\/[^/]+)\/(.+)\.…"]
    s4 --> s5
    s6{"the source is missing or /^(?:main/lib/bin\…?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Builds path from crate / source[1]!"]
    s6 --> s8
    s9["Gets the parent directory of directory"]
    s8 --> s9
    s10["Set integration"]
    s9 --> s10
    s11["Filters (integration ? [main.rs] : [lib.rs, m…"]
    s10 --> s11
    s12{"the integration exists and fs.existsSync(pa…?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["Set matches"]
    s12 --> s14
    s15["For each entry in entries"]
    s14 --> s15
    s16["Set first"]
    s15 --> s16
    s17{"the first exists?"}
    s16 --> s17
    s18["Return { ...first, entries: matches.map((ma…"]
    s17 -- "Yes" --> s18
    s19(["Return entries.length && !integration ? { …"])
    s17 --> s19
```

- Gets the parent directory of `file`.
- While `!fs.existsSync(path.join(crate, "Cargo.toml"))`:
  - Returns nothing (`undefined`) if the crate is `path.dirname(crate)` or `fs.existsSync(path.join(crate, ".git"))`.
  - Updates the crate to `path.dirname(crate)`.
- Joins `path.relative(crate, file).split(path.sep)` with "/".
- Calls `/^(src(?:\/bin\/[^/]+)?|tests\/[^/]+)\/(.+)\.rs$/.exec(relative)`.
- Returns nothing (`undefined`) if the source is missing or `/^(?:main|lib|bin\/[^/]+)$/.test(source[2]!)`.
- Builds a temporary path alongside the destination.
- Gets the parent directory of `directory`.
- Sets the integration to path.basename(parentDir) === "tests.
- Filters `(integration ? ["main.rs"] : ["lib.rs", "main.rs"]).map((name) => path.join(directory, name))` to items where `fs.existsSync(entry)`.
- When the integration exists and `fs.existsSync(parentDir)`:
  - Walks through each sibling in `fs.readdirSync(parentDir, { withFileTypes: true })`:
    - If `sibling.isFile()` and its name ends with ".rs", appends `path.join(parentDir, sibling.name)` to the entries.
- Sets the matches to an empty list.
- Walks through each entry in the entries:
  - Sets the current to the entry.
  - Sets the ambiguous to false.
  - Sets the prefix to an empty list.
  - Sets the visited to `new Set<string>()`.
  - While the visited does not contain the current:
    - Adds the current to the visited.
    - Sets the modules to `[...rustModules(current, fs.readFileSync(current, "utf8"))]`.
    - Sets the parent to nothing (`undefined`).
    - Walks through each item in the modules:
      - Finds the entry in the candidates where `fs.existsSync(p)`.
      - When the candidate exists:
        - Sets the base to `path.dirname(candidate)` when `path.basename(candidate)` is "mod.rs", otherwise `candidate.slice(0…`.
        - Sets the ancestor to whether the file starts with base + path.sep and `base.startsWith(path.dirname(entry) + path.sep)`.
        - When `!(candidate !== file && !ancestor)`:
          - Updates `ambiguous ||= modules.some((other) => other.name === name && !other.candi…`.
          - Appends the name to the prefix.
          - When the candidate is the file:
            - Appends an object containing `entry` and `ambiguous` to the matches.
            - Exits the loop.
          - Updates the parent to the candidate.
          - Exits the loop.
    - If the parent is missing, exits the loop.
    - Updates the current to the parent.
- Sets the first to the first item in the matches.
- Returns an object containing `entries` and `ambiguous` when the first exists, otherwise returns whether `entries.length` and `!integration ? { entry: entries[0]!, entries, ambiguous: false, prefix:…`.

*Source: [rust-lex.ts:74–126](../../../../../packages/vibestack/src/testing/rust-lex.ts#L74-L126)*

### `rustIncludes(text, code?)`

*Takes `text` (text) and optional `code` (text); returns `(RustInclude | undefined)[]`.*

```mermaid
flowchart TD
    s1(["rustIncludes"])
    s2{"!text.includes(include) and !text.includes(…?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set files"]
    s2 --> s4
    s5["Set source"]
    s4 --> s5
    s6{"source.includes(path)?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["For each call in source.matchAll(/\binclude(_…"]
    s6 --> s8
    s9(["Return files"])
    s8 --> s9
```

- Returns an empty list if `!text.includes("include")` and `!text.includes("path")`.
- Sets the files to an empty list.
- Sets the source to the code (falling back to `rustCodeLines(text).join("\n")`).
- When `source.includes("path")`:
  - Sets the depth to 0.
  - Walks through each attribute in `source.matchAll(/[{}]|#\s*\[\s*(?:cfg_attr\s*\([^\]]*?,\s*)…`:
    - When the first item in the attribute is "{":
      - Increments the depth.
    - Otherwise:
      - When the first item in the attribute is "}":
        - Decrements the depth.
      - Otherwise:
        - Sets the literal to whether the depth is 0 and `rustPathLiteral(text.slice(attr.index + attr[0].length))`.
        - Appends `literal ? { path: literal, manifest: false, source: true } …` to the files.
- Walks through each call in `source.matchAll(/\binclude(_str|_bytes)?\s*!\s*[([{]/g)`:
  - Calls `text.slice(call.index + call[0].length)`.
  - Calls `rustPathLiteral(expr)`.
  - When the literal exists:
    - Appends an object containing `path`, `manifest`, and `source` to the files.
    - Skips to the next iteration.
  - Calls `/^\s*concat!\s*\(\s*env!\s*\(\s*"CARGO_MANIFEST_DIR"\s*\)\s*,\s*"\/([^"\\\r\n]+)"\s*,?\…`.
  - Appends `cargo ? { path: cargo[1]!, manifest: true, source: !call[1]…` to the files.
- Returns the files.

*Source: [rust-lex.ts:134–160](../../../../../packages/vibestack/src/testing/rust-lex.ts#L134-L160)*

### `resolveRustInclude(root, file, include)`

*Takes `root` (text), `file` (text), and `include` (optional `RustInclude`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveRustInclude"])
    s2{"the include is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Gets the parent directory of file"]
    s2 --> s4
    s5{"include.manifest?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Resolves path from dir / include.path"]
    s5 --> s7
    s8["Computes relative path from root to asset"]
    s7 --> s8
    s9{"the direction is missing or the direction i…?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["Protected scope + error handlers"]
    s9 --> s11
```

- Returns nothing (`undefined`) if the include is missing.
- Gets the parent directory of `file`.
- When `include.manifest`:
  - While `!fs.existsSync(path.join(dir, "Cargo.toml"))`:
    - Returns nothing (`undefined`) if the directory is the root or the directory is `path.dirname(dir)`.
    - Updates the directory to `path.dirname(dir)`.
- Resolves path from `dir` / `include.path`.
- Computes relative path from `root` to `asset`.
- Returns nothing (`undefined`) if the direction is missing or the direction is ".." or the direction starts with ".." + path.sep or the direction is absolute.
- Tries the following:
  - Returns nothing (`undefined`) if `!fs.statSync(asset, { throwIfNoEntry: false })?.isFile()`.
  - Sets the raw to the include's path when the include's path is absolute, otherwise ``${dir}${path.sep}${include.path}``.
  - Returns whether `fs.realpathSync.native(raw)` is `path.resolve(fs.realpathSync.native(root), rel) ? asset :…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [rust-lex.ts:162–181](../../../../../packages/vibestack/src/testing/rust-lex.ts#L162-L181)*

### `rustPaths(code, qualified)`

*Takes `code` (text) and `qualified` (yes/no flag); returns list of `RustUse`.*

```mermaid
flowchart TD
    s1(["rustPaths"])
    s2["code.replace(/\br#(?=[A-Za-z_])/g, )"]
    s1 --> s2
    s3["Set uses"]
    s2 --> s3
    s4["Set line"]
    s3 --> s4
    s5["Set offset"]
    s4 --> s5
    s6["For each match in source.matchAll(/\b(?:use/e…"]
    s5 --> s6
    s7{"the qualified is missing?"}
    s6 --> s7
    s8["Return uses"]
    s7 -- "Yes" --> s8
    s9["source.replace(/\b(?:use/extern\s+crate)\s+[^…"]
    s7 --> s9
    s10["line = 1"]
    s9 --> s10
    s11["offset = 0"]
    s10 --> s11
    s12["For each match in withoutImports.matchAll(/\b…"]
    s11 --> s12
    s13(["Return uses"])
    s12 --> s13
```

- Calls `code.replace(/\br#(?=[A-Za-z_])/g, "")`.
- Sets the uses to an empty list.
- Sets the line to 1.
- Sets the offset to 0.
- Walks through each match in `source.matchAll(/\b(?:use|extern\s+crate)\s+([^;]+);/g)`:
  - While the offset is below its index:
    - If `source[offset++]` is "\n", increments the line.
  - Sets the tokens to `match[1]!.match(/[A-Za-z_]\w*|[*{},]/g)` (falling back to an empty list).
  - Sets the prefixes to an empty list.
  - Sets the path to an empty list.
  - For let i = 0; i < tokens.length; i++:
    - Sets the token to the entry for `i` in tokens.
    - When the token is "{":
      - Appends the path's length to the prefixes.
    - Otherwise:
      - When the token is "}":
        - Updates `path.length = prefixes.pop() ?? 0`.
      - Otherwise:
        - When the token is ",":
          - Updates `path.length = prefixes.at(-1) ?? 0`.
        - Otherwise:
          - If the token is not "self" or the path's length is missing, appends the token to the path.
          - Sets the next to the next entry in the tokens.
          - When `!(next && next !== "as" && next !== "," && next !== "}")`:
            - Sets the name to `tokens[i += 2]` when the next is "as", otherwise `path.at(-1)`.
            - If the name exists, appends `{ path: [...path], line, name }` to the uses.
- Returns the uses if the qualified is missing.
- Calls `source.replace(/\b(?:use|extern\s+crate)\s+[^;]+;/g, (m) => m.replace(/[^\n]/g, " "))`.
- Updates the line to 1.
- Updates the offset to 0.
- Walks through each match in `withoutImports.matchAll(/\b[A-Za-z_]\w*(?:\s*::\s*[A-Za-z_]…`:
  - While the offset is below its index:
    - If `source[offset++]` is "\n", increments the line.
  - Splits `match[0]` on /\s*::\s*/.
  - Appends `{ path: parts, name: parts.at(-1)!, line }` to the uses.
- Returns the uses.

*Source: [rust-lex.ts:189–223](../../../../../packages/vibestack/src/testing/rust-lex.ts#L189-L223)*
