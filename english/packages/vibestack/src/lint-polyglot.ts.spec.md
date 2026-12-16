# lint-polyglot.ts

*Source: [packages/vibestack/src/lint-polyglot.ts](../../../../packages/vibestack/src/lint-polyglot.ts) · TypeScript · rev `bc696549a651`*

## Data Shapes & Contracts

### `PolyglotLintIssue` *(Data Shape)* · [lint-polyglot.ts:8–13](../../../../packages/vibestack/src/lint-polyglot.ts#L8-L13)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rule** | text | required, read-only |
| **file** | text | required, read-only |
| **line** | number | required, read-only |
| **message** | text | required, read-only |

### `PolyglotLintResult` *(Data Shape)* · [lint-polyglot.ts:15–19](../../../../packages/vibestack/src/lint-polyglot.ts#L15-L19)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **issues** | list of `PolyglotLintIssue` | required, read-only |
| **summary** | text | required, read-only |

### `RustToken` *(Data Shape)* · [lint-polyglot.ts:1333–1337](../../../../packages/vibestack/src/lint-polyglot.ts#L1333-L1337)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | "ident", "punct", "string", or "comment" | required, read-only |
| **text** | text | required, read-only |
| **line** | number | required, read-only |

### `CStyleTokenized` *(Data Shape)* · [lint-polyglot.ts:2255–2259](../../../../packages/vibestack/src/lint-polyglot.ts#L2255-L2259)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **codeLines** | list of text | required, read-only |
| **commentLines** | map from number to list of text | required, read-only |
| **rawLines** | list of text | required, read-only |

### `CStyleCommentRules` *(Data Shape)* · [lint-polyglot.ts:2375–2384](../../../../packages/vibestack/src/lint-polyglot.ts#L2375-L2384)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **warnRule** | text | required, read-only |
| **commentRule** | text | required, read-only |
| **disableRule** | text | required, read-only |
| **allowedRe** | `RegExp` | required, read-only |
| **disableRe** | `RegExp` | required, read-only |
| **forbiddenDisableRe** | `RegExp` | required, read-only |
| **strayMessage** | text | required, read-only |
| **allowParenSingleRule** | yes/no flag | optional, read-only |

## Behavior

### `walkFiles(baseDir, ext, relBase?, out?, extraSkipDirs?)`

*Takes `baseDir` (text), `ext` (text), optional `relBase` (text), optional `out` (list of text), and optional `extraSkipDirs` (set of text); returns list of text.*

