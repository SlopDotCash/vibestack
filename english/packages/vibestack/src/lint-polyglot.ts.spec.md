# lint-polyglot.ts

*Source: [packages/vibestack/src/lint-polyglot.ts](../../../../packages/vibestack/src/lint-polyglot.ts) · TypeScript · rev `bc696549a651`*

## Types & Contracts

- **`PolyglotLintIssue`** *(interface)* — readonly `rule: string`, readonly `file: string`, readonly `line: number`, readonly `message: string` · [lint-polyglot.ts:8–13](../../../../packages/vibestack/src/lint-polyglot.ts#L8-L13)
- **`PolyglotLintResult`** *(interface)* — readonly `ok: boolean`, readonly `issues: readonly PolyglotLintIssue[]`, readonly `summary: string` · [lint-polyglot.ts:15–19](../../../../packages/vibestack/src/lint-polyglot.ts#L15-L19)
- **`RustToken`** *(interface)* — readonly `kind: "ident" | "punct" | "string" | "comment"`, readonly `text: string`, readonly `line: number` · [lint-polyglot.ts:1333–1337](../../../../packages/vibestack/src/lint-polyglot.ts#L1333-L1337)
- **`CStyleTokenized`** *(interface)* — readonly `codeLines: string[]`, readonly `commentLines: Map<number, string[]>`, readonly `rawLines: string[]` · [lint-polyglot.ts:2255–2259](../../../../packages/vibestack/src/lint-polyglot.ts#L2255-L2259)
- **`CStyleCommentRules`** *(interface)* — readonly `warnRule: string`, readonly `commentRule: string`, readonly `disableRule: string`, readonly `allowedRe: RegExp`, readonly `disableRe: RegExp`, readonly `forbiddenDisableRe: RegExp`, readonly `strayMessage: string`, readonly `allowParenSingleRule?: boolean` · [lint-polyglot.ts:2375–2384](../../../../packages/vibestack/src/lint-polyglot.ts#L2375-L2384)

## Behavior

### `walkFiles(baseDir, ext, relBase?, out?, extraSkipDirs?)`

*Takes `baseDir` (`string`), `ext` (`string`), optional `relBase` (`string`), optional `out` (`string[]`), and optional `extraSkipDirs` (`ReadonlySet<string>`); returns `string[]`.*

- Sets `entries` to `undefined`.
- Tries to updates `entries = fs.readdirSync(baseDir, { withFileTypes: true })`; if that fails, returns `out`.
- Calls `entries.sort((a, b) => a.name.localeCompare(b.name))`.
- **For each `entry` in `entries`:**
  - **If** `entry.isDirectory()`:
    - If `SKIP_DIRS` already contains `entry.name` or `extraSkipDirs?.has(entry.name)` or `entry.name` starts with `"."`, skips to the next iteration.
    - Calls `walkFiles( path.join(baseDir, entry.name), ext, relBase ? `${relBase}/${entry.name}` : …`.
  - **Otherwise:**
    - If `entry.isFile()` and `entry.name` ends with `ext`, appends `relBase ? `${relBase}/${entry.name}` : entry.name` to `out`.
- Returns `out`.

*Source: [lint-polyglot.ts:52–81](../../../../packages/vibestack/src/lint-polyglot.ts#L52-L81)*

### `summarize(lang, issues)`

*Takes `lang` (`TargetLang`) and `issues` (`readonly PolyglotLintIssue[]`); returns `PolyglotLintResult`.*

Returns `{ ok: true, issues, summary: `polyglot policy checks passed (${lang})` }` if `issues` is empty, then returns `{ ok: false, issues, summary: `polyglot policy checks found ${issues.length} issue${issue…`.

*Source: [lint-polyglot.ts:83–92](../../../../packages/vibestack/src/lint-polyglot.ts#L83-L92)*

### `sortIssues(issues)`

*Takes `issues` (`PolyglotLintIssue[]`).*

Calls `issues.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeC…`.

*Source: [lint-polyglot.ts:94–96](../../../../packages/vibestack/src/lint-polyglot.ts#L94-L96)*

### `resolveVenvPython(ownerDir)`

*Takes `ownerDir` (`string`); returns `string | undefined`.*

- Sets `binDir` to `"Scripts"` when `process.platform` is "win32", otherwise `"bin"`.
- Sets `ext` to `".exe"` when `process.platform` is "win32", otherwise `""`.
- **For each `name` in `["python3", "python"]`:**
  - Calls `path.join(ownerDir, ".venv", binDir, `${name}${ext}`)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns `candidate`.
    **On failure:**
      - Skips to the next iteration.
- Returns `undefined`.

*Source: [lint-polyglot.ts:1255–1268](../../../../packages/vibestack/src/lint-polyglot.ts#L1255-L1268)*

### `collectPythonOwnerContext(ownerDir)`

*Takes `ownerDir` (`string`); returns `{ ownMachines: string[]; localPkgs: string[]; }`.*

- Sets `ownMachines` to `[]`.
- Calls `path.join(ownerDir, "gen")` (as `genDir`).
- **If** `fs.existsSync(genDir)`:
  - **Tries the following:**
    - **For each `item` in `fs.readdirSync(genDir)`:**
      - If `item` ends with `"_machine.py"`, appends `item.slice(0, -3)` to `ownMachines`.
    **On failure:** handles it with ``.
- Sets `localPkgs` to `new Set<string>(["gen", "src"])`.
- **For each `base` in `[ownerDir, path.join(ownerDir, "src")]`:**
  - If `!fs.existsSync(base)`, skips to the next iteration.
  - **Tries the following:**
    - **For each `item` in `fs.readdirSync(base, { withFileTypes: true })`:**
      - If `item.isDirectory()` and `SKIP_DIRS` does not contain `item.name` and `item.name` does not start with `"."`, calls `localPkgs.add(item.name)`.
    **On failure:** handles it with ``.
- Returns `{ ownMachines, localPkgs: [...localPkgs] }`.

*Source: [lint-polyglot.ts:1270–1292](../../../../packages/vibestack/src/lint-polyglot.ts#L1270-L1292)*

### `lintPythonOwner(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<PolyglotLintResult>`.*

- Calls `walkFiles(ownerDir, ".py")` (as `files`).
- If `files` is empty, returns the result of `summarize("python", [])`.
- Sets `pyBin` to `resolveVenvPython(ownerDir) ?? onPath("python3") ?? onPath("python")`.
- If `pyBin` is missing or false, returns the result of `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: "python3 is…`.
- Calls `collectPythonOwnerContext(ownerDir)` (as `{ ownMachines, localPkgs }`).
- Sets `output` to `new Promise<{ code: number; stdout: string; stderr: string }>((resolve, reject) => …`.
- If `output.code` is not `0`, returns the result of `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: `Python AST…`.
- Calls `JSON.parse(output.stdout)` (as `parsed`).
- Returns the result of `summarize("python", parsed)`.

*Source: [lint-polyglot.ts:1294–1331](../../../../packages/vibestack/src/lint-polyglot.ts#L1294-L1331)*

### `matchRustRawString(text, idx)`

*Takes `text` (`string`) and `idx` (`number`); returns `{ hashes: number; quoteIdx: number; } | undefined`.*

- Returns `undefined` if `text[idx]` is not "r".
- Sets `j` to `idx + 1`.
- **For j < text.length && text[j] === "#":**
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` if `text[j]` is '"'.
- Returns `undefined`.

*Source: [lint-polyglot.ts:1339–1345](../../../../packages/vibestack/src/lint-polyglot.ts#L1339-L1345)*

### `tokenizeRust(source)`

*Takes `source` (`string`); returns `RustToken[]`.*

- Sets `tokens` to `[]`.
- Sets `line` to `1`.
- Sets `i` to `0`.
- **For i < source.length:**
  - Sets `ch` to `source[i]`.
  - Sets `next` to `source[i + 1]`.
  - **If** `ch` is "\n":
    - Updates `line += 1`.
    - Updates `i += 1`.
    - Skips to the next iteration.
  - **If** `ch` is " " or `ch` is "\t" or `ch` is "\r":
    - Updates `i += 1`.
    - Skips to the next iteration.
  - **If** `ch` is "/" and `next` is "/":
    - Sets `startLine` to `line`.
    - Sets `start` to `i`.
    - **For i < source.length && source[i] !== "\n":**
      - Updates `i += 1`.
    - Appends `{ kind: "comment", text: source.slice(start, i), line: star…` to `tokens`.
    - Skips to the next iteration.
  - **If** `ch` is "/" and `next` is "*":
    - Sets `startLine` to `line`.
    - Sets `start` to `i`.
    - Sets `depth` to `1`.
    - Updates `i += 2`.
    - **For i < source.length && depth > 0:**
      - If `source[i]` is "\n", updates `line += 1`.
      - **If** `source[i]` is "/" and `source[i + 1]` is "*":
        - Updates `depth += 1`.
        - Updates `i += 2`.
      - **Otherwise:**
        - **If** `source[i]` is "*" and `source[i + 1]` is "/":
          - Updates `depth -= 1`.
          - Updates `i += 2`.
        - **Otherwise:**
          - Updates `i += 1`.
    - Appends `{ kind: "comment", text: source.slice(start, i), line: star…` to `tokens`.
    - Skips to the next iteration.
  - **If** `ch` is "r" or `ch` is "b" or `ch` is "c" and `next` is "r" and `(ch` is `"r" ? matchRustRawString(source, i) : matchRustRawString(source, i …`:
    - Sets `rawStart` to `matchRustRawString(source, i)!` when `ch` is "r", otherwise `matchRustRawString(source, i + 1)!`.
    - Sets `startLine` to `line`.
    - Sets `start` to `i`.
    - Updates `i = rawStart.quoteIdx + 1`.
    - Sets `closing` to ``"${"#".repeat(rawStart.hashes)}``.
    - **For i < source.length:**
      - If `source[i]` is "\n", updates `line += 1`.
      - **If** `source` starts with `closing, i`:
        - Updates `i += closing.length`.
        - Exits the loop.
      - Updates `i += 1`.
    - Appends `{ kind: "string", text: source.slice(start, i), line: start…` to `tokens`.
    - Skips to the next iteration.
  - **If** `ch` is '"' or `ch` is "b" or `ch` is "c" and `next` is '"':
    - Sets `startLine` to `line`.
    - Sets `start` to `i`.
    - Updates `i += ch === '"' ? 1 : 2`.
    - **For i < source.length:**
      - If `source[i]` is "\n", updates `line += 1`.
      - **If** `source[i]` is "\\":
        - Updates `i += 2`.
        - Skips to the next iteration.
      - **If** `source[i]` is '"':
        - Updates `i += 1`.
        - Exits the loop.
      - Updates `i += 1`.
    - Appends `{ kind: "string", text: source.slice(start, i), line: start…` to `tokens`.
    - Skips to the next iteration.
  - **If** `ch` is "'" or `ch` is "b" and `next` is "'":
    - Sets `qIdx` to `i` when `ch` is "'", otherwise `i + 1`.
    - Sets `startLine` to `line`.
    - Sets `endIdx` to `-1`.
    - **If** `source[qIdx + 1]` is "\\":
      - Sets `k` to `qIdx + 2`.
      - **If** `source[k]` is "u" and `source[k + 1]` is "{":
        - Calls `source.indexOf("}", k + 2)` (as `close`).
        - If `close` exceeds `0` and `source[close + 1]` is "'", updates `endIdx = close + 1`.
      - **Otherwise:**
        - **If** `source[k]` is "x" and `source[k + 3]` is "'":
          - Updates `endIdx = k + 3`.
        - **Otherwise:**
          - If `source[k + 1]` is "'", updates `endIdx = k + 1`.
    - **Otherwise:**
      - If `source[qIdx + 1]` and `source[qIdx + 1]` is not "'" and `source[qIdx + 1]` is not "\n" and `source[qIdx + 2]` is "'", updates `endIdx = qIdx + 2`.
    - **If** `endIdx` exceeds `0`:
      - Appends `{ kind: "string", text: source.slice(i, endIdx + 1), line: …` to `tokens`.
      - Updates `i = endIdx + 1`.
      - Skips to the next iteration.
  - **If** `/[A-Za-z_]/.test(ch)`:
    - Sets `startLine` to `line`.
    - Sets `start` to `i`.
    - **For i < source.length && /[A-Za-z0-9_]/.test(source[i]!):**
      - Updates `i += 1`.
    - Appends `{ kind: "ident", text: source.slice(start, i), line: startL…` to `tokens`.
    - Skips to the next iteration.
  - **If** `ch` is ":" and `next` is ":":
    - Appends `{ kind: "punct", text: "::", line }` to `tokens`.
    - Updates `i += 2`.
    - Skips to the next iteration.
  - **If** `ch` is "-" and `next === ">"`:
    - Appends `{ kind: "punct", text: "->", line }` to `tokens`.
    - Updates `i += 2`.
    - Skips to the next iteration.
  - Appends `{ kind: "punct", text: ch, line }` to `tokens`.
  - Updates `i += 1`.
- Returns `tokens`.

*Source: [lint-polyglot.ts:1347–1484](../../../../packages/vibestack/src/lint-polyglot.ts#L1347-L1484)*

### `findBalancedEnd(code, openIdx, openChar, closeChar)`

*Takes `code` (`readonly RustToken[]`), `openIdx` (`number`), `openChar` (`string`), and `closeChar` (`string`); returns `number`.*

- Sets `depth` to `0`.
- **For let i = openIdx; i < code.length; i += 1:**
  - Sets `t` to `code[i]!.text`.
  - **If** `t` is `openChar`:
    - Updates `depth += 1`.
  - **Otherwise:**
    - **If** `t` is `closeChar`:
      - Updates `depth -= 1`.
      - Returns `i` if `depth` is `0`.
- Returns `code.length - 1`.

*Source: [lint-polyglot.ts:1486–1497](../../../../packages/vibestack/src/lint-polyglot.ts#L1486-L1497)*

### `parseRustLetBinding(code, letIdx, limit)`

*Takes `code` (`readonly RustToken[]`), `letIdx` (`number`), and `limit` (`number`); returns `{ varName: string; eqIdx: number; } | undefined`.*

- Sets `varName` to `undefined`.
- **For let k = letIdx + 1; k < limit; k += 1:**
  - Sets `t` to `code[k]`.
  - Returns `varName ? { varName, eqIdx: k } : undefined` if `t.text === "="`.
  - Returns `undefined` if `t.text` is ";".
  - If `varName` is missing or false and `t.kind` is "ident" and `t.text` is not "mut", updates `varName = t.text`.
- Returns `undefined`.

*Source: [lint-polyglot.ts:1499–1508](../../../../packages/vibestack/src/lint-polyglot.ts#L1499-L1508)*

### `findRustStatementEnd(code, startIdx, limit)`

*Takes `code` (`readonly RustToken[]`), `startIdx` (`number`), and `limit` (`number`); returns `number`.*

- Sets `semi` to `startIdx`.
- Sets `depth` to `0`.
- **For semi < limit:**
  - Sets `t` to `code[semi]!.text`.
  - **If** `t` is "(" or `t` is "{" or `t` is "[":
    - Updates `depth += 1`.
  - **Otherwise:**
    - **If** `t` is ")" or `t` is "}" or `t` is "]":
      - Updates `depth -= 1`.
    - **Otherwise:**
      - If `t` is ";" and `depth` is `0`, exits the loop.
  - Updates `semi += 1`.
- Returns `semi`.

*Source: [lint-polyglot.ts:1510–1521](../../../../packages/vibestack/src/lint-polyglot.ts#L1510-L1521)*

### `commentLinesByLine(tokens)`

*Takes `tokens` (`readonly RustToken[]`); returns `Map<number, string[]>`.*

- Sets `map` to `new Map<number, string[]>()`.
- **For each `tok` in `tokens`:**
  - If `tok.kind` is not "comment", skips to the next iteration.
  - Sets `list` to `map.get(tok.line) ?? []`.
  - Appends `tok.text` to `list`.
  - Saves `tok.line` in `map`.
- Returns `map`.

*Source: [lint-polyglot.ts:1545–1554](../../../../packages/vibestack/src/lint-polyglot.ts#L1545-L1554)*

### `hasLineCommentMatch(comments, line, re, lookback?)`

*Takes `comments` (`ReadonlyMap<number, string[]>`), `line` (`number`), `re` (`RegExp`), and optional `lookback` (`number`); returns `boolean`.*

- **For let delta = 0; delta <= lookback; delta += 1:**
  - Calls `comments.get(line - delta)` (as `list`).
  - Returns `true` if `list?.some((c) => re.test(c))`.
- Returns `false`.

*Source: [lint-polyglot.ts:1556–1562](../../../../packages/vibestack/src/lint-polyglot.ts#L1556-L1562)*

### `hasForbidUnsafeCode(code)`

*Takes `code` (`readonly RustToken[]`); returns `boolean`.*

- **For let i = 0; i + 5 < code.length; i += 1:**
  - **If** `code[i]!.text === "#"` and `code[i + 1]!.text === "!"` and `code[i + 2]!.text === "["` and `code[i + 3]!.text === "forbid"` and `code[i + 4]!.text === …`:
    - Calls `findBalancedEnd(code, i + 4, "(", ")")` (as `end`).
    - **For let k = i + 5; k < end; k += 1:**
      - Returns `true` if `code[k]!.text === "unsafe_code"`.
- Returns `false`.

*Source: [lint-polyglot.ts:1564–1580](../../../../packages/vibestack/src/lint-polyglot.ts#L1564-L1580)*

### `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`

*Takes `code` (`readonly RustToken[]`), `comments` (`ReadonlyMap<number, string[]>`), `rel` (`string`), `isSrc` (`boolean`), `isTests` (`boolean`), and `issues` (`PolyglotLintIssue[]`).*

- **For let i = 0; i + 2 < code.length; i += 1:**
  - If `code[i]!.text !== "#"`, skips to the next iteration.
  - Sets `isInner` to `code[i + 1]!.text === "!"`.
  - Sets `bracketIdx` to `i + 2` when `isInner`, otherwise `i + 1`.
  - If `code[bracketIdx]?.text` is not "[", skips to the next iteration.
  - Calls `findBalancedEnd(code, bracketIdx, "[", "]")` (as `bracketEnd`).
  - Sets `attrName` to `code[bracketIdx + 1]?.text`.
  - Sets `line` to `code[i]!.line`.
  - **If** `attrName` is "ignore":
    - Appends `{ rule: "rust/test-hygiene", file: rel, line, message: "#[i…` to `issues`.
    - Skips to the next iteration.
  - **If** `attrName` is "automock":
    - Appends `{ rule: "rust/test-hygiene", file: rel, line, message: "moc…` to `issues`.
    - Skips to the next iteration.
  - If `attrName` is not "allow" and `attrName` is not "expect", skips to the next iteration.
  - Calls `code.slice(bracketIdx + 2, bracketEnd).map((t) => t.text).join("")` (as `joined`).
  - If `isSrc` and `/\bunsafe_code\b/.test(joined)`, appends `{ rule: "rust/unsafe", file: rel, line, message: `#[${attrN…` to `issues`.
  - If `RUST_FORBIDDEN_ALLOW_LINTS.test(joined)`, appends `{ rule: "rust/hygiene", file: rel, line, message: `#[${attr…` to `issues`.
  - **If** `isTests` is missing or false and `RUST_REASONED_ALLOW_LINTS.test(joined)`:
    - Calls `/\breason\s*=/.test(joined)` (as `hasAttrReason`).
    - If `hasAttrReason` is missing or false and `!hasLineCommentMatch(comments, line, RUST_ALLOW_REASON_RE)`, appends `{ rule: "rust/hygiene", file: rel, line, message: `#[${attr…` to `issues`.

*Source: [lint-polyglot.ts:1582–1648](../../../../packages/vibestack/src/lint-polyglot.ts#L1582-L1648)*

### `checkRustEgressFnBody(code, bodyStart, bodyEnd, isPubFn, hasLogImport, rel, issues)`

*Takes `code` (`readonly RustToken[]`), `bodyStart` (`number`), `bodyEnd` (`number`), `isPubFn` (`boolean`), `hasLogImport` (`boolean`), `rel` (`string`), and `issues` (`PolyglotLintIssue[]`).*

- Sets `releasedVars` to `new Set<string>()`.
- Sets `sliceUsesReleased` to `(from: number, to: number): boolean => { for (let k = from; k <= to; k += 1) { cons…`.
- **For let i = bodyStart + 1; i < bodyEnd; i += 1:**
  - Sets `tok` to `code[i]`.
  - **If** `tok.text` is "let":
    - Calls `parseRustLetBinding(code, i, bodyEnd)` (as `binding`).
    - **If** `binding`:
      - Calls `findRustStatementEnd(code, binding.eqIdx + 1, bodyEnd)` (as `semi`).
      - If `sliceUsesReleased(binding.eqIdx + 1, semi - 1)`, calls `releasedVars.add(binding.varName)`.
  - **If** `tok.kind` is "ident" and `code[i + 1]?.text === "!"` and `code[i + 2]?.text` is "(" or `code[i + 2]?.text` is "[" or `code[i + 2]?.text` is "{":
    - Sets `openChar` to `code[i + 2]!.text`.
    - Sets `closeChar` to `")"` when `openChar` is "(", otherwise `openChar === "[" ? "]" : "}"`.
    - Calls `findBalancedEnd(code, i + 2, openChar, closeChar)` (as `end`).
    - Sets `isQualifiedLog` to `RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text === "::" && (code[i - 2]?.te…`.
    - Sets `isUnqualifiedLog` to `hasLogImport && RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text !== "::"`.
    - If `RUST_FORBIDDEN_EGRESS_MACROS` already contains `tok.text` or `isQualifiedLog` or `isUnqualifiedLog` and `sliceUsesReleased(i + 3, end - 1)`, appends `{ rule: "machine/egress", file: rel, line: tok.line, messag…` to `issues`.
  - **If** `tok.text` is "Err" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
    - If `sliceUsesReleased(i + 2, end - 1)`, appends `{ rule: "machine/egress", file: rel, line: tok.line, messag…` to `issues`.
  - **If** `tok.text` is "serde_json" and `code[i + 1]?.text` is "::" and `code[i + 2]?.kind` is "ident" and `code[i + 2]!.text.startsWith("to_")` and `code[i +…`:
    - Calls `findBalancedEnd(code, i + 3, "(", ")")` (as `end`).
    - If `sliceUsesReleased(i + 4, end - 1)`, appends `{ rule: "machine/egress", file: rel, line: tok.line, messag…` to `issues`.
  - **If** `isPubFn` and `tok.text` is "return":
    - Calls `findRustStatementEnd(code, i + 1, bodyEnd)` (as `semi`).
    - If `sliceUsesReleased(i + 1, semi - 1)`, appends `{ rule: "machine/egress", file: rel, line: tok.line, messag…` to `issues`.
- **If** `isPubFn`:
  - Sets `tailStart` to `bodyEnd - 1`.
  - Sets `depth` to `0`.
  - **For tailStart > bodyStart:**
    - Sets `t` to `code[tailStart]!.text`.
    - **If** `t` is ")" or `t` is "}" or `t` is "]":
      - Updates `depth += 1`.
    - **Otherwise:**
      - **If** `t` is "(" or `t` is "{" or `t` is "[":
        - Updates `depth -= 1`.
      - **Otherwise:**
        - If `t` is ";" and `depth` is `0`, exits the loop.
    - Updates `tailStart -= 1`.
  - Sets `exprStart` to `tailStart + 1`.
  - Sets `exprEnd` to `bodyEnd - 1`.
  - If `exprStart` is at most `exprEnd` and `code[exprEnd]?.text` is not ";" and `code[exprStart]?.text` is not "return" and `sliceUsesReleased(exprStart, exprEnd)`, appends `{ rule: "machine/egress", file: rel, line: code[exprStart]!…` to `issues`.

*Source: [lint-polyglot.ts:1650–1762](../../../../packages/vibestack/src/lint-polyglot.ts#L1650-L1762)*

### `checkRustRequests(code, rel, issues)`

*Takes `code` (`readonly RustToken[]`), `rel` (`string`), and `issues` (`PolyglotLintIssue[]`).*

- Sets `tainted` to `new Set<string>()`.
- **For let i = 0; i < code.length; i += 1:**
  - Sets `tok` to `code[i]`.
  - If `tok.kind` is "ident" and `RUST_REQ_EXTRACTORS` already contains `tok.text` and `code[i + 1]?.text` is "(" and `code[i + 2]?.kind` is "ident", calls `tainted.add(code[i + 2]!.text)`.
  - **If** `tok.text` is "let":
    - Calls `parseRustLetBinding(code, i, code.length)` (as `binding`).
    - **If** `binding`:
      - Sets `semi` to `binding.eqIdx + 1`.
      - **For semi < code.length && code[semi]!.text !== ";":**
        - Updates `semi += 1`.
      - **For let k = binding.eqIdx + 1; k < semi; k += 1:**
        - Sets `id` to `code[k]!.text`.
        - **If** `RUST_REQ_EXTRACTORS` already contains `id` or `RUST_REQ_IDENTS` already contains `id` or `tainted` already contains `id`:
          - Calls `tainted.add(binding.varName)`.
          - Exits the loop.
  - **If** `tok.text` is "parse_sender" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
    - **For let k = i + 2; k < end; k += 1:**
      - Sets `cur` to `code[k]`.
      - If `cur.kind` is not "ident", skips to the next iteration.
      - Calls `RUST_REQ_EXTRACTORS.has(cur.text)` (as `isExtractor`).
      - Sets `isReqDot` to `(cur.text === "req" || cur.text === "request") && code[k + 1]?.text === "."`.
      - Sets `isReqIdent` to `RUST_REQ_IDENTS.has(cur.text) && code[k - 1]?.text !== "."`.
      - Sets `isTaintedVar` to `tainted.has(cur.text) && code[k - 1]?.text !== "."`.
      - **If** `isExtractor` or `isReqDot` or `isReqIdent` or `isTaintedVar`:
        - Appends `{ rule: "machine/requests", file: rel, line: tok.line, mess…` to `issues`.
        - Exits the loop.

*Source: [lint-polyglot.ts:1764–1806](../../../../packages/vibestack/src/lint-polyglot.ts#L1764-L1806)*

### `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`

*Takes `code` (`readonly RustToken[]`), `comments` (`ReadonlyMap<number, string[]>`), `rel` (`string`), `lang` (`"rust" | "solana"`), `isBin` (`boolean`), `cfgTestRanges` (`readonly [number, number][]`), and `issues` (`PolyglotLintIssue[]`).*

- Sets `inCfgTest` to `(idx: number) => cfgTestRanges.some(([s, e]) => idx >= s && idx <= e)`.
- Sets `dynamicSqlVars` to `new Set<string>()`.
- **For let i = 0; i < code.length; i += 1:**
  - If `inCfgTest(i)`, skips to the next iteration.
  - Sets `tok` to `code[i]`.
  - **If** `tok.text` is "let":
    - Calls `parseRustLetBinding(code, i, code.length)` (as `binding`).
    - **If** `binding`:
      - Calls `findRustStatementEnd(code, binding.eqIdx + 1, code.length)` (as `semi`).
      - **For let k = binding.eqIdx + 1; k < semi; k += 1:**
        - **If** `code[k]!.text === "format"` and `code[k + 1]?.text === "!"` and `code[k + 2]?.text` is "(":
          - Calls `findBalancedEnd(code, k + 2, "(", ")")` (as `fmtEnd`).
          - If `code.slice(k + 3, fmtEnd).some((t) => t.kind === "string" && SQL_KEYWORD_RE.test(t.text))`, calls `dynamicSqlVars.add(binding.varName)`.
  - **If** `tok.text` is "var" and `code[i - 1]?.text` is "::" and `code[i - 2]?.text` is "env" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `argEnd`).
    - Sets `keyTok` to `code[i + 2]`.
    - **If** `keyTok?.kind` is "string" and `SECRET_ENV_KEY_RE.test(keyTok.text)`:
      - Calls `findRustStatementEnd(code, argEnd + 1, code.length)` (as `semi`).
      - **For let k = argEnd + 1; k < semi; k += 1:**
        - **If** `code[k]!.text === "."` and `code[k + 1]?.text` is "unwrap_or" or `code[k + 1]?.text` is "unwrap_or_else" and `code[k + 2]?.text` is "(":
          - Calls `findBalancedEnd(code, k + 2, "(", ")")` (as `fbEnd`).
          - Calls `code.slice(k + 3, fbEnd).some((t) => t.kind === "string" && t.text.length > 2)` (as `hasNonEmptyLit`).
          - If `hasNonEmptyLit`, appends `{ rule: "rust/secrets", file: rel, line: tok.line, message:…` to `issues`.
          - Exits the loop.
  - **If** `RUST_SQL_FUNCS` already contains `tok.text` and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
    - Calls `code.slice(i + 2, end)` (as `argSlice`).
    - Calls `argSlice.some((t, idx) => t.text === "format" && argSlice[idx + 1]?.text === "!" && arg…` (as `hasFormatSql`).
    - Calls `argSlice.some((t) => t.kind === "ident" && dynamicSqlVars.has(t.text))` (as `hasDynamicVar`).
    - If `hasFormatSql` or `hasDynamicVar`, appends `{ rule: "rust/sql-injection", file: rel, line: tok.line, me…` to `issues`.
  - **If** `isBin` is missing or false and `tok.text` is "sleep" and `code[i + 1]?.text` is "(" and `code[i - 1]?.text` is "::":
    - Sets `prev2` to `code[i - 2]?.text`.
    - **If** `prev2` is "thread":
      - Appends `{ rule: "rust/no-timers", file: rel, line: tok.line, messag…` to `issues`.
    - **Otherwise:**
      - **If** `prev2` is "time" and `code[i - 3]?.text` is "::" and `code[i - 4]?.text` is "tokio":
        - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
        - Calls `code.slice(i + 2, end).map((t) => t.text).join("")` (as `argsText`).
        - Calls `/ZERO|from_(?:millis|secs|micros|nanos)\(0\)/.test(argsText)` (as `isZero`).
        - If `isZero` is missing or false, appends `{ rule: "rust/no-timers", file: rel, line: tok.line, messag…` to `issues`.
  - **If** `lang` is "solana":
    - If `tok.text` is "AccountInfo" or `tok.text` is "UncheckedAccount" and `code[i - 1]?.text` is ":", if `!hasLineCommentMatch(comments, tok.line, /\/\/\/\s*CHECK\s*:/, 3)`, appends `{ rule: "solana/account-check", file: rel, line: tok.line, …` to `issues`.
    - If `SOLANA_UNCHECKED_MATH` already contains `tok.text` and `code[i - 1]?.text` is "." and `code[i + 1]?.text` is "(", if `!hasLineCommentMatch(comments, tok.line, /--\s*\S|@audit\b/)`, appends `{ rule: "solana/unchecked-math", file: rel, line: tok.line,…` to `issues`.

*Source: [lint-polyglot.ts:1808–1928](../../../../packages/vibestack/src/lint-polyglot.ts#L1808-L1928)*

### `findRustCfgTestRanges(code)`

*Takes `code` (`readonly RustToken[]`); returns `[number, number][]`.*

- Sets `ranges` to `[]`.
- **For let i = 0; i + 5 < code.length; i += 1:**
  - **If** `code[i]!.text === "#"` and `code[i + 1]?.text` is "[" and `code[i + 2]?.text` is "cfg" and `code[i + 3]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "[", "]")` (as `attrEnd`).
    - Calls `code.slice(i + 4, attrEnd).map((t) => t.text).join("")` (as `joined`).
    - If `!/\btest\b/.test(joined)`, skips to the next iteration.
    - **For let k = attrEnd + 1; k < code.length; k += 1:**
      - **If** `code[k]!.text === "{"`:
        - Calls `findBalancedEnd(code, k, "{", "}")` (as `end`).
        - Appends `[k, end]` to `ranges`.
        - Updates `i = end`.
        - Exits the loop.
      - If `code[k]!.text === ";"`, exits the loop.
- Returns `ranges`.

*Source: [lint-polyglot.ts:1930–1949](../../../../packages/vibestack/src/lint-polyglot.ts#L1930-L1949)*

### `isGeneratedRustCrate(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `name.endsWith("_gen") || name.endsWith("_machine")`.

*Source: [lint-polyglot.ts:1951–1953](../../../../packages/vibestack/src/lint-polyglot.ts#L1951-L1953)*

### `lintRustFile(rel, source, lang, ownCrates, issues)`

*Takes `rel` (`string`), `source` (`string`), `lang` (`"rust" | "solana"`), `ownCrates` (`ReadonlySet<string>`), and `issues` (`PolyglotLintIssue[]`).*

- Calls `tokenizeRust(source)` (as `allTokens`).
- Calls `commentLinesByLine(allTokens)` (as `comments`).
- Calls `allTokens.filter((t) => t.kind !== "comment")` (as `code`).
- Calls `RUST_SRC_FILE_RE.test(rel)` (as `isSrc`).
- Calls `RUST_BIN_FILE_RE.test(rel)` (as `isBin`).
- Calls `RUST_TEST_FILE_RE.test(rel)` (as `isTests`).
- Calls `RUST_CRATE_ROOT_RE.test(rel)` (as `isCrateRoot`).
- Calls `RUST_AUTH_FILE_RE.test(rel)` (as `isAuth`).
- Calls `RUST_EGRESS_FILE_RE.test(rel)` (as `isEgress`).
- Calls `findRustCfgTestRanges(code)` (as `cfgTestRanges`).
- Sets `inCfgTest` to `(idx: number) => cfgTestRanges.some(([s, e]) => idx >= s && idx <= e)`.
- If `isCrateRoot` and `!hasForbidUnsafeCode(code)`, appends `{ rule: "rust/unsafe", file: rel, line: 1, message: "crate …` to `issues`.
- **For each `tok` in `allTokens`:**
  - If `tok.kind` is not "comment", skips to the next iteration.
  - **If** `WARN_COMMENT_RE.test(tok.text)`:
    - Appends `{ rule: "rust/hygiene", file: rel, line: tok.line, message:…` to `issues`.
  - **Otherwise:**
    - If `!RUST_ALLOWED_COMMENT_RE.test(tok.text)`, appends `{ rule: "rust/comments", file: rel, line: tok.line, message…` to `issues`.
- Calls `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`.
- Sets `localModules` to `new Set<string>()`.
- Sets `hasLogImport` to `false`.
- **For let i = 0; i + 1 < code.length; i += 1:**
  - If `code[i]!.text === "mod"` and `code[i + 1]?.kind` is "ident", calls `localModules.add(code[i + 1]!.text)`.
  - **If** `code[i]!.text === "use"` and `code[i + 1]?.kind` is "ident":
    - Sets `rootIdent` to `code[i + 1]!.text`.
    - If `rootIdent` is "tracing" or `rootIdent` is "log", updates `hasLogImport = true`.
    - If `rootIdent` is "mockall" or `rootIdent` is "insta", appends `{ rule: "rust/test-hygiene", file: rel, line: code[i]!.line…` to `issues`.
    - **If** `rootIdent` is "crate" or `rootIdent` is "self" or `rootIdent` is "super" or `ownCrates` already contains `rootIdent`:
      - **For let k = i + 2; k < code.length && code[k]!.t…; k += 1:**
        - If `code[k]!.kind === "ident"` and `isGeneratedRustCrate(code[k]!.text)`, calls `localModules.add(code[k]!.text)`.
- **For let i = 0; i < code.length; i += 1:**
  - Sets `tok` to `code[i]`.
  - **If** `isSrc`:
    - If `tok.text` is "unsafe" and `["{", "fn", "impl", "trait"].includes(code[i + 1]?.text ?? "")`, appends `{ rule: "rust/unsafe", file: rel, line: tok.line, message: …` to `issues`.
    - If `tok.text` is "transmute" and `((code[i - 1]?.text === "::" && code[i - 2]?.text === "mem") || code[i + 1]?.text === "(" || code[i + 1]?.text …`, appends `{ rule: "rust/unsafe", file: rel, line: tok.line, message: …` to `issues`.
    - If `tok.text` is "todo" or `tok.text` is "unimplemented" or `tok.text` is "dbg" and `code[i + 1]?.text === "!"`, appends `{ rule: "rust/hygiene", file: rel, line: tok.line, message:…` to `issues`.
  - If `tok.text` is "mock" or `tok.text` is "assert_snapshot" or `tok.text` is "assert_debug_snapshot" or `tok.text` is "assert_json_snapshot" and `c…`, appends `{ rule: "rust/test-hygiene", file: rel, line: tok.line, mes…` to `issues`.
  - If `isTests` is missing or false and `isAuth` is missing or false and `!inCfgTest(i)` and `tok.text` is "authenticated" and `code[i + 1]?.text` is "(", appends `{ rule: "machine/senders", file: rel, line: tok.line, messa…` to `issues`.
  - If `isEgress` is missing or false and `tok.kind` is "ident" and `RUST_DECLASSIFY_RE.test(tok.text)` and `code[i + 1]?.text` is "(", appends `{ rule: "machine/egress", file: rel, line: tok.line, messag…` to `issues`.
  - **If** `tok.text` is "use" or `tok.text` is "extern" and `code[i + 1]?.text` is "crate" and `i + 1` is below `code.length`:
    - Sets `crateIdx` to `i + 1` when `tok.text` is "use", otherwise `i + 2`.
    - Sets `crateTok` to `code[crateIdx]`.
    - If `crateTok?.kind` is "ident" and `isGeneratedRustCrate(crateTok.text)` and `ownCrates` does not contain `crateTok.text`, appends `{ rule: "machine/own", file: rel, line: crateTok.line, mess…` to `issues`.
  - **Otherwise:**
    - If `tok.kind` is "ident" and `isGeneratedRustCrate(tok.text)` and `code[i + 1]?.text` is "::" and `code[i - 1]?.text` is not "::" and `code[i - 1]?.text` is not `…`, appends `{ rule: "machine/own", file: rel, line: tok.line, message: …` to `issues`.
  - **If** `tok.text` is "fn" and `code[i + 1]?.kind` is "ident":
    - Sets `isPubFn` to `false`.
    - **For let back = i - 1; back >= Math.max(0, i - 6); back -= 1:**
      - Sets `prev` to `code[back]!.text`.
      - **If** `prev` is "pub":
        - Updates `isPubFn = true`.
        - Exits the loop.
      - If `prev` is ";" or `prev` is "}" or `prev` is "{", exits the loop.
    - Sets `braceIdx` to `-1`.
    - **For let k = i + 2; k < code.length; k += 1:**
      - **If** `code[k]!.text === "{"`:
        - Updates `braceIdx = k`.
        - Exits the loop.
      - If `code[k]!.text === ";"`, exits the loop.
    - **If** `braceIdx` exceeds `0`:
      - Calls `findBalancedEnd(code, braceIdx, "{", "}")` (as `bodyEnd`).
      - If `isEgress`, calls `checkRustEgressFnBody(code, braceIdx, bodyEnd, isPubFn, hasLogImport, rel, issues)`.
      - **If** `isSrc` and `!inCfgTest(i)`:
        - Sets `codeLineSet` to `new Set<number>()`.
        - **For let k = i; k <= bodyEnd; k += 1:**
          - Calls `codeLineSet.add(code[k]!.line)`.
        - If `codeLineSet.size` exceeds `MAX_FUNCTION_LINES`, appends `{ rule: "rust/max-lines", file: rel, line: tok.line, messag…` to `issues`.
- If `isSrc`, calls `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`.
- Calls `checkRustRequests(code, rel, issues)`.

*Source: [lint-polyglot.ts:1955–2158](../../../../packages/vibestack/src/lint-polyglot.ts#L1955-L2158)*

### `collectRustWorkspaceCrates(ownerDir)`

*Takes `ownerDir` (`string`); returns `{ ownCrates: Set<string>; manifests: string[]; }`.*

- Sets `ownCrates` to `new Set<string>()`.
- Sets `manifests` to `[]`.
- Sets `tryAddManifest` to `(relPath: string) => { const abs = path.join(ownerDir, relPath); if (!fs.existsSync…`.
- Calls `tryAddManifest("Cargo.toml")`.
- Calls `tryAddManifest("gen/Cargo.toml")`.
- **For each `memberRel` in `discoverCargoWorkspaceMembers(ownerDir)`:**
  - Calls `tryAddManifest(memberRel === "." ? "Cargo.toml" : `${memberRel}/Cargo.toml`)`.
- Calls `path.resolve(ownerDir, "gen")` (as `genRoot`).
- **For each `relManifest` in `[...new Set(manifests)]`:**
  - If `relManifest` starts with `"gen/"` or `relManifest` is "gen/Cargo.toml", skips to the next iteration.
  - Calls `path.join(ownerDir, relManifest)` (as `absManifest`).
  - Calls `path.dirname(absManifest)` (as `manifestDir`).
  - **Tries the following:**
    - Calls `fs.readFileSync(absManifest, "utf8")` (as `text`).
    - **For each `m` in `text.matchAll(/^([A-Za-z0-9_-]+)\s*=\s*\{[^}\n]*\bpath\s*=\…`:**
      - Calls `m[1]!.replaceAll("-", "_")` (as `depCrate`).
      - Calls `path.resolve(manifestDir, m[2]!)` (as `depTarget`).
      - If `depTarget` is `genRoot`, calls `ownCrates.add(depCrate)`.
    **On failure:** handles it with ``.
- Returns `{ ownCrates, manifests: [...new Set(manifests)] }`.

*Source: [lint-polyglot.ts:2160–2191](../../../../packages/vibestack/src/lint-polyglot.ts#L2160-L2191)*

### `checkCargoTomlLints(ownerDir, manifests, issues)`

*Takes `ownerDir` (`string`), `manifests` (`readonly string[]`), and `issues` (`PolyglotLintIssue[]`).*

- Sets `forbiddenClippy` to `new Set(["unwrap_used", "expect_used", "panic", "todo", "unimplemented", "dbg_macro…`.
- **For each `rel` in `manifests`:**
  - If `rel` starts with `"gen/"` or `rel` is "gen/Cargo.toml", skips to the next iteration.
  - Sets `text` to `undefined`.
  - Tries to updates `text = fs.readFileSync(path.join(ownerDir, rel), "utf8")`; if that fails, skips to the next iteration.
  - Calls `text.split(/\r?\n/)` (as `lines`).
  - Sets `section` to `""`.
  - **For let idx = 0; idx < lines.length; idx += 1:**
    - Calls `lines[idx]!.replace(/#.*$/, "").trim()` (as `clean`).
    - If `clean` is missing or false, skips to the next iteration.
    - Calls `/^\[([^\]]+)\]$/.exec(clean)` (as `hdr`).
    - **If** `hdr`:
      - Updates `section = hdr[1]!.trim()`.
      - Skips to the next iteration.
    - Sets `isRustLints` to `section === "lints.rust" || section === "workspace.lints.rust"`.
    - Sets `isClippyLints` to `section === "lints.clippy" || section === "workspace.lints.clippy"`.
    - If `isRustLints` is missing or false and `isClippyLints` is missing or false, skips to the next iteration.
    - Calls `/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/.exec(clean)` (as `kv`).
    - If `kv` is missing or false, skips to the next iteration.
    - Sets `key` to `kv[1]`.
    - Calls `(/\blevel\s*=\s*["']?([a-z]+)["']?/i.exec(kv[2]!)?.[1] ?? kv[2]!.replace(/^["']|["']$/g…` (as `level`).
    - If `isRustLints` and `key` is "unsafe_code" and `level` is "allow" or `level` is "warn", appends `{ rule: "rust/unsafe", file: rel, line: idx + 1, message: `…` to `issues`.
    - If `isClippyLints` and `forbiddenClippy` already contains `key` and `level` is "allow" or `level` is "warn", appends `{ rule: "rust/hygiene", file: rel, line: idx + 1, message: …` to `issues`.

*Source: [lint-polyglot.ts:2193–2231](../../../../packages/vibestack/src/lint-polyglot.ts#L2193-L2231)*

### `auditCargoTomlLints(ownerDir)`

*Takes `ownerDir` (`string`); returns `PolyglotLintIssue[]`.*

- Calls `collectRustWorkspaceCrates(ownerDir)` (as `{ manifests }`).
- Sets `issues` to `[]`.
- Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
- Calls `sortIssues(issues)`.
- Returns `issues`.

*Source: [lint-polyglot.ts:2233–2239](../../../../packages/vibestack/src/lint-polyglot.ts#L2233-L2239)*

### `lintRustOwner(ownerDir, lang)`

*Takes `ownerDir` (`string`) and `lang` (`"rust" | "solana"`); returns `PolyglotLintResult`.*

- Calls `walkFiles(ownerDir, ".rs")` (as `files`).
- If `files` is empty, returns the result of `summarize(lang, [])`.
- Calls `collectRustWorkspaceCrates(ownerDir)` (as `{ ownCrates, manifests }`).
- Sets `issues` to `[]`.
- Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
- **For each `rel` in `files`:**
  - Calls `fs.readFileSync(path.join(ownerDir, rel), "utf8")` (as `source`).
  - Calls `lintRustFile(rel, source, lang, ownCrates, issues)`.
- Calls `sortIssues(issues)`.
- Returns the result of `summarize(lang, issues)`.

*Source: [lint-polyglot.ts:2241–2253](../../../../packages/vibestack/src/lint-polyglot.ts#L2241-L2253)*

### `tokenizeCStyle(source)`

*Takes `source` (`string`); returns `CStyleTokenized`.*

- Calls `source.split(/\r?\n/)` (as `rawLines`).
- Sets `codeLines` to `[]`.
- Sets `commentLines` to `new Map<number, string[]>()`.
- Sets `addComment` to `(lineNo: number, text: string) => { const list = commentLines.get(lineNo) ?? []; li…`.
- Sets `inBlock` to `false`.
- Sets `inTriple` to `false`.
- **For let idx = 0; idx < rawLines.length; idx += 1:**
  - Sets `lineNo` to `idx + 1`.
  - Sets `raw` to `rawLines[idx]`.
  - Sets `out` to `""`.
  - Sets `quote` to `undefined`.
  - Sets `escaped` to `false`.
  - Sets `blockStart` to `0` when `inBlock`, otherwise `-1`.
  - **For let i = 0; i < raw.length; i += 1:**
    - Sets `ch` to `raw[i]`.
    - Sets `next` to `raw[i + 1]`.
    - **If** `inBlock`:
      - **If** `ch` is "*" and `next` is "/":
        - Calls `addComment(lineNo, raw.slice(blockStart, i + 2))`.
        - Updates `inBlock = false`.
        - Updates `blockStart = -1`.
        - Updates `i += 1`.
        - Updates `out += " "`.
      - Skips to the next iteration.
    - **If** `inTriple`:
      - **If** `ch` is '"' and `next` is '"' and `raw[i + 2]` is '"':
        - Updates `inTriple = false`.
        - Updates `i += 2`.
      - Skips to the next iteration.
    - **If** `quote`:
      - **If** `escaped`:
        - Updates `escaped = false`.
        - Skips to the next iteration.
      - **If** `ch` is "\\":
        - Updates `escaped = true`.
        - Skips to the next iteration.
      - If `ch` is `quote`, updates `quote = undefined`.
      - Skips to the next iteration.
    - **If** `ch` is "/" and `next` is "/":
      - Calls `addComment(lineNo, raw.slice(i))`.
      - Exits the loop.
    - **If** `ch` is "/" and `next` is "*":
      - Updates `inBlock = true`.
      - Updates `blockStart = i`.
      - Updates `i += 1`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - **If** `ch` is '"' and `next` is '"' and `raw[i + 2]` is '"':
      - Updates `inTriple = true`.
      - Updates `i += 2`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - **If** `ch` is '"' or `ch` is "'":
      - Updates `quote = ch`.
      - Updates `out += " "`.
      - Skips to the next iteration.
    - Updates `out += ch`.
  - If `inBlock` and `blockStart` is at least `0`, calls `addComment(lineNo, raw.slice(blockStart))`.
  - Appends `out` to `codeLines`.
- Returns `{ codeLines, commentLines, rawLines }`.

*Source: [lint-polyglot.ts:2261–2336](../../../../packages/vibestack/src/lint-polyglot.ts#L2261-L2336)*

### `checkCStyleFunctionLengths(codeLines, fnHeaderRe, rule, rel, issues)`

*Takes `codeLines` (`readonly string[]`), `fnHeaderRe` (`RegExp`), `rule` (`string`), `rel` (`string`), and `issues` (`PolyglotLintIssue[]`).*

- **For let i = 0; i < codeLines.length; i += 1:**
  - Calls `fnHeaderRe.exec(codeLines[i]!)` (as `m`).
  - If `m` is missing or false, skips to the next iteration.
  - Sets `fnName` to `m[1] ?? "anonymous"`.
  - Sets `depth` to `0`.
  - Sets `opened` to `false`.
  - Sets `nonEmpty` to `0`.
  - **For let j = i; j < codeLines.length; j += 1:**
    - Sets `line` to `codeLines[j]`.
    - If `line.trim().length` exceeds `0`, updates `nonEmpty += 1`.
    - **For each `ch` in `line`:**
      - **If** `ch` is "{":
        - Updates `depth += 1`.
        - Updates `opened = true`.
      - **Otherwise:**
        - If `ch` is "}", updates `depth -= 1`.
    - **If** `opened` and `depth` is at most `0`:
      - If `nonEmpty` exceeds `MAX_FUNCTION_LINES`, appends `{ rule, file: rel, line: i + 1, message: `function '${fnNam…` to `issues`.
      - Exits the loop.
    - If `opened` is missing or false and `line.includes(";")`, exits the loop.

*Source: [lint-polyglot.ts:2338–2373](../../../../packages/vibestack/src/lint-polyglot.ts#L2338-L2373)*

### `checkCStyleComments(commentLines, rel, cfg, issues)`

*Takes `commentLines` (`ReadonlyMap<number, string[]>`), `rel` (`string`), `cfg` (`CStyleCommentRules`), and `issues` (`PolyglotLintIssue[]`).*

- **For each `[lineNo, list]` in `commentLines`:**
  - **For each `c` in `list`:**
    - **If** `WARN_COMMENT_RE.test(c)`:
      - Appends `{ rule: cfg.warnRule, file: rel, line: lineNo, message: "TO…` to `issues`.
      - Skips to the next iteration.
    - Calls `cfg.disableRe.exec(c)` (as `dm`).
    - **If** `dm`:
      - Sets `directive` to `dm[1]`.
      - Calls `(dm[2] ?? "").trim()` (as `rest`).
      - Calls `rest.split("--", 1)[0]!.trim()` (as `beforeReason`).
      - Calls `Boolean(cfg.allowParenSingleRule && /^\([A-Za-z0-9_-]+\)$/.test(rest))` (as `isNativeParenRule`).
      - **If** `!/[A-Za-z0-9_-]+/.test(beforeReason)`:
        - Appends `{ rule: cfg.disableRule, file: rel, line: lineNo, message: …` to `issues`.
      - **Otherwise:**
        - **If** `cfg.forbiddenDisableRe.test(beforeReason)`:
          - Appends `{ rule: cfg.disableRule, file: rel, line: lineNo, message: …` to `issues`.
        - **Otherwise:**
          - If `isNativeParenRule` is missing or false and `!REASON_SUFFIX_RE.test(rest)`, appends `{ rule: cfg.disableRule, file: rel, line: lineNo, message: …` to `issues`.
      - Skips to the next iteration.
    - If `!cfg.allowedRe.test(c)`, appends `{ rule: cfg.commentRule, file: rel, line: lineNo, message: …` to `issues`.

*Source: [lint-polyglot.ts:2386–2418](../../../../packages/vibestack/src/lint-polyglot.ts#L2386-L2418)*

### `collectTypedSecretVars(codeLines, declRe)`

*Takes `codeLines` (`readonly string[]`) and `declRe` (`RegExp`); returns `Set<string>`.*

- Sets `secretVars` to `new Set<string>()`.
- **For each `line` in `codeLines`:**
  - Calls `declRe.exec(line)` (as `m`).
  - If `m`, calls `secretVars.add(m[1]!)`.
  - Calls `/\b([A-Za-z_]\w*)\s*:\s*Secret\w*/.exec(line)` (as `p`).
  - If `p`, calls `secretVars.add(p[1]!)`.
- Returns `secretVars`.

*Source: [lint-polyglot.ts:2420–2429](../../../../packages/vibestack/src/lint-polyglot.ts#L2420-L2429)*

### `checkSecretLogLine(secretVars, line, raw, logRe, rule, rel, lineNo, issues)`

*Takes `secretVars` (`ReadonlySet<string>`), `line` (`string`), `raw` (`string`), `logRe` (`RegExp`), `rule` (`string`), `rel` (`string`), `lineNo` (`number`), and `issues` (`PolyglotLintIssue[]`).*

- Returns if `secretVars.size` is `0` or `!logRe.test(line)`.
- **For each `v` in `secretVars`:**
  - **If** `new RegExp(`\\b${v}\\b`).test(raw)`:
    - Appends `{ rule, file: rel, line: lineNo, message: `secret value '${…` to `issues`.
    - Returns.

*Source: [lint-polyglot.ts:2431–2448](../../../../packages/vibestack/src/lint-polyglot.ts#L2431-L2448)*

### `lintSimpleOwner(ownerDir, lang, ext, lintFile)`

*Takes `ownerDir` (`string`), `lang` (`TargetLang`), `ext` (`string`), and `lintFile` (`(rel: string, source: string, issues: PolyglotLintIssue[]) …`); returns `PolyglotLintResult`.*

- Calls `walkFiles(ownerDir, ext)` (as `files`).
- If `files` is empty, returns the result of `summarize(lang, [])`.
- Sets `issues` to `[]`.
- **For each `rel` in `files`:**
  - Calls `lintFile(rel, fs.readFileSync(path.join(ownerDir, rel), "utf8"), issues)`.
- Calls `sortIssues(issues)`.
- Returns the result of `summarize(lang, issues)`.

*Source: [lint-polyglot.ts:2450–2464](../../../../packages/vibestack/src/lint-polyglot.ts#L2450-L2464)*

### `lintSolidityFile(rel, source, issues)`

*Takes `rel` (`string`), `source` (`string`), and `issues` (`PolyglotLintIssue[]`).*

- Calls `tokenizeCStyle(source)` (as `{ codeLines, commentLines, rawLines }`).
- Calls `rel.startsWith("src/")` (as `isSrc`).
- Calls `rel.startsWith("script/")` (as `isScript`).
- Calls `checkCStyleComments(commentLines, rel, SOL_COMMENT_RULES, issues)`.
- **For let i = 0; i < codeLines.length; i += 1:**
  - Sets `lineNo` to `i + 1`.
  - Sets `line` to `codeLines[i]`.
  - Sets `raw` to `rawLines[i]`.
  - If `isSrc` or `isScript` and `SOL_PRIVKEY_ASSIGN_RE.test(raw)` or `SOL_VM_PRIVKEY_RE.test(raw)`, appends `{ rule: "solidity/hardcoded-private-key", file: rel, line: …` to `issues`.
  - If `isSrc` is missing or false, skips to the next iteration.
  - If `/\btx\s*\.\s*origin\b/.test(line)`, appends `{ rule: "solidity/tx-origin", file: rel, line: lineNo, mess…` to `issues`.
  - If `/\bselfdestruct\s*\(/.test(line)`, appends `{ rule: "solidity/selfdestruct", file: rel, line: lineNo, m…` to `issues`.
  - If `/\bsuicide\s*\(/.test(line)`, appends `{ rule: "solidity/suicide", file: rel, line: lineNo, messag…` to `issues`.
  - If `/\.\s*delegatecall\s*\(/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, appends `{ rule: "solidity/delegatecall", file: rel, line: lineNo, m…` to `issues`.
  - If `/\bassembly\s*(?:"[^"]*"\s*)?\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, appends `{ rule: "solidity/assembly", file: rel, line: lineNo, messa…` to `issues`.
  - If `/\bunchecked\s*\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, appends `{ rule: "solidity/unchecked", file: rel, line: lineNo, mess…` to `issues`.
  - **If** `/\.\s*(?:call|send)\s*(?:\{[^}]*\}\s*)?\(/.test(line)`:
    - Calls `/\(\s*bool\b[^=]*=|\bbool\s+\w+\s*=|\b(?:require|if|assert)\s*\(/.test(line)` (as `checked`).
    - If `checked` is missing or false, appends `{ rule: "solidity/unchecked-call", file: rel, line: lineNo,…` to `issues`.
- If `isSrc`, calls `checkCStyleFunctionLengths(codeLines, /\bfunction\s+([A-Za-z_]\w*)\s*\(/, "solidity/max…`.

*Source: [lint-polyglot.ts:2479–2565](../../../../packages/vibestack/src/lint-polyglot.ts#L2479-L2565)*

### `lintSolidityOwner(ownerDir)`

*Takes `ownerDir` (`string`); returns `PolyglotLintResult`.*

- Sets `files` to `[]`.
- **For each `dirName` in `["src", "script", "test"]`:**
  - Calls `path.join(ownerDir, dirName)` (as `sub`).
  - If `fs.existsSync(sub)`, calls `walkFiles(sub, ".sol", dirName, files, SOLIDITY_SKIP_DIRS)`.
- If `files` is empty, returns the result of `summarize("solidity", [])`.
- Sets `issues` to `[]`.
- **For each `rel` in `files`:**
  - Calls `fs.readFileSync(path.join(ownerDir, rel), "utf8")` (as `source`).
  - Calls `lintSolidityFile(rel, source, issues)`.
- Calls `sortIssues(issues)`.
- Returns the result of `summarize("solidity", issues)`.

*Source: [lint-polyglot.ts:2567–2583](../../../../packages/vibestack/src/lint-polyglot.ts#L2567-L2583)*

### `lintSwiftFile(rel, source, issues)`

*Takes `rel` (`string`), `source` (`string`), and `issues` (`PolyglotLintIssue[]`).*

- Calls `tokenizeCStyle(source)` (as `{ codeLines, commentLines, rawLines }`).
- Calls `SWIFT_TEST_FILE_RE.test(rel)` (as `isTest`).
- Calls `checkCStyleComments(commentLines, rel, SWIFT_COMMENT_RULES, issues)`.
- Calls `collectTypedSecretVars(codeLines, /\b(?:let|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)` (as `secretVars`).
- **For let i = 0; i < codeLines.length; i += 1:**
  - Sets `lineNo` to `i + 1`.
  - Sets `line` to `codeLines[i]`.
  - Sets `raw` to `rawLines[i]`.
  - **If** `isTest`:
    - If `/\bXCTSkip\s*\(/.test(line)`, appends `{ rule: "swift/test-hygiene", file: rel, line: lineNo, mess…` to `issues`.
    - Skips to the next iteration.
  - If `/\b(?:try|as)!(?!\s*=)/.test(line)` or `/[A-Za-z0-9_\])]!(?!=)/.test(line)`, appends `{ rule: "swift/force-unwrap", file: rel, line: lineNo, mess…` to `issues`.
  - If `/\b(?:fatalError|preconditionFailure|exit)\s*\(/.test(line)`, appends `{ rule: "swift/fatal", file: rel, line: lineNo, message: "f…` to `issues`.
  - If `/\b(?:Unsafe(?:Mutable)?(?:Raw)?(?:Buffer)?Pointer|unsafeBitCast)\b/.test(line)`, appends `{ rule: "swift/unsafe", file: rel, line: lineNo, message: "…` to `issues`.
  - **If** `/\b(?:sleep|usleep|Thread\.sleep|Timer\.scheduledTimer)\s*\(/.test(line)`:
    - Appends `{ rule: "swift/no-timers", file: rel, line: lineNo, message…` to `issues`.
  - **Otherwise:**
    - **If** `/\bTask\.sleep\s*\(([^)]*)\)/.test(line)`:
      - Sets `arg` to `/\bTask\.sleep\s*\(([^)]*)\)/.exec(line)?.[1] ?? ""`.
      - If `!/^(?:nanoseconds:\s*)?0$/.test(arg.trim())`, appends `{ rule: "swift/no-timers", file: rel, line: lineNo, message…` to `issues`.
  - If `/(?<![A-Za-z0-9_.])\b(?:print|debugPrint|dump)\s*\(/.test(line)`, appends `{ rule: "swift/no-print", file: rel, line: lineNo, message:…` to `issues`.
  - If `/environment\s*\[\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\]\s*\?\?\s*"[^"]+"/i.test(raw)`, appends `{ rule: "swift/secrets", file: rel, line: lineNo, message: …` to `issues`.
  - If `/\b(?:execute|query|rawQuery)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\\\(/i.test(raw)`, appends `{ rule: "swift/sql-injection", file: rel, line: lineNo, mes…` to `issues`.
  - Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:print|debugPrint|NSLog|os_log|logger\.\…`.
- If `isTest` is missing or false, calls `checkCStyleFunctionLengths(codeLines, /\bfunc\s+([A-Za-z_]\w*)\s*[<(]/, "swift/max-line…`.

*Source: [lint-polyglot.ts:2596–2646](../../../../packages/vibestack/src/lint-polyglot.ts#L2596-L2646)*

### `lintKotlinFile(rel, source, issues)`

*Takes `rel` (`string`), `source` (`string`), and `issues` (`PolyglotLintIssue[]`).*

- Calls `tokenizeCStyle(source)` (as `{ codeLines, commentLines, rawLines }`).
- Calls `KOTLIN_TEST_FILE_RE.test(rel)` (as `isTest`).
- Calls `checkCStyleComments(commentLines, rel, KOTLIN_COMMENT_RULES, issues)`.
- Calls `collectTypedSecretVars(codeLines, /\b(?:val|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)` (as `secretVars`).
- **For let i = 0; i < codeLines.length; i += 1:**
  - Sets `lineNo` to `i + 1`.
  - Sets `line` to `codeLines[i]`.
  - Sets `raw` to `rawLines[i]`.
  - Calls `/@Suppress\s*\(([^)]*)\)/.exec(raw)` (as `sup`).
  - **If** `sup`:
    - Calls `sup[1]!.trim()` (as `arg`).
    - **If** `arg` is missing or false:
      - Appends `{ rule: "kotlin/disable-directives", file: rel, line: lineN…` to `issues`.
    - **Otherwise:**
      - **If** `KOTLIN_FORBIDDEN_SUPPRESS_RE.test(arg)`:
        - Appends `{ rule: "kotlin/disable-directives", file: rel, line: lineN…` to `issues`.
      - **Otherwise:**
        - If `!hasLineCommentMatch(commentLines, lineNo, REASON_SUFFIX_RE)`, appends `{ rule: "kotlin/disable-directives", file: rel, line: lineN…` to `issues`.
  - **If** `isTest`:
    - If `/@(?:Ignore|Disabled)\b/.test(line)`, appends `{ rule: "kotlin/test-hygiene", file: rel, line: lineNo, mes…` to `issues`.
    - If `/\b(?:mockk|spyk|Mockito\.mock)\s*[` is below `(]/.test(line)`, appends `{ rule: "kotlin/test-hygiene", file: rel, line: lineNo, mes…` to `issues`.
    - Skips to the next iteration.
  - If `line.includes("!!")`, appends `{ rule: "kotlin/force-unwrap", file: rel, line: lineNo, mes…` to `issues`.
  - If `/\b(?:TODO|error|exitProcess)\s*\(|\bSystem\.exit\s*\(/.test(line)`, appends `{ rule: "kotlin/fatal", file: rel, line: lineNo, message: "…` to `issues`.
  - If `/\bsun\.misc\.Unsafe\b|\bRuntime\.getRuntime\s*\(\s*\)\s*\.exec\s*\(/.test(line) || (/\bProcessBuilder\s*\(/.test(line) && /"(?:sh|bash|cmd…`, appends `{ rule: "kotlin/unsafe", file: rel, line: lineNo, message: …` to `issues`.
  - **If** `/\bThread\.sleep\s*\(|\bTimer\s*\(\s*\)\s*\.schedule\s*\(/.test(line)`:
    - Appends `{ rule: "kotlin/no-timers", file: rel, line: lineNo, messag…` to `issues`.
  - **Otherwise:**
    - **If** `/\bdelay\s*\(([^)]*)\)/.test(line)`:
      - Sets `arg` to `/\bdelay\s*\(([^)]*)\)/.exec(line)?.[1]?.trim() ?? ""`.
      - If `!/^0L?$/.test(arg)`, appends `{ rule: "kotlin/no-timers", file: rel, line: lineNo, messag…` to `issues`.
  - If `/(?<![A-Za-z0-9_.])\b(?:println|print)\s*\(/.test(line)`, appends `{ rule: "kotlin/no-print", file: rel, line: lineNo, message…` to `issues`.
  - If `/System\.getenv\s*\(\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\)\s*\?:\s*"[^"]+"/i.test(raw)`, appends `{ rule: "kotlin/secrets", file: rel, line: lineNo, message:…` to `issues`.
  - If `/\b(?:rawQuery|execSQL|executeQuery|executeUpdate)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\$[A-Za-z_{]/i.test(raw)`, appends `{ rule: "kotlin/sql-injection", file: rel, line: lineNo, me…` to `issues`.
  - Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:println|print|Log\.[diewv]|logger\.\w+)…`.
- If `isTest` is missing or false, calls `checkCStyleFunctionLengths(codeLines, /\bfun\s+(?:<[^>]+>\s*)?(?:[A-Za-z_]\w*\.)?([A-Za…`.

*Source: [lint-polyglot.ts:2660–2725](../../../../packages/vibestack/src/lint-polyglot.ts#L2660-L2725)*

### `lintSwiftOwner(ownerDir)`

*Takes `ownerDir` (`string`); returns `PolyglotLintResult`.*

Returns the result of `lintSimpleOwner(ownerDir, "swift", ".swift", lintSwiftFile)`.

*Source: [lint-polyglot.ts:2727–2729](../../../../packages/vibestack/src/lint-polyglot.ts#L2727-L2729)*

### `lintKotlinOwner(ownerDir)`

*Takes `ownerDir` (`string`); returns `PolyglotLintResult`.*

Returns the result of `lintSimpleOwner(ownerDir, "kotlin", ".kt", lintKotlinFile)`.

*Source: [lint-polyglot.ts:2731–2733](../../../../packages/vibestack/src/lint-polyglot.ts#L2731-L2733)*

### `lintPolyglotOwner(ownerDir, lang)`

Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners.

*Takes `ownerDir` (`string`) and `lang` (`TargetLang`); asynchronously returns `Promise<PolyglotLintResult>`.*

- Calls `path.resolve(ownerDir)` (as `resolvedOwnerDir`).
- If `!fs.existsSync(resolvedOwnerDir)`, returns the result of `summarize(lang, [])`.
- **Branches on `lang`:**
  **When `"python"`:**
    - Returns the result of `lintPythonOwner(resolvedOwnerDir)`.
  **When `"rust"`:**
  **When `"solana"`:**
    - Returns the result of `lintRustOwner(resolvedOwnerDir, lang)`.
  **When `"solidity"`:**
    - Returns the result of `lintSolidityOwner(resolvedOwnerDir)`.
  **When `"swift"`:**
    - Returns the result of `lintSwiftOwner(resolvedOwnerDir)`.
  **When `"kotlin"`:**
    - Returns the result of `lintKotlinOwner(resolvedOwnerDir)`.
  **When `"vibelang"`:**
  **When `"ts"`:**
  **When `"specs-only"`:**
    - Returns `{ ok: true, issues: [], summary: `no polyglot policy rules for ${lang}` }`.

*Source: [lint-polyglot.ts:2736–2758](../../../../packages/vibestack/src/lint-polyglot.ts#L2736-L2758)*

### `policyLintStageFailure(ownerDir, lang)`

Run `lintPolyglotOwner` and convert any failures into a target stage outcome.

*Takes `ownerDir` (`string`) and `lang` (`TargetLang`); asynchronously returns `Promise<{ readonly ok: false; readonly summary: string; readonly detail: string; readonly cacheable: false; } | undefined>`.*

Awaits `lintPolyglotOwner(ownerDir, lang)` — Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners. (as `policy`), returns `undefined` if `policy.ok`, and returns `{ ok: false, summary: policy.summary, detail: policy.issues.map((i) => `${i.file}:${i.lin…`.

*Source: [lint-polyglot.ts:2761–2773](../../../../packages/vibestack/src/lint-polyglot.ts#L2761-L2773)*