```mermaid
flowchart TD
    s1(["walkFiles"])
    s2["Set entries"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Sorts entries"]
    s3 --> s4
    s5["For each entry in entries"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `fs.readdirSync(baseDir, { withFileTypes: true })`; if that fails, returns the out.
- Sorts `entries`.
- Walks through each entry in the entries:
  - When `entry.isDirectory()`:
    - If `!(SKIP_DIRS.has(entry.name) || extraSkipDirs?.has(entry.name) || entry.name.startsWith("."))`, calls `walkFiles( path.join(baseDir, entry.name), ext, relBase ? `${relBase}/${entry.name}` : …`.
  - Otherwise:
    - If `entry.isFile()` and its name ends with ext, appends `relBase ? `${relBase}/${entry.name}` : entry.name` to the out.
- Returns the out.

*Source: [lint-polyglot.ts:52–81](../../../../packages/vibestack/src/lint-polyglot.ts#L52-L81)*

### `summarize(lang, issues)`

*Takes `lang` (`TargetLang`) and `issues` (list of `PolyglotLintIssue`); returns `PolyglotLintResult`.*

Returns an object containing `ok`, `issues`, and `lang` when the issues is empty, otherwise returns an object containing `ok` and `issues`.

*Source: [lint-polyglot.ts:83–92](../../../../packages/vibestack/src/lint-polyglot.ts#L83-L92)*

### `sortIssues(issues)`

*Takes `issues` (list of `PolyglotLintIssue`).*

Sorts `issues`.

*Source: [lint-polyglot.ts:94–96](../../../../packages/vibestack/src/lint-polyglot.ts#L94-L96)*

### `resolveVenvPython(ownerDir)`

*Takes `ownerDir` (text); returns optional text.*

- Sets the bin directory to "Scripts" when the process' platform is "win32", otherwise "bin".
- Sets the ext to ".exe" when the process' platform is "win32", otherwise "".
- Walks through each name in `["python3", "python"]`:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns the candidate.
    On failure:
      - Skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [lint-polyglot.ts:1255–1268](../../../../packages/vibestack/src/lint-polyglot.ts#L1255-L1268)*

### `collectPythonOwnerContext(ownerDir)`

*Takes `ownerDir` (text); returns `{ ownMachines: string[]; localPkgs: string[]; }`.*

```mermaid
flowchart TD
    s1(["collectPythonOwnerContext"])
    s2["Set own machines"]
    s1 --> s2
    s3["Builds path from ownerDir / gen"]
    s2 --> s3
    s4{"fs.existsSync(genDir)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Set local pkgs"]
    s4 --> s6
    s7["For each base in [ownerDir, path.join(ownerDi…"]
    s6 --> s7
    s8(["Return { ownMachines, localPkgs: [...local…"])
    s7 --> s8
```

- Sets the own machines to an empty list.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(genDir)`:
  - Tries the following:
    - Walks through each item in `fs.readdirSync(genDir)`:
      - If the item ends with "_machine.py", appends `item.slice(0, -3)` to the own machines.
    On failure: handles it with ``.
- Sets the local pkgs to `new Set<string>(["gen", "src"])`.
- Walks through each base in `[ownerDir, path.join(ownerDir, "src")]`:
  - When `fs.existsSync(base)`:
    - Tries the following:
      - Walks through each item in `fs.readdirSync(base, { withFileTypes: true })`:
        - If `item.isDirectory()` and the skip dirs (`SKIP_DIRS`) does not contain its name and its name does not start with ".", adds its name to the local pkgs.
      On failure: handles it with ``.
- Returns `{ ownMachines, localPkgs: [...localPkgs] }`.

*Source: [lint-polyglot.ts:1270–1292](../../../../packages/vibestack/src/lint-polyglot.ts#L1270-L1292)*

### `lintPythonOwner(ownerDir)`

*Takes `ownerDir` (text); asynchronously returns `PolyglotLintResult`.*

```mermaid
flowchart TD
    s1(["lintPythonOwner"])
    s2["walkFiles(ownerDir, .py)"]
    s1 --> s2
    s3{"the files is empty?"}
    s2 --> s3
    s4["summarize(python, [])"]
    s3 -- "Yes" --> s4
    s5["Set py bin"]
    s3 --> s5
    s6{"the py bin is missing?"}
    s5 --> s6
    s7["summarize(python, [{ rule: python/runtime, …"]
    s6 -- "Yes" --> s7
    s8["collectPythonOwnerContext(ownerDir)"]
    s6 --> s8
    s9["Set output"]
    s8 --> s9
    s10{"the output's code is not 0?"}
    s9 --> s10
    s11["summarize(python, [{ rule: python/runtime, …"]
    s10 -- "Yes" --> s11
    s12["Parses output.stdout as JSON"]
    s10 --> s12
    s13["summarize(python, parsed)"]
    s12 --> s13
```

- Calls `walkFiles(ownerDir, ".py")`.
- If the files is empty, delegates to `summarize("python", [])`.
- Sets the py bin to `resolveVenvPython(ownerDir) ?? onPath("python3") ?? onPath("python")`.
- If the py bin is missing, delegates to `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: "python3 is…`.
- Calls `collectPythonOwnerContext(ownerDir)`.
- Sets the output to `new Promise<{ code: number; stdout: string; stderr: string }>((resolve, reject) => …`.
- If the output's code is not 0, delegates to `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: `Python AST…`.
- Parses `output.stdout` as JSON.
- Delegates to `summarize("python", parsed)`.

*Source: [lint-polyglot.ts:1294–1331](../../../../packages/vibestack/src/lint-polyglot.ts#L1294-L1331)*

### `matchRustRawString(text, idx)`

*Takes `text` (text) and `idx` (number); returns optional `{ hashes: number; quoteIdx: number; }`.*

```mermaid
flowchart TD
    s1(["matchRustRawString"])
    s2{"the entry for the index in text is not r?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set j"]
    s2 --> s4
    s5["For j text.length && text[j] === #"]
    s4 --> s5
    s6{"the entry for j in text is ''?"}
    s5 --> s6
    s7["Return { hashes: j - idx - 1, quoteIdx: j }"]
    s6 -- "Yes" --> s7
    s8(["Return undefined"])
    s6 --> s8
```

- Returns nothing (`undefined`) if the entry for the index in text is not "r".
- Sets `j` to `idx + 1`.
- While `j` is below the text's length and the entry for `j` in text is "#":
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` when the entry for `j` in text is '"', otherwise returns nothing (`undefined`).

*Source: [lint-polyglot.ts:1339–1345](../../../../packages/vibestack/src/lint-polyglot.ts#L1339-L1345)*

### `tokenizeRust(source)`

*Takes `source` (text); returns list of `RustToken`.*

- Sets the tokens to an empty list.
- Sets the line to 1.
- Sets `i` to 0.
- While `i` is below the source's length:
  - Sets the ch to the entry for `i` in source.
  - Sets the next to the next entry in the source.
  - When the ch is "\n":
    - Updates `line += 1`.
    - Updates `i += 1`.
    - Skips to the next iteration.
  - When the ch is " " or the ch is "\t" or the ch is "\r":
    - Updates `i += 1`.
    - Skips to the next iteration.
  - When the ch is "/" and the next is "/":
    - Sets the start line to the line.
    - Sets the start to `i`.
    - While `i` is below the source's length and the entry for `i` in source is not "\n":
      - Updates `i += 1`.
    - Appends a `"comment"` record with `text` and `line` to the tokens.
    - Skips to the next iteration.
  - When the ch is "/" and the next is "*":
    - Sets the start line to the line.
    - Sets the start to `i`.
    - Sets the depth to 1.
    - Updates `i += 2`.
    - While `i` is below the source's length and the depth exceeds 0:
      - If the entry for `i` in source is "\n", updates `line += 1`.
      - When the entry for `i` in source is "/" and the next entry in the source is "*":
        - Updates `depth += 1`.
        - Updates `i += 2`.
      - Otherwise:
        - When the entry for `i` in source is "*" and the next entry in the source is "/":
          - Updates `depth -= 1`.
          - Updates `i += 2`.
        - Otherwise:
          - Updates `i += 1`.
    - Appends a `"comment"` record with `text` and `line` to the tokens.
    - Skips to the next iteration.
  - When the ch is "r" or the ch is "b" or the ch is "c" and the next is "r" and `(ch` is `"r" ? matchRustRawString(source, i) : matchRustRawString(source, i …`:
    - Sets the raw start to `matchRustRawString(source, i)!` when the ch is "r", otherwise `matchRustRawString(source, i + 1)!`.
    - Sets the start line to the line.
    - Sets the start to `i`.
    - Updates `i` to `rawStart.quoteIdx + 1`.
    - Sets the closing to ``"${"#".repeat(rawStart.hashes)}``.
    - While `i` is below the source's length:
      - If the entry for `i` in source is "\n", updates `line += 1`.
      - When the source starts with closing, i:
        - Updates `i += closing.length`.
        - Exits the loop.
      - Updates `i += 1`.
    - Appends a `"string"` record with `text` and `line` to the tokens.
    - Skips to the next iteration.
  - When the ch is '"' or the ch is "b" or the ch is "c" and the next is '"':
    - Sets the start line to the line.
    - Sets the start to `i`.
    - Updates `i += ch === '"' ? 1 : 2`.
    - While `i` is below the source's length:
      - If the entry for `i` in source is "\n", updates `line += 1`.
      - When the entry for `i` in source is "\\":
        - Updates `i += 2`.
        - Skips to the next iteration.
      - When the entry for `i` in source is '"':
        - Updates `i += 1`.
        - Exits the loop.
      - Updates `i += 1`.
    - Appends a `"string"` record with `text` and `line` to the tokens.
    - Skips to the next iteration.
  - When the ch is "'" or the ch is "b" and the next is "'":
    - Sets the q index to `i` when the ch is "'", otherwise `i + 1`.
    - Sets the start line to the line.
    - Sets the end index to -1.
    - When the next entry in the source is "\\":
      - Sets `k` to `qIdx + 2`.
      - When the entry for `k` in source is "u" and the next entry in the source is "{":
        - Calls `source.indexOf("}", k + 2)`.
        - If the close exceeds 0 and the next entry in the source is "'", updates the end index to `close + 1`.
      - Otherwise:
        - When the entry for `k` in source is "x" and `source[k + 3]` is "'":
          - Updates the end index to `k + 3`.
        - Otherwise:
          - If the next entry in the source is "'", updates the end index to `k + 1`.
    - Otherwise:
      - If `source[qIdx + 1]` and the next entry in the source is not "'" and the next entry in the source is not "\n" and `source[qIdx + 2]` is "'", updates the end index to `qIdx + 2`.
    - When the end index exceeds 0:
      - Appends a `"string"` record with `text` and `line` to the tokens.
      - Updates `i` to `endIdx + 1`.
      - Skips to the next iteration.
  - When `/[A-Za-z_]/.test(ch)`:
    - Sets the start line to the line.
    - Sets the start to `i`.
    - While `i` is below the source's length and `/[A-Za-z0-9_]/.test(source[i]!)`:
      - Updates `i += 1`.
    - Appends a `"ident"` record with `text` and `line` to the tokens.
    - Skips to the next iteration.
  - When the ch is ":" and the next is ":":
    - Appends a `"punct"` record with `text` and `line` to the tokens.
    - Updates `i += 2`.
    - Skips to the next iteration.
  - When the ch is "-" and `next === ">"`:
    - Appends a `"punct"` record with `text` and `line` to the tokens.
    - Updates `i += 2`.
    - Skips to the next iteration.
  - Appends a `"punct"` record with `text` and `line` to the tokens.
  - Updates `i += 1`.
- Returns the tokens.

*Source: [lint-polyglot.ts:1347–1484](../../../../packages/vibestack/src/lint-polyglot.ts#L1347-L1484)*

### `findBalancedEnd(code, openIdx, openChar, closeChar)`

*Takes `code` (list of `RustToken`), `openIdx` (number), `openChar` (text), and `closeChar` (text); returns number.*

```mermaid
flowchart TD
    s1(["findBalancedEnd"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = openIdx; i code.length; i += 1"]
    s2 --> s3
    s4(["Return code.length - 1"])
    s3 --> s4
```

- Sets the depth to 0.
- For let i = openIdx; i < code.length; i += 1:
  - Sets `t` to `code[i]!.text`.
  - When `t` is the open char:
    - Updates `depth += 1`.
  - Otherwise:
    - When `t` is the close char:
      - Updates `depth -= 1`.
      - Returns `i` if the depth is 0.
- Returns `code.length - 1`.

*Source: [lint-polyglot.ts:1486–1497](../../../../packages/vibestack/src/lint-polyglot.ts#L1486-L1497)*

### `parseRustLetBinding(code, letIdx, limit)`

*Takes `code` (list of `RustToken`), `letIdx` (number), and `limit` (number); returns optional `{ varName: string; eqIdx: number; }`.*

```mermaid
flowchart TD
    s1(["parseRustLetBinding"])
    s2["Set var name"]
    s1 --> s2
    s3["For let k = letIdx + 1; k limit; k += 1"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Sets the var name to nothing (`undefined`).
- For let k = letIdx + 1; k < limit; k += 1:
  - Sets `t` to the entry for `k` in code.
  - Returns `varName ? { varName, eqIdx: k } : undefined` if `t.text === "="`.
  - Returns nothing (`undefined`) if the t's text is ";".
  - If the var name is missing and `t` is an ident and the t's text is not "mut", updates the var name to the t's text.
- Returns nothing (`undefined`).

*Source: [lint-polyglot.ts:1499–1508](../../../../packages/vibestack/src/lint-polyglot.ts#L1499-L1508)*

### `findRustStatementEnd(code, startIdx, limit)`

*Takes `code` (list of `RustToken`), `startIdx` (number), and `limit` (number); returns number.*

```mermaid
flowchart TD
    s1(["findRustStatementEnd"])
    s2["Set semi"]
    s1 --> s2
    s3["Set depth"]
    s2 --> s3
    s4["For semi limit"]
    s3 --> s4
    s5(["Return semi"])
    s4 --> s5
```

- Sets the semi to the start index.
- Sets the depth to 0.
- While the semi is below the limit:
  - Sets `t` to `code[semi]!.text`.
  - When `t` is "(" or `t` is "{" or `t` is "[":
    - Updates `depth += 1`.
  - Otherwise:
    - When `t` is ")" or `t` is "}" or `t` is "]":
      - Updates `depth -= 1`.
    - Otherwise:
      - If `t` is ";" and the depth is 0, exits the loop.
  - Updates `semi += 1`.
- Returns the semi.

*Source: [lint-polyglot.ts:1510–1521](../../../../packages/vibestack/src/lint-polyglot.ts#L1510-L1521)*

### `commentLinesByLine(tokens)`

*Takes `tokens` (list of `RustToken`); returns map from number to list of text.*

- Sets the map to `new Map<number, string[]>()`.
- Walks through each tok in the tokens:
  - When it is a comment:
    - Sets the list to `map.get(tok.line)` (falling back to an empty list).
    - Appends its text to the list.
    - Saves its line in the map.
- Returns the map.

*Source: [lint-polyglot.ts:1545–1554](../../../../packages/vibestack/src/lint-polyglot.ts#L1545-L1554)*

### `hasLineCommentMatch(comments, line, re, lookback?)`

*Takes `comments` (`ReadonlyMap<number, string[]>`), `line` (number), `re` (`RegExp`), and optional `lookback` (number); returns yes/no flag.*

- For let delta = 0; delta <= lookback; delta += 1:
  - Looks up the line minus the delta in the comments.
  - Returns true if `list?.some((c) => re.test(c))`.
- Returns false.

*Source: [lint-polyglot.ts:1556–1562](../../../../packages/vibestack/src/lint-polyglot.ts#L1556-L1562)*

### `hasForbidUnsafeCode(code)`

*Takes `code` (list of `RustToken`); returns yes/no flag.*

- For let i = 0; i + 5 < code.length; i += 1:
  - When `code[i]!.text === "#"` and `code[i + 1]!.text === "!"` and `code[i + 2]!.text === "["` and `code[i + 3]!.text === "forbid"` and `code[i + 4]!.text === …`:
    - Calls `findBalancedEnd(code, i + 4, "(", ")")`.
    - For let k = i + 5; k < end; k += 1:
      - Returns true if `code[k]!.text === "unsafe_code"`.
- Returns false.

*Source: [lint-polyglot.ts:1564–1580](../../../../packages/vibestack/src/lint-polyglot.ts#L1564-L1580)*

### `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`

*Takes `code` (list of `RustToken`), `comments` (`ReadonlyMap<number, string[]>`), `rel` (text), `isSrc` (yes/no flag), `isTests` (yes/no flag), and `issues` (list of `PolyglotLintIssue`).*

- For let i = 0; i + 2 < code.length; i += 1:
  - When `!(code[i]!.text !== "#")`:
    - Sets the is inner to code[i + 1]!.text === "!.
    - Sets the bracket index to `i + 2` when the is inner exists, otherwise `i + 1`.
    - When `code[bracketIdx]?.text` is "[":
      - Calls `findBalancedEnd(code, bracketIdx, "[", "]")`.
      - Sets the attribute name to `code[bracketIdx + 1]?.text`.
      - Sets the line to `code[i]!.line`.
      - When the attribute name is "ignore":
        - Appends an object containing `rule`, `file`, and `line` to the issues.
        - Skips to the next iteration.
      - When the attribute name is "automock":
        - Appends an object containing `rule`, `file`, and `line` to the issues.
        - Skips to the next iteration.
      - When `!(attrName !== "allow" && attrName !== "expect")`:
        - Joins `code.slice(bracketIdx + 2, bracketEnd).map((t) => t.text)` with "".
        - If the is source exists and `/\bunsafe_code\b/.test(joined)`, appends an object containing `rule`, `file`, and `line` to the issues.
        - If `RUST_FORBIDDEN_ALLOW_LINTS.test(joined)`, appends an object containing `rule`, `file`, and `line` to the issues.
        - When the is tests is missing and `RUST_REASONED_ALLOW_LINTS.test(joined)`:
          - Calls `/\breason\s*=/.test(joined)`.
          - If the has attribute reason is missing and `!hasLineCommentMatch(comments, line, RUST_ALLOW_REASON_RE)`, appends an object containing `rule`, `file`, and `line` to the issues.

*Source: [lint-polyglot.ts:1582–1648](../../../../packages/vibestack/src/lint-polyglot.ts#L1582-L1648)*

### `checkRustEgressFnBody(code, bodyStart, bodyEnd, isPubFn, hasLogImport, rel, issues)`

*Takes `code` (list of `RustToken`), `bodyStart` (number), `bodyEnd` (number), `isPubFn` (yes/no flag), `hasLogImport` (yes/no flag), `rel` (text), and `issues` (list of `PolyglotLintIssue`).*

- Sets the released vars to `new Set<string>()`.
- Helper **`sliceUsesReleased(from, to)`:**
  - For let k = from; k <= to; k += 1:
    - Sets the tok to the entry for `k` in code.
    - Returns true if the tok is an ident and `RUST_DECLASSIFY_RE.test(tok.text)` and `code[k + 1]?.text` is "(".
    - Returns true if the tok is an ident and the released vars already contains the tok's text and `code[k - 1]?.text` is not ".".
  - Returns false.
- For let i = bodyStart + 1; i < bodyEnd; i += 1:
  - Sets the tok to the entry for `i` in code.
  - When the tok's text is "let":
    - Calls `parseRustLetBinding(code, i, bodyEnd)`.
    - When the binding exists:
      - Calls `findRustStatementEnd(code, binding.eqIdx + 1, bodyEnd)`.
      - If `sliceUsesReleased(binding.eqIdx + 1, semi - 1)`, adds the binding's var name to the released vars.
  - When the tok is an ident and `code[i + 1]?.text === "!"` and `code[i + 2]?.text` is "(" or `code[i + 2]?.text` is "[" or `code[i + 2]?.text` is "{":
    - Sets the open char to `code[i + 2]!.text`.
    - Sets the close char to ")" when the open char is "(", otherwise openChar === "[" ? "]" : "}.
    - Calls `findBalancedEnd(code, i + 2, openChar, closeChar)`.
    - Sets the is qualified log to whether the rust tracing macros (`RUST_TRACING_MACROS`) already contains the tok's text and `code[i - 1]?.text` is "::" and `(code[i - 2]?.te…`.
    - Sets the is unqualified log to hasLogImport && RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text !== "::.
    - If the rust forbidden egress macros (`RUST_FORBIDDEN_EGRESS_MACROS`) already contains the tok's text or the is qualified log exists or the is unqualified log exists and `sliceUsesReleased(i + 3, end - 1)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - When the tok's text is "Err" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")`.
    - If `sliceUsesReleased(i + 2, end - 1)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - When the tok's text is "serde_json" and `code[i + 1]?.text` is "::" and `code[i + 2]?.kind` is "ident" and `code[i + 2]!.text.startsWith("to_")` and `code[i +…`:
    - Calls `findBalancedEnd(code, i + 3, "(", ")")`.
    - If `sliceUsesReleased(i + 4, end - 1)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - When the is pub function exists and the tok's text is "return":
    - Calls `findRustStatementEnd(code, i + 1, bodyEnd)`.
    - If `sliceUsesReleased(i + 1, semi - 1)`, appends an object containing `rule`, `file`, and `line` to the issues.
- When the is pub function exists:
  - Sets the tail start to `bodyEnd - 1`.
  - Sets the depth to 0.
  - While the tail start exceeds the body start:
    - Sets `t` to `code[tailStart]!.text`.
    - When `t` is ")" or `t` is "}" or `t` is "]":
      - Updates `depth += 1`.
    - Otherwise:
      - When `t` is "(" or `t` is "{" or `t` is "[":
        - Updates `depth -= 1`.
      - Otherwise:
        - If `t` is ";" and the depth is 0, exits the loop.
    - Updates `tailStart -= 1`.
  - Sets the expr start to `tailStart + 1`.
  - Sets the expr end to `bodyEnd - 1`.
  - If the expr start is at most the expr end and `code[exprEnd]?.text` is not ";" and `code[exprStart]?.text` is not "return" and `sliceUsesReleased(exprStart, exprEnd)`, appends an object containing `rule`, `file`, and `line` to the issues.

*Source: [lint-polyglot.ts:1650–1762](../../../../packages/vibestack/src/lint-polyglot.ts#L1650-L1762)*

### `checkRustRequests(code, rel, issues)`

*Takes `code` (list of `RustToken`), `rel` (text), and `issues` (list of `PolyglotLintIssue`).*

- Sets the tainted to `new Set<string>()`.
- For let i = 0; i < code.length; i += 1:
  - Sets the tok to the entry for `i` in code.
  - If the tok is an ident and the rust request extractors (`RUST_REQ_EXTRACTORS`) already contains the tok's text and `code[i + 1]?.text` is "(" and `code[i + 2]?.kind` is "ident", adds `code[i + 2]!.text` to the tainted.
  - When the tok's text is "let":
    - Calls `parseRustLetBinding(code, i, code.length)`.
    - When the binding exists:
      - Sets the semi to `binding.eqIdx + 1`.
      - While the semi is below the code's length and `code[semi]!.text !== ";"`:
        - Updates `semi += 1`.
      - For let k = binding.eqIdx + 1; k < semi; k += 1:
        - Sets the ID to `code[k]!.text`.
        - When the rust request extractors (`RUST_REQ_EXTRACTORS`) already contains the ID or the rust request idents (`RUST_REQ_IDENTS`) already contains the ID or the tainted already contains the ID:
          - Adds the binding's var name to the tainted.
          - Exits the loop.
  - When the tok's text is "parse_sender" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")`.
    - For let k = i + 2; k < end; k += 1:
      - Sets the cur to the entry for `k` in code.
      - When the cur is an ident:
        - Calls `RUST_REQ_EXTRACTORS.has(cur.text)`.
        - Sets the is request dot to (cur.text === "req" || cur.text === "request") && code[k + 1]?.text === "..
        - Sets the is request ident to RUST_REQ_IDENTS.has(cur.text) && code[k - 1]?.text !== "..
        - Sets the is tainted var to tainted.has(cur.text) && code[k - 1]?.text !== "..
        - When the is extractor exists or the is request dot exists or the is request ident exists or the is tainted var exists:
          - Appends an object containing `rule`, `file`, and `line` to the issues.
          - Exits the loop.

*Source: [lint-polyglot.ts:1764–1806](../../../../packages/vibestack/src/lint-polyglot.ts#L1764-L1806)*

### `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`

*Takes `code` (list of `RustToken`), `comments` (`ReadonlyMap<number, string[]>`), `rel` (text), `lang` ("rust" or "solana"), `isBin` (yes/no flag), `cfgTestRanges` (list of `[number, number]`), and `issues` (list of `PolyglotLintIssue`).*

- Helper **`inCfgTest(idx)`** — Checks whether any item in the config test ranges `([s, e]) => idx >= s && idx <= e`.
- Sets the dynamic SQL vars to `new Set<string>()`.
- For let i = 0; i < code.length; i += 1:
  - When `!(inCfgTest(i))`:
    - Sets the tok to the entry for `i` in code.
    - When the tok's text is "let":
      - Calls `parseRustLetBinding(code, i, code.length)`.
      - When the binding exists:
        - Calls `findRustStatementEnd(code, binding.eqIdx + 1, code.length)`.
        - For let k = binding.eqIdx + 1; k < semi; k += 1:
          - When `code[k]!.text === "format"` and `code[k + 1]?.text === "!"` and `code[k + 2]?.text` is "(":
            - Calls `findBalancedEnd(code, k + 2, "(", ")")`.
            - If `code.slice(k + 3, fmtEnd).some((t) => t.kind === "string" && SQL_KEYWORD_RE.test(t.text))`, adds the binding's var name to the dynamic SQL vars.
    - When the tok's text is "var" and `code[i - 1]?.text` is "::" and `code[i - 2]?.text` is "env" and `code[i + 1]?.text` is "(":
      - Calls `findBalancedEnd(code, i + 1, "(", ")")`.
      - Sets the key tok to `code[i + 2]`.
      - When the key tok's kind is "string" and `SECRET_ENV_KEY_RE.test(keyTok.text)`:
        - Calls `findRustStatementEnd(code, argEnd + 1, code.length)`.
        - For let k = argEnd + 1; k < semi; k += 1:
          - When `code[k]!.text === "."` and `code[k + 1]?.text` is "unwrap_or" or `code[k + 1]?.text` is "unwrap_or_else" and `code[k + 2]?.text` is "(":
            - Calls `findBalancedEnd(code, k + 2, "(", ")")`.
            - Checks whether any item in `code.slice(k + 3, fbEnd)` has kind matches `"string" && t.text.length > 2`.
            - If the has non empty lit exists, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
            - Exits the loop.
    - When the rust SQL funcs (`RUST_SQL_FUNCS`) already contains the tok's text and `code[i + 1]?.text` is "(":
      - Calls `findBalancedEnd(code, i + 1, "(", ")")`.
      - Calls `code.slice(i + 2, end)`.
      - Checks whether any item in the argument slice `(t, idx) => t.text === "format" && argSlice[idx + 1]?.text …`.
      - Checks whether any item in the argument slice has kind matches `"ident" && dynamicSqlVars.has(t.text)`.
      - If the has format SQL exists or the has dynamic var exists, appends an object containing `rule`, `file`, and `line` to the issues.
    - When the is bin is missing and the tok's text is "sleep" and `code[i + 1]?.text` is "(" and `code[i - 1]?.text` is "::":
      - Sets the prev2 to `code[i - 2]?.text`.
      - When the prev2 is "thread":
        - Appends an object containing `rule`, `file`, and `line` to the issues.
      - Otherwise:
        - When the prev2 is "time" and `code[i - 3]?.text` is "::" and `code[i - 4]?.text` is "tokio":
          - Calls `findBalancedEnd(code, i + 1, "(", ")")`.
          - Joins `code.slice(i + 2, end).map((t) => t.text)` with "".
          - Calls `/ZERO|from_(?:millis|secs|micros|nanos)\(0\)/.test(argsText)`.
          - If the is zero is missing, appends an object containing `rule`, `file`, and `line` to the issues.
    - When the language is "solana":
      - If the tok's text is "AccountInfo" or the tok's text is "UncheckedAccount" and `code[i - 1]?.text` is ":", if `!hasLineCommentMatch(comments, tok.line, /\/\/\/\s*CHECK\s*:/, 3)`, appends an object containing `rule`, `file`, and `line` to the issues.
      - If the solana unchecked math (`SOLANA_UNCHECKED_MATH`) already contains the tok's text and `code[i - 1]?.text` is "." and `code[i + 1]?.text` is "(", if `!hasLineCommentMatch(comments, tok.line, /--\s*\S|@audit\b/)`, appends an object containing `rule`, `file`, and `line` to the issues.

*Source: [lint-polyglot.ts:1808–1928](../../../../packages/vibestack/src/lint-polyglot.ts#L1808-L1928)*

### `findRustCfgTestRanges(code)`

*Takes `code` (list of `RustToken`); returns list of `[number, number]`.*

```mermaid
flowchart TD
    s1(["findRustCfgTestRanges"])
    s2["Set ranges"]
    s1 --> s2
    s3["For let i = 0; i + 5 code.length; i += 1"]
    s2 --> s3
    s4(["Return ranges"])
    s3 --> s4
```

- Sets the ranges to an empty list.
- For let i = 0; i + 5 < code.length; i += 1:
  - When `code[i]!.text === "#"` and `code[i + 1]?.text` is "[" and `code[i + 2]?.text` is "cfg" and `code[i + 3]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "[", "]")`.
    - Joins `code.slice(i + 4, attrEnd).map((t) => t.text)` with "".
    - When `/\btest\b/.test(joined)`:
      - For let k = attrEnd + 1; k < code.length; k += 1:
        - When `code[k]!.text === "{"`:
          - Calls `findBalancedEnd(code, k, "{", "}")`.
          - Appends `[k, end]` to the ranges.
          - Updates `i` to the end.
          - Exits the loop.
        - If `code[k]!.text === ";"`, exits the loop.
- Returns the ranges.

*Source: [lint-polyglot.ts:1930–1949](../../../../packages/vibestack/src/lint-polyglot.ts#L1930-L1949)*

### `isGeneratedRustCrate(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name ends with "_gen" or the name ends with "_machine".

*Source: [lint-polyglot.ts:1951–1953](../../../../packages/vibestack/src/lint-polyglot.ts#L1951-L1953)*

### `lintRustFile(rel, source, lang, ownCrates, issues)`

*Takes `rel` (text), `source` (text), `lang` ("rust" or "solana"), `ownCrates` (set of text), and `issues` (list of `PolyglotLintIssue`).*

- Calls `tokenizeRust(source)`.
- Calls `commentLinesByLine(allTokens)`.
- Filters the all tokens to items where it is not a comment.
- Calls `RUST_SRC_FILE_RE.test(rel)`.
- Calls `RUST_BIN_FILE_RE.test(rel)`.
- Calls `RUST_TEST_FILE_RE.test(rel)`.
- Calls `RUST_CRATE_ROOT_RE.test(rel)`.
- Calls `RUST_AUTH_FILE_RE.test(rel)`.
- Calls `RUST_EGRESS_FILE_RE.test(rel)`.
- Calls `findRustCfgTestRanges(code)`.
- Helper **`inCfgTest(idx)`** — Checks whether any item in the config test ranges `([s, e]) => idx >= s && idx <= e`.
- If the is crate root exists and the code does not have forbid unsafe code, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
- Walks through each tok in the all tokens:
  - When it is a comment:
    - When `WARN_COMMENT_RE.test(tok.text)`:
      - Appends an object containing `rule`, `file`, `line`, and `message` to the issues.
    - Otherwise:
      - If `!RUST_ALLOWED_COMMENT_RE.test(tok.text)`, appends an object containing `rule`, `file`, and `line` to the issues.
- Calls `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`.
- Sets the local modules to `new Set<string>()`.
- Sets the has log import to false.
- For let i = 0; i + 1 < code.length; i += 1:
  - If `code[i]!.text === "mod"` and `code[i + 1]?.kind` is "ident", adds `code[i + 1]!.text` to the local modules.
  - When `code[i]!.text === "use"` and `code[i + 1]?.kind` is "ident":
    - Sets the root ident to `code[i + 1]!.text`.
    - If the root ident is "tracing" or the root ident is "log", updates the has log import to true.
    - If the root ident is "mockall" or the root ident is "insta", appends an object containing `rule`, `file`, and `line` to the issues.
    - When the root ident is "crate" or the root ident is "self" or the root ident is "super" or the own crates already contains the root ident:
      - For let k = i + 2; k < code.length && code[k]!.t…; k += 1:
        - If `code[k]!.kind === "ident"` and `code[k]!.text` is generated rust crate, adds `code[k]!.text` to the local modules.
- For let i = 0; i < code.length; i += 1:
  - Sets the tok to the entry for `i` in code.
  - When the is source exists:
    - If the tok's text is "unsafe" and `["{", "fn", "impl", "trait"].includes(code[i + 1]?.text ?? "")`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
    - If the tok's text is "transmute" and `((code[i - 1]?.text === "::" && code[i - 2]?.text === "mem") || code[i + 1]?.text === "(" || code[i + 1]?.text …`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
    - If the tok's text is "todo" or the tok's text is "unimplemented" or the tok's text is "dbg" and `code[i + 1]?.text === "!"`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - If the tok's text is "mock" or the tok's text is "assert_snapshot" or the tok's text is "assert_debug_snapshot" or the tok's text is "assert_json_snapshot" and `c…`, appends an object containing `rule`, `file`, and `line` to the issues.
  - If the is tests is missing and the is authentication is missing and `!inCfgTest(i)` and the tok's text is "authenticated" and `code[i + 1]?.text` is "(", appends an object containing `rule`, `file`, and `line` to the issues.
  - If the is egress is missing and the tok is an ident and `RUST_DECLASSIFY_RE.test(tok.text)` and `code[i + 1]?.text` is "(", appends an object containing `rule`, `file`, and `line` to the issues.
  - When the tok's text is "use" or the tok's text is "extern" and `code[i + 1]?.text` is "crate" and `i + 1` is below the code's length:
    - Sets the crate index to `i + 1` when the tok's text is "use", otherwise `i + 2`.
    - Sets the crate tok to the entry for the crate index in code.
    - If the crate tok's kind is "ident" and the crate tok's text is generated rust crate and the own crates does not contain the crate tok's text, appends an object containing `rule`, `file`, and `line` to the issues.
  - Otherwise:
    - If the tok is an ident and the tok's text is generated rust crate and `code[i + 1]?.text` is "::" and `code[i - 1]?.text` is not "::" and `code[i - 1]?.text` is not `…`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - When the tok's text is "fn" and `code[i + 1]?.kind` is "ident":
    - Sets the is pub function to false.
    - For let back = i - 1; back >= Math.max(0, i - 6); back -= 1:
      - Sets the previous to `code[back]!.text`.
      - When the previous is "pub":
        - Updates the is pub function to true.
        - Exits the loop.
      - If the previous is ";" or the previous is "}" or the previous is "{", exits the loop.
    - Sets the brace index to -1.
    - For let k = i + 2; k < code.length; k += 1:
      - When `code[k]!.text === "{"`:
        - Updates the brace index to `k`.
        - Exits the loop.
      - If `code[k]!.text === ";"`, exits the loop.
    - When the brace index exceeds 0:
      - Calls `findBalancedEnd(code, braceIdx, "{", "}")`.
      - If the is egress exists, calls `checkRustEgressFnBody(code, braceIdx, bodyEnd, isPubFn, hasLogImport, rel, issues)`.
      - When the is source exists and `!inCfgTest(i)`:
        - Sets the code line set to `new Set<number>()`.
        - For let k = i; k <= bodyEnd; k += 1:
          - Adds `code[k]!.line` to the code line set.
        - If the code line set's size exceeds the maximum function lines (`MAX_FUNCTION_LINES`), appends an object containing `rule`, `file`, and `line` to the issues.
- If the is source exists, calls `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`.
- Calls `checkRustRequests(code, rel, issues)`.

*Source: [lint-polyglot.ts:1955–2158](../../../../packages/vibestack/src/lint-polyglot.ts#L1955-L2158)*

### `collectRustWorkspaceCrates(ownerDir)`

*Takes `ownerDir` (text); returns `{ ownCrates: Set<string>; manifests: string[]; }`.*

```mermaid
flowchart TD
    s1(["collectRustWorkspaceCrates"])
    s2["Set own crates"]
    s1 --> s2
    s3["Set manifests"]
    s2 --> s3
    s4["Set tryAddManifest(relPath)"]
    s3 --> s4
    s5["tryAddManifest(Cargo.toml)"]
    s4 --> s5
    s6["tryAddManifest(gen/Cargo.toml)"]
    s5 --> s6
    s7["For each memberRel in discoverCargoWorkspaceM…"]
    s6 --> s7
    s8["Resolves path from ownerDir / gen"]
    s7 --> s8
    s9["For each relManifest in [...new Set(manifests…"]
    s8 --> s9
    s10(["Return { ownCrates, manifests: [...new Set…"])
    s9 --> s10
```

- Sets the own crates to `new Set<string>()`.
- Sets the manifests to an empty list.
- Helper **`tryAddManifest(relPath)`:**
  - Builds a temporary path alongside the destination.
  - Returns if `!fs.existsSync(abs)`.
  - Appends the direction path to the manifests.
  - Calls `readCargoPackageName(abs)`.
  - If the package exists, adds the package to the own crates.
- Calls `tryAddManifest("Cargo.toml")`.
- Calls `tryAddManifest("gen/Cargo.toml")`.
- Walks through each member direction in `discoverCargoWorkspaceMembers(ownerDir)`:
  - Calls `tryAddManifest(memberRel === "." ? "Cargo.toml" : `${memberRel}/Cargo.toml`)`.
- Resolves path from `ownerDir` / `"gen"`.
- Walks through each direction manifest in `[...new Set(manifests)]`:
  - When the direction manifest starts with "gen/" or the direction manifest is not "gen/Cargo.toml":
    - Builds a temporary path alongside the destination.
    - Gets the parent directory of `absManifest`.
    - Tries the following:
      - Reads file `absManifest`.
      - Walks through each `m` in `text.matchAll(/^([A-Za-z0-9_-]+)\s*=\s*\{[^}\n]*\bpath\s*=\…`:
        - Calls `m[1]!.replaceAll("-", "_")`.
        - Resolves path from `manifestDir` / `m[2]!`.
        - If the dep target is the gen root, adds the dep crate to the own crates.
      On failure: handles it with ``.
- Returns `{ ownCrates, manifests: [...new Set(manifests)] }`.

*Source: [lint-polyglot.ts:2160–2191](../../../../packages/vibestack/src/lint-polyglot.ts#L2160-L2191)*

### `checkCargoTomlLints(ownerDir, manifests, issues)`

*Takes `ownerDir` (text), `manifests` (list of text), and `issues` (list of `PolyglotLintIssue`).*

- Sets the forbidden clippy to `new Set(["unwrap_used", "expect_used", "panic", "todo", "unimplemented", "dbg_macro…`.
- Walks through each direction in the manifests:
  - When the direction starts with "gen/" or the direction is not "gen/Cargo.toml":
    - Sets the text to nothing (`undefined`).
    - Tries to updates the text to `fs.readFileSync(path.join(ownerDir, rel), "utf8")`; if that fails, skips to the next iteration.
    - Splits `text` on /\r?\n/.
    - Sets the section to "".
    - For let idx = 0; idx < lines.length; idx += 1:
      - Trims whitespace from `lines[idx]!.replace(/#.*$/, "")`.
      - When the clean exists:
        - Calls `/^\[([^\]]+)\]$/.exec(clean)`.
        - When the hdr exists:
          - Updates the section to `hdr[1]!.trim()`.
          - Skips to the next iteration.
        - Sets the is rust lints to section === "lints.rust" || section === "workspace.lints.rust.
        - Sets the is clippy lints to section === "lints.clippy" || section === "workspace.lints.clippy.
        - When the is rust lints exists and the is clippy lints is missing:
          - Calls `/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/.exec(clean)`.
          - When the kv exists:
            - Sets the key to `kv[1]`.
            - Calls `(/\blevel\s*=\s*["']?([a-z]+)["']?/i.exec(kv[2]!)?.[1] ?? kv[2]!.replace(/^["']|["']$/g…`.
            - If the is rust lints exists and the key is "unsafe_code" and the level is "allow" or the level is "warn", appends an object containing `rule`, `file`, `line`, and `message` to the issues.
            - If the is clippy lints exists and the forbidden clippy already contains the key and the level is "allow" or the level is "warn", appends an object containing `rule`, `file`, `line`, and `message` to the issues.

*Source: [lint-polyglot.ts:2193–2231](../../../../packages/vibestack/src/lint-polyglot.ts#L2193-L2231)*

### `auditCargoTomlLints(ownerDir)`

*Takes `ownerDir` (text); returns list of `PolyglotLintIssue`.*

- Calls `collectRustWorkspaceCrates(ownerDir)`.
- Sets the issues to an empty list.
- Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
- Calls `sortIssues(issues)`.
- Returns the issues.

*Source: [lint-polyglot.ts:2233–2239](../../../../packages/vibestack/src/lint-polyglot.ts#L2233-L2239)*

### `lintRustOwner(ownerDir, lang)`

*Takes `ownerDir` (text) and `lang` ("rust" or "solana"); returns `PolyglotLintResult`.*

- Calls `walkFiles(ownerDir, ".rs")`.
- If the files is empty, delegates to `summarize(lang, [])`.
- Calls `collectRustWorkspaceCrates(ownerDir)`.
- Sets the issues to an empty list.
- Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
- Walks through each direction in the files:
  - Reads file `path.join(ownerDir, rel)`.
  - Calls `lintRustFile(rel, source, lang, ownCrates, issues)`.
- Calls `sortIssues(issues)`.
- Delegates to `summarize(lang, issues)`.

*Source: [lint-polyglot.ts:2241–2253](../../../../packages/vibestack/src/lint-polyglot.ts#L2241-L2253)*

### `tokenizeCStyle(source)`

*Takes `source` (text); returns `CStyleTokenized`.*

- Splits `source` on /\r?\n/.
- Sets the code lines to an empty list.
- Sets the comment lines to `new Map<number, string[]>()`.
- Helper **`addComment(lineNo, text)`:**
  - Sets the list to `commentLines.get(lineNo)` (falling back to an empty list).
  - Appends the text to the list.
  - Saves the line no in the comment lines.
- Sets the in block to false.
- Sets the in triple to false.
- For let idx = 0; idx < rawLines.length; idx += 1:
  - Sets the line no to `idx + 1`.
  - Sets the raw to the entry for the index in rawLines.
  - Sets the out to "".
  - Sets the quote to nothing (`undefined`).
  - Sets the escaped to false.
  - Sets the block start to 0 when the in block exists, otherwise -1.
  - For let i = 0; i < raw.length; i += 1:
    - Sets the ch to the entry for `i` in raw.
    - Sets the next to the next entry in the raw.
    - When the in block exists:
      - When the ch is "*" and the next is "/":
        - Calls `addComment(lineNo, raw.slice(blockStart, i + 2))`.
        - Updates the in block to false.
        - Updates the block start to -1.
        - Updates `i += 1`.
        - Updates `out += " "`.
      - Skips to the next iteration.
    - When the in triple exists:
      - When the ch is '"' and the next is '"' and `raw[i + 2]` is '"':
        - Updates the in triple to false.
        - Updates `i += 2`.
      - Skips to the next iteration.
    - When the quote exists:
      - When the escaped exists:
        - Updates the escaped to false.
        - Skips to the next iteration.
      - When the ch is "\\":
        - Updates the escaped to true.
        - Skips to the next iteration.
      - If the ch is the quote, updates the quote to nothing (`undefined`).
      - Skips to the next iteration.
    - When the ch is "/" and the next is "/":
      - Calls `addComment(lineNo, raw.slice(i))`.
      - Exits the loop.
    - When the ch is "/" and the next is "*":
      - Updates the in block to true.
      - Updates the block start to `i`.
      - Updates `i += 1`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - When the ch is '"' and the next is '"' and `raw[i + 2]` is '"':
      - Updates the in triple to true.
      - Updates `i += 2`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - When the ch is '"' or the ch is "'":
      - Updates the quote to the ch.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - Updates `out += ch`.
  - If the in block exists and the block start is at least 0, calls `addComment(lineNo, raw.slice(blockStart))`.
  - Appends the out to the code lines.
- Returns `codeLines`, `commentLines`, and `rawLines`.

*Source: [lint-polyglot.ts:2261–2336](../../../../packages/vibestack/src/lint-polyglot.ts#L2261-L2336)*

### `checkCStyleFunctionLengths(codeLines, fnHeaderRe, rule, rel, issues)`

*Takes `codeLines` (list of text), `fnHeaderRe` (`RegExp`), `rule` (text), `rel` (text), and `issues` (list of `PolyglotLintIssue`).*

- For let i = 0; i < codeLines.length; i += 1:
  - Calls `fnHeaderRe.exec(codeLines[i]!)`.
  - When `m` exists:
    - Sets the function name to m[1] ?? "anonymous.
    - Sets the depth to 0.
    - Sets the opened to false.
    - Sets the non empty to 0.
    - For let j = i; j < codeLines.length; j += 1:
      - Sets the line to the entry for `j` in codeLines.
      - If `line.trim().length` exceeds 0, updates `nonEmpty += 1`.
      - Walks through each ch in the line:
        - When the ch is "{":
          - Updates `depth += 1`.
          - Updates the opened to true.
        - Otherwise:
          - If the ch is "}", updates `depth -= 1`.
      - When the opened exists and the depth is at most 0:
        - If the non empty exceeds the maximum function lines (`MAX_FUNCTION_LINES`), appends an object containing `rule`, `line`, and `message` to the issues.
        - Exits the loop.
      - If the opened is missing and `line.includes(";")`, exits the loop.

*Source: [lint-polyglot.ts:2338–2373](../../../../packages/vibestack/src/lint-polyglot.ts#L2338-L2373)*

### `checkCStyleComments(commentLines, rel, cfg, issues)`

*Takes `commentLines` (`ReadonlyMap<number, string[]>`), `rel` (text), `cfg` (`CStyleCommentRules`), and `issues` (list of `PolyglotLintIssue`).*

- Walks through each entry (`lineNo` and `list`) in the comment lines:
  - Walks through each `c` in the list:
    - When `WARN_COMMENT_RE.test(c)`:
      - Appends an object containing `rule`, `file`, `line`, and `message` to the issues.
      - Skips to the next iteration.
    - Calls `cfg.disableRe.exec(c)`.
    - When the dm exists:
      - Sets the directive to `dm[1]`.
      - Trims whitespace from `(dm[2] ?? "")`.
      - Trims whitespace from `rest.split("--", 1)[0]!`.
      - Calls `Boolean(cfg.allowParenSingleRule && /^\([A-Za-z0-9_-]+\)$/.test(rest))`.
      - When `!/[A-Za-z0-9_-]+/.test(beforeReason)`:
        - Appends an object containing `rule`, `file`, `line`, and `message` to the issues.
      - Otherwise:
        - When `cfg.forbiddenDisableRe.test(beforeReason)`:
          - Appends an object containing `rule`, `file`, `line`, and `message` to the issues.
        - Otherwise:
          - If the is native paren rule is missing and `!REASON_SUFFIX_RE.test(rest)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
      - Skips to the next iteration.
    - If `!cfg.allowedRe.test(c)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.

*Source: [lint-polyglot.ts:2386–2418](../../../../packages/vibestack/src/lint-polyglot.ts#L2386-L2418)*

### `collectTypedSecretVars(codeLines, declRe)`

*Takes `codeLines` (list of text) and `declRe` (`RegExp`); returns set of text.*

```mermaid
flowchart TD
    s1(["collectTypedSecretVars"])
    s2["Set secret vars"]
    s1 --> s2
    s3["For each line in codeLines"]
    s2 --> s3
    s4(["Return secretVars"])
    s3 --> s4
```

- Sets the secret vars to `new Set<string>()`.
- Walks through each line in the code lines:
  - Calls `declRe.exec(line)`.
  - If `m` exists, adds `m[1]!` to the secret vars.
  - Calls `/\b([A-Za-z_]\w*)\s*:\s*Secret\w*/.exec(line)`.
  - If `p` exists, adds `p[1]!` to the secret vars.
- Returns the secret vars.

*Source: [lint-polyglot.ts:2420–2429](../../../../packages/vibestack/src/lint-polyglot.ts#L2420-L2429)*

### `checkSecretLogLine(secretVars, line, raw, logRe, rule, rel, lineNo, issues)`

*Takes `secretVars` (set of text), `line` (text), `raw` (text), `logRe` (`RegExp`), `rule` (text), `rel` (text), `lineNo` (number), and `issues` (list of `PolyglotLintIssue`).*

```mermaid
flowchart TD
    s1(["checkSecretLogLine"])
    s2{"the secret vars' size is 0 or !logRe.test(l…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["For each v in secretVars"]
    s2 --> s4
```

- Returns if the secret vars' size is 0 or `!logRe.test(line)`.
- Walks through each `v` in the secret vars:
  - When `new RegExp(`\\b${v}\\b`).test(raw)`:
    - Appends an object containing `rule`, `line`, and `message` to the issues.
    - Returns.

*Source: [lint-polyglot.ts:2431–2448](../../../../packages/vibestack/src/lint-polyglot.ts#L2431-L2448)*

### `lintSimpleOwner(ownerDir, lang, ext, lintFile)`

*Takes `ownerDir` (text), `lang` (`TargetLang`), `ext` (text), and `lintFile` (`(rel: string, source: string, issues: PolyglotLintIssue[]) …`); returns `PolyglotLintResult`.*

- Calls `walkFiles(ownerDir, ext)`.
- If the files is empty, delegates to `summarize(lang, [])`.
- Sets the issues to an empty list.
- Walks through each direction in the files:
  - Calls `lintFile(rel, fs.readFileSync(path.join(ownerDir, rel), "utf8"), issues)`.
- Calls `sortIssues(issues)`.
- Delegates to `summarize(lang, issues)`.

*Source: [lint-polyglot.ts:2450–2464](../../../../packages/vibestack/src/lint-polyglot.ts#L2450-L2464)*

### `SOL_COMMENT_RULES`

| Key | Value |
| :--- | :--- |
| `warnRule` | "solidity/hygiene" |
| `commentRule` | "solidity/comments" |
| `disableRule` | "solidity/disable-directives" |
| `allowedRe` | /^(?:\/\/\/\|\/\*\*\|\s*\*\|\/\/\s*(?:SPDX-License-Identifier\s*:\|[A-Z… |
| `disableRe` | /\b(forge-lint\s*:\s*disable[^\s(]*\|slither-disable[^\s]*)\b(.*)$/i |
| `forbiddenDisableRe` | /\b(?:reentrancy-eth\|arbitrary-send-eth\|suicidal\|controlled-delegat… |
| `strayMessage` | "stray comment is forbidden; only SPDX, NatSpec, spec citations, @a… |
| `allowParenSingleRule` | true |

*Source: [lint-polyglot.ts:2466–2475](../../../../packages/vibestack/src/lint-polyglot.ts#L2466-L2475)*

### `lintSolidityFile(rel, source, issues)`

*Takes `rel` (text), `source` (text), and `issues` (list of `PolyglotLintIssue`).*

```mermaid
flowchart TD
    s1(["lintSolidityFile"])
    s2["tokenizeCStyle(source)"]
    s1 --> s2
    s3["rel.startsWith(src/)"]
    s2 --> s3
    s4["rel.startsWith(script/)"]
    s3 --> s4
    s5["checkCStyleComments(commentLines, rel, SOL_CO…"]
    s4 --> s5
    s6["For let i = 0; i codeLines.length; i += 1"]
    s5 --> s6
    s7{"the is source exists?"}
    s6 --> s7
    s8["checkCStyleFunctionLengths(codeLines, /\bfu…"]
    s7 -- "Yes" --> s8
```

- Calls `tokenizeCStyle(source)`.
- Calls `rel.startsWith("src/")`.
- Calls `rel.startsWith("script/")`.
- Calls `checkCStyleComments(commentLines, rel, SOL_COMMENT_RULES, issues)`.
- For let i = 0; i < codeLines.length; i += 1:
  - Sets the line no to `i + 1`.
  - Sets the line to the entry for `i` in codeLines.
  - Sets the raw to the entry for `i` in rawLines.
  - If the is source exists or the is script exists and `SOL_PRIVKEY_ASSIGN_RE.test(raw)` or `SOL_VM_PRIVKEY_RE.test(raw)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - When the is source exists:
    - If `/\btx\s*\.\s*origin\b/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - If `/\bselfdestruct\s*\(/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - If `/\bsuicide\s*\(/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - If `/\.\s*delegatecall\s*\(/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - If `/\bassembly\s*(?:"[^"]*"\s*)?\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - If `/\bunchecked\s*\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - When `/\.\s*(?:call|send)\s*(?:\{[^}]*\}\s*)?\(/.test(line)`:
      - Calls `/\(\s*bool\b[^=]*=|\bbool\s+\w+\s*=|\b(?:require|if|assert)\s*\(/.test(line)`.
      - If the checked is missing, appends an object containing `rule`, `file`, and `line` to the issues.
- If the is source exists, calls `checkCStyleFunctionLengths(codeLines, /\bfunction\s+([A-Za-z_]\w*)\s*\(/, "solidity/max…`.

*Source: [lint-polyglot.ts:2479–2565](../../../../packages/vibestack/src/lint-polyglot.ts#L2479-L2565)*

### `lintSolidityOwner(ownerDir)`

*Takes `ownerDir` (text); returns `PolyglotLintResult`.*

```mermaid
flowchart TD
    s1(["lintSolidityOwner"])
    s2["Set files"]
    s1 --> s2
    s3["For each dirName in [src, script, test]"]
    s2 --> s3
    s4{"the files is empty?"}
    s3 --> s4
    s5["summarize(solidity, [])"]
    s4 -- "Yes" --> s5
    s6["Set issues"]
    s4 --> s6
    s7["For each rel in files"]
    s6 --> s7
    s8["sortIssues(issues)"]
    s7 --> s8
    s9["summarize(solidity, issues)"]
    s8 --> s9
```

- Sets the files to an empty list.
- Walks through each directory name in `["src", "script", "test"]`:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(sub)`, calls `walkFiles(sub, ".sol", dirName, files, SOLIDITY_SKIP_DIRS)`.
- If the files is empty, delegates to `summarize("solidity", [])`.
- Sets the issues to an empty list.
- Walks through each direction in the files:
  - Reads file `path.join(ownerDir, rel)`.
  - Calls `lintSolidityFile(rel, source, issues)`.
- Calls `sortIssues(issues)`.
- Delegates to `summarize("solidity", issues)`.

*Source: [lint-polyglot.ts:2567–2583](../../../../packages/vibestack/src/lint-polyglot.ts#L2567-L2583)*

### `SWIFT_COMMENT_RULES`

| Key | Value |
| :--- | :--- |
| `warnRule` | "swift/comments" |
| `commentRule` | "swift/comments" |
| `disableRule` | "swift/disable-directives" |
| `allowedRe` | /^(?:\/\/\/\|\/\*\*\|\s*\*\|\/\/\s*(?:[A-Za-z0-9_./-]+\.md\b\|spec\/\|--… |
| `disableRe` | /\b(swiftlint:disable(?::(?:next\|this\|previous))?)\b(.*)$/i |
| `forbiddenDisableRe` | /\b(?:all\|force_unwrapping\|force_try\|force_cast)\b/i |
| `strayMessage` | "stray comment is forbidden; only spec citations, doc comments, and… |

*Source: [lint-polyglot.ts:2586–2594](../../../../packages/vibestack/src/lint-polyglot.ts#L2586-L2594)*

### `lintSwiftFile(rel, source, issues)`

*Takes `rel` (text), `source` (text), and `issues` (list of `PolyglotLintIssue`).*

```mermaid
flowchart TD
    s1(["lintSwiftFile"])
    s2["tokenizeCStyle(source)"]
    s1 --> s2
    s3["SWIFT_TEST_FILE_RE.test(rel)"]
    s2 --> s3
    s4["checkCStyleComments(commentLines, rel, SWIFT_…"]
    s3 --> s4
    s5["collectTypedSecretVars(codeLines, /\b(?:let/v…"]
    s4 --> s5
    s6["For let i = 0; i codeLines.length; i += 1"]
    s5 --> s6
    s7{"the is test is missing?"}
    s6 --> s7
    s8["checkCStyleFunctionLengths(codeLines, /\bfu…"]
    s7 -- "Yes" --> s8
```

- Calls `tokenizeCStyle(source)`.
- Calls `SWIFT_TEST_FILE_RE.test(rel)`.
- Calls `checkCStyleComments(commentLines, rel, SWIFT_COMMENT_RULES, issues)`.
- Calls `collectTypedSecretVars(codeLines, /\b(?:let|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)`.
- For let i = 0; i < codeLines.length; i += 1:
  - Sets the line no to `i + 1`.
  - Sets the line to the entry for `i` in codeLines.
  - Sets the raw to the entry for `i` in rawLines.
  - When the is test exists:
    - If `/\bXCTSkip\s*\(/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - Skips to the next iteration.
  - If `/\b(?:try|as)!(?!\s*=)/.test(line)` or `/[A-Za-z0-9_\])]!(?!=)/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - If `/\b(?:fatalError|preconditionFailure|exit)\s*\(/.test(line)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - If `/\b(?:Unsafe(?:Mutable)?(?:Raw)?(?:Buffer)?Pointer|unsafeBitCast)\b/.test(line)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - When `/\b(?:sleep|usleep|Thread\.sleep|Timer\.scheduledTimer)\s*\(/.test(line)`:
    - Appends an object containing `rule`, `file`, and `line` to the issues.
  - Otherwise:
    - When `/\bTask\.sleep\s*\(([^)]*)\)/.test(line)`:
      - Sets the argument to /\bTask\.sleep\s*\(([^)]*)\)/.exec(line)?.[1] ?? ".
      - If `!/^(?:nanoseconds:\s*)?0$/.test(arg.trim())`, appends an object containing `rule`, `file`, and `line` to the issues.
  - If `/(?<![A-Za-z0-9_.])\b(?:print|debugPrint|dump)\s*\(/.test(line)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - If `/environment\s*\[\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\]\s*\?\?\s*"[^"]+"/i.test(raw)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - If `/\b(?:execute|query|rawQuery)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\\\(/i.test(raw)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:print|debugPrint|NSLog|os_log|logger\.\…`.
- If the is test is missing, calls `checkCStyleFunctionLengths(codeLines, /\bfunc\s+([A-Za-z_]\w*)\s*[<(]/, "swift/max-line…`.

*Source: [lint-polyglot.ts:2596–2646](../../../../packages/vibestack/src/lint-polyglot.ts#L2596-L2646)*

### `KOTLIN_COMMENT_RULES`

| Key | Value |
| :--- | :--- |
| `warnRule` | "kotlin/comments" |
| `commentRule` | "kotlin/comments" |
| `disableRule` | "kotlin/disable-directives" |
| `allowedRe` | /^(?:\/\*\*\|\s*\*\|\/\/\s*(?:[A-Za-z0-9_./-]+\.md\b\|spec\/\|--\s*\S\|@… |
| `disableRe` | /\b(ktlint-disable\|detekt\s*:\s*disable)\b(.*)$/i |
| `forbiddenDisableRe` | KOTLIN_FORBIDDEN_SUPPRESS_RE |
| `strayMessage` | "stray comment is forbidden; only spec citations, KDoc, and governe… |

*Source: [lint-polyglot.ts:2650–2658](../../../../packages/vibestack/src/lint-polyglot.ts#L2650-L2658)*

### `lintKotlinFile(rel, source, issues)`

*Takes `rel` (text), `source` (text), and `issues` (list of `PolyglotLintIssue`).*

- Calls `tokenizeCStyle(source)`.
- Calls `KOTLIN_TEST_FILE_RE.test(rel)`.
- Calls `checkCStyleComments(commentLines, rel, KOTLIN_COMMENT_RULES, issues)`.
- Calls `collectTypedSecretVars(codeLines, /\b(?:val|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)`.
- For let i = 0; i < codeLines.length; i += 1:
  - Sets the line no to `i + 1`.
  - Sets the line to the entry for `i` in codeLines.
  - Sets the raw to the entry for `i` in rawLines.
  - Calls `/@Suppress\s*\(([^)]*)\)/.exec(raw)`.
  - When the sup exists:
    - Trims whitespace from `sup[1]!`.
    - When the argument is missing:
      - Appends an object containing `rule`, `file`, and `line` to the issues.
    - Otherwise:
      - When `KOTLIN_FORBIDDEN_SUPPRESS_RE.test(arg)`:
        - Appends an object containing `rule`, `file`, and `line` to the issues.
      - Otherwise:
        - If `!hasLineCommentMatch(commentLines, lineNo, REASON_SUFFIX_RE)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - When the is test exists:
    - If `/@(?:Ignore|Disabled)\b/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - If `/\b(?:mockk|spyk|Mockito\.mock)\s*[` is below `(]/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
    - Skips to the next iteration.
  - If `line.includes("!!")`, appends an object containing `rule`, `file`, and `line` to the issues.
  - If `/\b(?:TODO|error|exitProcess)\s*\(|\bSystem\.exit\s*\(/.test(line)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - If `/\bsun\.misc\.Unsafe\b|\bRuntime\.getRuntime\s*\(\s*\)\s*\.exec\s*\(/.test(line) || (/\bProcessBuilder\s*\(/.test(line) && /"(?:sh|bash|cmd…`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - When `/\bThread\.sleep\s*\(|\bTimer\s*\(\s*\)\s*\.schedule\s*\(/.test(line)`:
    - Appends an object containing `rule`, `file`, and `line` to the issues.
  - Otherwise:
    - When `/\bdelay\s*\(([^)]*)\)/.test(line)`:
      - Sets the argument to /\bdelay\s*\(([^)]*)\)/.exec(line)?.[1]?.trim() ?? ".
      - If `!/^0L?$/.test(arg)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - If `/(?<![A-Za-z0-9_.])\b(?:println|print)\s*\(/.test(line)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - If `/System\.getenv\s*\(\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\)\s*\?:\s*"[^"]+"/i.test(raw)`, appends an object containing `rule`, `file`, `line`, and `message` to the issues.
  - If `/\b(?:rawQuery|execSQL|executeQuery|executeUpdate)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\$[A-Za-z_{]/i.test(raw)`, appends an object containing `rule`, `file`, and `line` to the issues.
  - Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:println|print|Log\.[diewv]|logger\.\w+)…`.
- If the is test is missing, calls `checkCStyleFunctionLengths(codeLines, /\bfun\s+(?:<[^>]+>\s*)?(?:[A-Za-z_]\w*\.)?([A-Za…`.

*Source: [lint-polyglot.ts:2660–2725](../../../../packages/vibestack/src/lint-polyglot.ts#L2660-L2725)*

### `lintSwiftOwner(ownerDir)`

*Takes `ownerDir` (text); returns `PolyglotLintResult`.*

Delegates to `lintSimpleOwner(ownerDir, "swift", ".swift", lintSwiftFile)`.

*Source: [lint-polyglot.ts:2727–2729](../../../../packages/vibestack/src/lint-polyglot.ts#L2727-L2729)*

### `lintKotlinOwner(ownerDir)`

*Takes `ownerDir` (text); returns `PolyglotLintResult`.*

Delegates to `lintSimpleOwner(ownerDir, "kotlin", ".kt", lintKotlinFile)`.

*Source: [lint-polyglot.ts:2731–2733](../../../../packages/vibestack/src/lint-polyglot.ts#L2731-L2733)*

### `lintPolyglotOwner(ownerDir, lang)`

Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners.

*Takes `ownerDir` (text) and `lang` (`TargetLang`); asynchronously returns `PolyglotLintResult`.*

- Resolves path from `ownerDir`.
- If `!fs.existsSync(resolvedOwnerDir)`, delegates to `summarize(lang, [])`.
- Branches on the language:
  When `"python"`:
    - Delegates to `lintPythonOwner(resolvedOwnerDir)`.
  When `"rust"`:
  When `"solana"`:
    - Delegates to `lintRustOwner(resolvedOwnerDir, lang)`.
  When `"solidity"`:
    - Delegates to `lintSolidityOwner(resolvedOwnerDir)`.
  When `"swift"`:
    - Delegates to `lintSwiftOwner(resolvedOwnerDir)`.
  When `"kotlin"`:
    - Delegates to `lintKotlinOwner(resolvedOwnerDir)`.
  When `"vibelang"`:
  When `"ts"`:
  When `"specs-only"`:
    - Returns an object containing `ok`, `issues`, `summary`, and `lang`.

*Source: [lint-polyglot.ts:2736–2758](../../../../packages/vibestack/src/lint-polyglot.ts#L2736-L2758)*

### `policyLintStageFailure(ownerDir, lang)`

Run `lintPolyglotOwner` and convert any failures into a target stage outcome.

*Takes `ownerDir` (text) and `lang` (`TargetLang`); asynchronously returns optional `{ readonly ok: false; readonly summary: string; readonly detail: string; readonly cacheable: false; }`.*

Awaits `lintPolyglotOwner(ownerDir, lang)` (Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners.), then returns nothing (`undefined`) when `policy.ok`, otherwise returns an object containing `ok`, `summary`, and `detail`.

*Source: [lint-polyglot.ts:2761–2773](../../../../packages/vibestack/src/lint-polyglot.ts#L2761-L2773)*
