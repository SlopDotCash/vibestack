# lint-polyglot.ts

*Source: [packages/vibestack/src/lint-polyglot.ts](../../../../packages/vibestack/src/lint-polyglot.ts) · TypeScript · rev `bc696549a651`*

## Types & Contracts

- **`PolyglotLintIssue`** *(interface)* — readonly `rule: string`, readonly `file: string`, readonly `line: number`, readonly `message: string` · [lint-polyglot.ts:8–13](../../../../packages/vibestack/src/lint-polyglot.ts#L8-L13)
- **`PolyglotLintResult`** *(interface)* — readonly `ok: boolean`, readonly `issues: readonly PolyglotLintIssue[]`, readonly `summary: string` · [lint-polyglot.ts:15–19](../../../../packages/vibestack/src/lint-polyglot.ts#L15-L19)
- **`RustToken`** *(interface)* — readonly `kind: "ident" | "punct" | "string" | "comment"`, readonly `text: string`, readonly `line: number` · [lint-polyglot.ts:1333–1337](../../../../packages/vibestack/src/lint-polyglot.ts#L1333-L1337)
- **`CStyleTokenized`** *(interface)* — readonly `codeLines: string[]`, readonly `commentLines: Map<number, string[]>`, readonly `rawLines: string[]` · [lint-polyglot.ts:2255–2259](../../../../packages/vibestack/src/lint-polyglot.ts#L2255-L2259)
- **`CStyleCommentRules`** *(interface)* — readonly `warnRule: string`, readonly `commentRule: string`, readonly `disableRule: string`, readonly `allowedRe: RegExp`, readonly `disableRe: RegExp`, readonly `forbiddenDisableRe: RegExp`, readonly `strayMessage: string`, readonly `allowParenSingleRule?: boolean` · [lint-polyglot.ts:2375–2384](../../../../packages/vibestack/src/lint-polyglot.ts#L2375-L2384)

## Behavior

### `walkFiles(baseDir, ext, relBase, out, extraSkipDirs?)`

*Takes `baseDir: string`, `ext: string`, `relBase: string`, `out: string[]`, `extraSkipDirs: ReadonlySet<string>`; returns `string[]`.*

- Computes `entries` as `undefined`.
- Tries to updates `entries = fs.readdirSync(baseDir, { withFileTypes: true })`; if that fails, returns `out`.
- Calls `entries.sort((a, b) => a.name.localeCompare(b.name))`.
- **For const entry of entries:**
  - **If** `entry.isDirectory()`:
    - If `SKIP_DIRS` already contains `entry.name` or `extraSkipDirs?.has(entry.name)` or `entry.name.startsWith(".")`, reads `continue;`.
    - Calls `walkFiles( path.join(baseDir, entry.name), ext, relBase ? `${relBase}/${entry.name}` : …`.
  - **Otherwise:**
    - If `entry.isFile()` and `entry.name.endsWith(ext)`, calls `out.push(relBase ? `${relBase}/${entry.name}` : entry.name)`.
- Returns `out`.

*Source: [lint-polyglot.ts:52–81](../../../../packages/vibestack/src/lint-polyglot.ts#L52-L81)*

### `summarize(lang, issues)`

*Takes `lang: TargetLang`, `issues: readonly PolyglotLintIssue[]`; returns `PolyglotLintResult`.*

Returns `{ ok: true, issues, summary: `polyglot policy checks passed (${lang})` }` if `issues` is empty, then returns `{ ok: false, issues, summary: `polyglot policy checks found ${issues.length} issue${issue…`.

*Source: [lint-polyglot.ts:83–92](../../../../packages/vibestack/src/lint-polyglot.ts#L83-L92)*

### `sortIssues(issues)`

*Takes `issues: PolyglotLintIssue[]`.*

Calls `issues.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeC…`.

*Source: [lint-polyglot.ts:94–96](../../../../packages/vibestack/src/lint-polyglot.ts#L94-L96)*

### `resolveVenvPython(ownerDir)`

*Takes `ownerDir: string`; returns `string | undefined`.*

- Computes `binDir` as `process.platform === "win32" ? "Scripts" : "bin"`.
- Computes `ext` as `process.platform === "win32" ? ".exe" : ""`.
- **For const name of ["python3", "python"]:**
  - Calls `path.join(ownerDir, ".venv", binDir, `${name}${ext}`)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns `candidate`.
    **On failure:**
      - Reads `continue;`.
- Returns `undefined`.

*Source: [lint-polyglot.ts:1255–1268](../../../../packages/vibestack/src/lint-polyglot.ts#L1255-L1268)*

### `collectPythonOwnerContext(ownerDir)`

*Takes `ownerDir: string`; returns `{ ownMachines: string[]; localPkgs: string[]; }`.*

- Computes `ownMachines` as `[]`.
- Calls `path.join(ownerDir, "gen")` (as `genDir`).
- **If** `fs.existsSync(genDir)`:
  - **Tries the following:**
    - **For const item of fs.readdirSync(genDir):**
      - If `item.endsWith("_machine.py")`, calls `ownMachines.push(item.slice(0, -3))`.
    **On failure:** handles it with ``.
- Computes `localPkgs` as `new Set<string>(["gen", "src"])`.
- **For const base of [ownerDir, path.join(ownerDir, "src")]:**
  - If `!fs.existsSync(base)`, reads `continue;`.
  - **Tries the following:**
    - **For const item of fs.readdirSync(base, { withFileTypes: true }):**
      - If `item.isDirectory()` and `SKIP_DIRS` does not contain `item.name` and `!item.name.startsWith(".")`, calls `localPkgs.add(item.name)`.
    **On failure:** handles it with ``.
- Returns `{ ownMachines, localPkgs: [...localPkgs] }`.

*Source: [lint-polyglot.ts:1270–1292](../../../../packages/vibestack/src/lint-polyglot.ts#L1270-L1292)*

### `lintPythonOwner(ownerDir)`

*Takes `ownerDir: string`; asynchronously returns `Promise<PolyglotLintResult>`.*

- Calls `walkFiles(ownerDir, ".py")` (as `files`).
- If `files` is empty, returns the result of `summarize("python", [])`.
- Computes `pyBin` as `resolveVenvPython(ownerDir) ?? onPath("python3") ?? onPath("python")`.
- If `pyBin` is missing or false, returns the result of `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: "python3 is…`.
- Calls `collectPythonOwnerContext(ownerDir)` (as `{ ownMachines, localPkgs }`).
- Computes `output` as `new Promise<{ code: number; stdout: string; stderr: string }>((resolve, reject) => …`.
- If `output.code` is not `0`, returns the result of `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: `Python AST…`.
- Calls `JSON.parse(output.stdout)` (as `parsed`).
- Returns the result of `summarize("python", parsed)`.

*Source: [lint-polyglot.ts:1294–1331](../../../../packages/vibestack/src/lint-polyglot.ts#L1294-L1331)*

### `matchRustRawString(text, idx)`

*Takes `text: string`, `idx: number`; returns `{ hashes: number; quoteIdx: number; } | undefined`.*

- Returns `undefined` if `text[idx]` is not "r".
- Computes `j` as `idx + 1`.
- **For j < text.length && text[j] === "#":**
  - Updates `j += 1`.
- Returns `{ hashes: j - idx - 1, quoteIdx: j }` if `text[j]` is '"'.
- Returns `undefined`.

*Source: [lint-polyglot.ts:1339–1345](../../../../packages/vibestack/src/lint-polyglot.ts#L1339-L1345)*

### `tokenizeRust(source)`

*Takes `source: string`; returns `RustToken[]`.*

- Computes `tokens` as `[]`.
- Computes `line` as `1`.
- Computes `i` as `0`.
- **For i < source.length:**
  - Computes `ch` as `source[i]`.
  - Computes `next` as `source[i + 1]`.
  - **If** `ch` is "\n":
    - Updates `line += 1`.
    - Updates `i += 1`.
    - Reads `continue;`.
  - **If** `ch` is " " or `ch` is "\t" or `ch` is "\r":
    - Updates `i += 1`.
    - Reads `continue;`.
  - **If** `ch` is "/" and `next` is "/":
    - Computes `startLine` as `line`.
    - Computes `start` as `i`.
    - **For i < source.length && source[i] !== "\n":**
      - Updates `i += 1`.
    - Calls `tokens.push({ kind: "comment", text: source.slice(start, i), line: startLine })`.
    - Reads `continue;`.
  - **If** `ch` is "/" and `next` is "*":
    - Computes `startLine` as `line`.
    - Computes `start` as `i`.
    - Computes `depth` as `1`.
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
    - Calls `tokens.push({ kind: "comment", text: source.slice(start, i), line: startLine })`.
    - Reads `continue;`.
  - **If** `ch` is "r" or `ch` is "b" or `ch` is "c" and `next` is "r" and `(ch` is `"r" ? matchRustRawString(source, i) : matchRustRawString(source, i …`:
    - Computes `rawStart` as `ch === "r" ? matchRustRawString(source, i)! : matchRustRawString(source, i + 1)!`.
    - Computes `startLine` as `line`.
    - Computes `start` as `i`.
    - Updates `i = rawStart.quoteIdx + 1`.
    - Computes `closing` as ``"${"#".repeat(rawStart.hashes)}``.
    - **For i < source.length:**
      - If `source[i]` is "\n", updates `line += 1`.
      - **If** `source.startsWith(closing, i)`:
        - Updates `i += closing.length`.
        - Reads `break;`.
      - Updates `i += 1`.
    - Calls `tokens.push({ kind: "string", text: source.slice(start, i), line: startLine })`.
    - Reads `continue;`.
  - **If** `ch` is '"' or `ch` is "b" or `ch` is "c" and `next` is '"':
    - Computes `startLine` as `line`.
    - Computes `start` as `i`.
    - Updates `i += ch === '"' ? 1 : 2`.
    - **For i < source.length:**
      - If `source[i]` is "\n", updates `line += 1`.
      - **If** `source[i]` is "\\":
        - Updates `i += 2`.
        - Reads `continue;`.
      - **If** `source[i]` is '"':
        - Updates `i += 1`.
        - Reads `break;`.
      - Updates `i += 1`.
    - Calls `tokens.push({ kind: "string", text: source.slice(start, i), line: startLine })`.
    - Reads `continue;`.
  - **If** `ch` is "'" or `ch` is "b" and `next` is "'":
    - Computes `qIdx` as `ch === "'" ? i : i + 1`.
    - Computes `startLine` as `line`.
    - Computes `endIdx` as `-1`.
    - **If** `source[qIdx + 1]` is "\\":
      - Computes `k` as `qIdx + 2`.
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
      - Calls `tokens.push({ kind: "string", text: source.slice(i, endIdx + 1), line: startLine })`.
      - Updates `i = endIdx + 1`.
      - Reads `continue;`.
  - **If** `/[A-Za-z_]/.test(ch)`:
    - Computes `startLine` as `line`.
    - Computes `start` as `i`.
    - **For i < source.length && /[A-Za-z0-9_]/.test(source[i]!):**
      - Updates `i += 1`.
    - Calls `tokens.push({ kind: "ident", text: source.slice(start, i), line: startLine })`.
    - Reads `continue;`.
  - **If** `ch` is ":" and `next` is ":":
    - Calls `tokens.push({ kind: "punct", text: "::", line })`.
    - Updates `i += 2`.
    - Reads `continue;`.
  - **If** `ch` is "-" and `next === ">"`:
    - Calls `tokens.push({ kind: "punct", text: "->", line })`.
    - Updates `i += 2`.
    - Reads `continue;`.
  - Calls `tokens.push({ kind: "punct", text: ch, line })`.
  - Updates `i += 1`.
- Returns `tokens`.

*Source: [lint-polyglot.ts:1347–1484](../../../../packages/vibestack/src/lint-polyglot.ts#L1347-L1484)*

### `findBalancedEnd(code, openIdx, openChar, closeChar)`

*Takes `code: readonly RustToken[]`, `openIdx: number`, `openChar: string`, `closeChar: string`; returns `number`.*

- Computes `depth` as `0`.
- **For let i = openIdx; i < code.length; i += 1:**
  - Computes `t` as `code[i]!.text`.
  - **If** `t` is `openChar`:
    - Updates `depth += 1`.
  - **Otherwise:**
    - **If** `t` is `closeChar`:
      - Updates `depth -= 1`.
      - Returns `i` if `depth` is `0`.
- Returns `code.length - 1`.

*Source: [lint-polyglot.ts:1486–1497](../../../../packages/vibestack/src/lint-polyglot.ts#L1486-L1497)*

### `parseRustLetBinding(code, letIdx, limit)`

*Takes `code: readonly RustToken[]`, `letIdx: number`, `limit: number`; returns `{ varName: string; eqIdx: number; } | undefined`.*

- Computes `varName` as `undefined`.
- **For let k = letIdx + 1; k < limit; k += 1:**
  - Computes `t` as `code[k]`.
  - Returns `varName ? { varName, eqIdx: k } : undefined` if `t.text === "="`.
  - Returns `undefined` if `t.text` is ";".
  - If `varName` is missing or false and `t.kind` is "ident" and `t.text` is not "mut", updates `varName = t.text`.
- Returns `undefined`.

*Source: [lint-polyglot.ts:1499–1508](../../../../packages/vibestack/src/lint-polyglot.ts#L1499-L1508)*

### `findRustStatementEnd(code, startIdx, limit)`

*Takes `code: readonly RustToken[]`, `startIdx: number`, `limit: number`; returns `number`.*

- Computes `semi` as `startIdx`.
- Computes `depth` as `0`.
- **For semi < limit:**
  - Computes `t` as `code[semi]!.text`.
  - **If** `t` is "(" or `t` is "{" or `t` is "[":
    - Updates `depth += 1`.
  - **Otherwise:**
    - **If** `t` is ")" or `t` is "}" or `t` is "]":
      - Updates `depth -= 1`.
    - **Otherwise:**
      - If `t` is ";" and `depth` is `0`, reads `break;`.
  - Updates `semi += 1`.
- Returns `semi`.

*Source: [lint-polyglot.ts:1510–1521](../../../../packages/vibestack/src/lint-polyglot.ts#L1510-L1521)*

### `commentLinesByLine(tokens)`

*Takes `tokens: readonly RustToken[]`; returns `Map<number, string[]>`.*

- Computes `map` as `new Map<number, string[]>()`.
- **For const tok of tokens:**
  - If `tok.kind` is not "comment", reads `continue;`.
  - Computes `list` as `map.get(tok.line) ?? []`.
  - Calls `list.push(tok.text)`.
  - Saves `tok.line` in `map`.
- Returns `map`.

*Source: [lint-polyglot.ts:1545–1554](../../../../packages/vibestack/src/lint-polyglot.ts#L1545-L1554)*

### `hasLineCommentMatch(comments, line, re, lookback)`

*Takes `comments: ReadonlyMap<number, string[]>`, `line: number`, `re: RegExp`, `lookback: number`; returns `boolean`.*

- **For let delta = 0; delta <= lookback; delta += 1:**
  - Calls `comments.get(line - delta)` (as `list`).
  - Returns `true` if `list?.some((c) => re.test(c))`.
- Returns `false`.

*Source: [lint-polyglot.ts:1556–1562](../../../../packages/vibestack/src/lint-polyglot.ts#L1556-L1562)*

### `hasForbidUnsafeCode(code)`

*Takes `code: readonly RustToken[]`; returns `boolean`.*

- **For let i = 0; i + 5 < code.length; i += 1:**
  - **If** `code[i]!.text === "#"` and `code[i + 1]!.text === "!"` and `code[i + 2]!.text === "["` and `code[i + 3]!.text === "forbid"` and `code[i + 4]!.text === …`:
    - Calls `findBalancedEnd(code, i + 4, "(", ")")` (as `end`).
    - **For let k = i + 5; k < end; k += 1:**
      - Returns `true` if `code[k]!.text === "unsafe_code"`.
- Returns `false`.

*Source: [lint-polyglot.ts:1564–1580](../../../../packages/vibestack/src/lint-polyglot.ts#L1564-L1580)*

### `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`

*Takes `code: readonly RustToken[]`, `comments: ReadonlyMap<number, string[]>`, `rel: string`, `isSrc: boolean`, `isTests: boolean`, `issues: PolyglotLintIssue[]`.*

- **For let i = 0; i + 2 < code.length; i += 1:**
  - If `code[i]!.text !== "#"`, reads `continue;`.
  - Computes `isInner` as `code[i + 1]!.text === "!"`.
  - Computes `bracketIdx` as `isInner ? i + 2 : i + 1`.
  - If `code[bracketIdx]?.text` is not "[", reads `continue;`.
  - Calls `findBalancedEnd(code, bracketIdx, "[", "]")` (as `bracketEnd`).
  - Computes `attrName` as `code[bracketIdx + 1]?.text`.
  - Computes `line` as `code[i]!.line`.
  - **If** `attrName` is "ignore":
    - Calls `issues.push({ rule: "rust/test-hygiene", file: rel, line, message: "#[ignore] skipped t…`.
    - Reads `continue;`.
  - **If** `attrName` is "automock":
    - Calls `issues.push({ rule: "rust/test-hygiene", file: rel, line, message: "mockall #[automock]…`.
    - Reads `continue;`.
  - If `attrName` is not "allow" and `attrName` is not "expect", reads `continue;`.
  - Calls `code.slice(bracketIdx + 2, bracketEnd).map((t) => t.text).join("")` (as `joined`).
  - If `isSrc` and `/\bunsafe_code\b/.test(joined)`, calls `issues.push({ rule: "rust/unsafe", file: rel, line, message: `#[${attrName}(unsafe_code…`.
  - If `RUST_FORBIDDEN_ALLOW_LINTS.test(joined)`, calls `issues.push({ rule: "rust/hygiene", file: rel, line, message: `#[${attrName}(...)] on w…`.
  - **If** `isTests` is missing or false and `RUST_REASONED_ALLOW_LINTS.test(joined)`:
    - Calls `/\breason\s*=/.test(joined)` (as `hasAttrReason`).
    - If `hasAttrReason` is missing or false and `!hasLineCommentMatch(comments, line, RUST_ALLOW_REASON_RE)`, calls `issues.push({ rule: "rust/hygiene", file: rel, line, message: `#[${attrName}(...)] requ…`.

*Source: [lint-polyglot.ts:1582–1648](../../../../packages/vibestack/src/lint-polyglot.ts#L1582-L1648)*

### `checkRustEgressFnBody(code, bodyStart, bodyEnd, isPubFn, hasLogImport, rel, issues)`

*Takes `code: readonly RustToken[]`, `bodyStart: number`, `bodyEnd: number`, `isPubFn: boolean`, `hasLogImport: boolean`, `rel: string`, `issues: PolyglotLintIssue[]`.*

- Computes `releasedVars` as `new Set<string>()`.
- Computes `sliceUsesReleased` as `(from: number, to: number): boolean => { for (let k = from; k <= to; k += 1) { cons…`.
- **For let i = bodyStart + 1; i < bodyEnd; i += 1:**
  - Computes `tok` as `code[i]`.
  - **If** `tok.text` is "let":
    - Calls `parseRustLetBinding(code, i, bodyEnd)` (as `binding`).
    - **If** `binding`:
      - Calls `findRustStatementEnd(code, binding.eqIdx + 1, bodyEnd)` (as `semi`).
      - If `sliceUsesReleased(binding.eqIdx + 1, semi - 1)`, calls `releasedVars.add(binding.varName)`.
  - **If** `tok.kind` is "ident" and `code[i + 1]?.text === "!"` and `code[i + 2]?.text` is "(" or `code[i + 2]?.text` is "[" or `code[i + 2]?.text` is "{":
    - Computes `openChar` as `code[i + 2]!.text`.
    - Computes `closeChar` as `openChar === "(" ? ")" : openChar === "[" ? "]" : "}"`.
    - Calls `findBalancedEnd(code, i + 2, openChar, closeChar)` (as `end`).
    - Computes `isQualifiedLog` as `RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text === "::" && (code[i - 2]?.te…`.
    - Computes `isUnqualifiedLog` as `hasLogImport && RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text !== "::"`.
    - If `RUST_FORBIDDEN_EGRESS_MACROS` already contains `tok.text` or `isQualifiedLog` or `isUnqualifiedLog` and `sliceUsesReleased(i + 3, end - 1)`, calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: `declassified…`.
  - **If** `tok.text` is "Err" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
    - If `sliceUsesReleased(i + 2, end - 1)`, calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: "declassified…`.
  - **If** `tok.text` is "serde_json" and `code[i + 1]?.text` is "::" and `code[i + 2]?.kind` is "ident" and `code[i + 2]!.text.startsWith("to_")` and `code[i +…`:
    - Calls `findBalancedEnd(code, i + 3, "(", ")")` (as `end`).
    - If `sliceUsesReleased(i + 4, end - 1)`, calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: `declassified…`.
  - **If** `isPubFn` and `tok.text` is "return":
    - Calls `findRustStatementEnd(code, i + 1, bodyEnd)` (as `semi`).
    - If `sliceUsesReleased(i + 1, semi - 1)`, calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: "declassified…`.
- **If** `isPubFn`:
  - Computes `tailStart` as `bodyEnd - 1`.
  - Computes `depth` as `0`.
  - **For tailStart > bodyStart:**
    - Computes `t` as `code[tailStart]!.text`.
    - **If** `t` is ")" or `t` is "}" or `t` is "]":
      - Updates `depth += 1`.
    - **Otherwise:**
      - **If** `t` is "(" or `t` is "{" or `t` is "[":
        - Updates `depth -= 1`.
      - **Otherwise:**
        - If `t` is ";" and `depth` is `0`, reads `break;`.
    - Updates `tailStart -= 1`.
  - Computes `exprStart` as `tailStart + 1`.
  - Computes `exprEnd` as `bodyEnd - 1`.
  - If `exprStart` is at most `exprEnd` and `code[exprEnd]?.text` is not ";" and `code[exprStart]?.text` is not "return" and `sliceUsesReleased(exprStart, exprEnd)`, calls `issues.push({ rule: "machine/egress", file: rel, line: code[exprStart]!.line, message: …`.

*Source: [lint-polyglot.ts:1650–1762](../../../../packages/vibestack/src/lint-polyglot.ts#L1650-L1762)*

### `checkRustRequests(code, rel, issues)`

*Takes `code: readonly RustToken[]`, `rel: string`, `issues: PolyglotLintIssue[]`.*

- Computes `tainted` as `new Set<string>()`.
- **For let i = 0; i < code.length; i += 1:**
  - Computes `tok` as `code[i]`.
  - If `tok.kind` is "ident" and `RUST_REQ_EXTRACTORS` already contains `tok.text` and `code[i + 1]?.text` is "(" and `code[i + 2]?.kind` is "ident", calls `tainted.add(code[i + 2]!.text)`.
  - **If** `tok.text` is "let":
    - Calls `parseRustLetBinding(code, i, code.length)` (as `binding`).
    - **If** `binding`:
      - Computes `semi` as `binding.eqIdx + 1`.
      - **For semi < code.length && code[semi]!.text !== ";":**
        - Updates `semi += 1`.
      - **For let k = binding.eqIdx + 1; k < semi; k += 1:**
        - Computes `id` as `code[k]!.text`.
        - **If** `RUST_REQ_EXTRACTORS` already contains `id` or `RUST_REQ_IDENTS` already contains `id` or `tainted` already contains `id`:
          - Calls `tainted.add(binding.varName)`.
          - Reads `break;`.
  - **If** `tok.text` is "parse_sender" and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
    - **For let k = i + 2; k < end; k += 1:**
      - Computes `cur` as `code[k]`.
      - If `cur.kind` is not "ident", reads `continue;`.
      - Calls `RUST_REQ_EXTRACTORS.has(cur.text)` (as `isExtractor`).
      - Computes `isReqDot` as `(cur.text === "req" || cur.text === "request") && code[k + 1]?.text === "."`.
      - Computes `isReqIdent` as `RUST_REQ_IDENTS.has(cur.text) && code[k - 1]?.text !== "."`.
      - Computes `isTaintedVar` as `tainted.has(cur.text) && code[k - 1]?.text !== "."`.
      - **If** `isExtractor` or `isReqDot` or `isReqIdent` or `isTaintedVar`:
        - Calls `issues.push({ rule: "machine/requests", file: rel, line: tok.line, message: "parse_send…`.
        - Reads `break;`.

*Source: [lint-polyglot.ts:1764–1806](../../../../packages/vibestack/src/lint-polyglot.ts#L1764-L1806)*

### `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`

*Takes `code: readonly RustToken[]`, `comments: ReadonlyMap<number, string[]>`, `rel: string`, `lang: "rust" | "solana"`, `isBin: boolean`, `cfgTestRanges: readonly [number, number][]`, `issues: PolyglotLintIssue[]`.*

- Computes `inCfgTest` as `(idx: number) => cfgTestRanges.some(([s, e]) => idx >= s && idx <= e)`.
- Computes `dynamicSqlVars` as `new Set<string>()`.
- **For let i = 0; i < code.length; i += 1:**
  - If `inCfgTest(i)`, reads `continue;`.
  - Computes `tok` as `code[i]`.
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
    - Computes `keyTok` as `code[i + 2]`.
    - **If** `keyTok?.kind` is "string" and `SECRET_ENV_KEY_RE.test(keyTok.text)`:
      - Calls `findRustStatementEnd(code, argEnd + 1, code.length)` (as `semi`).
      - **For let k = argEnd + 1; k < semi; k += 1:**
        - **If** `code[k]!.text === "."` and `code[k + 1]?.text` is "unwrap_or" or `code[k + 1]?.text` is "unwrap_or_else" and `code[k + 2]?.text` is "(":
          - Calls `findBalancedEnd(code, k + 2, "(", ")")` (as `fbEnd`).
          - Calls `code.slice(k + 3, fbEnd).some((t) => t.kind === "string" && t.text.length > 2)` (as `hasNonEmptyLit`).
          - If `hasNonEmptyLit`, calls `issues.push({ rule: "rust/secrets", file: rel, line: tok.line, message: "hardcoded fall…`.
          - Reads `break;`.
  - **If** `RUST_SQL_FUNCS` already contains `tok.text` and `code[i + 1]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
    - Calls `code.slice(i + 2, end)` (as `argSlice`).
    - Calls `argSlice.some((t, idx) => t.text === "format" && argSlice[idx + 1]?.text === "!" && arg…` (as `hasFormatSql`).
    - Calls `argSlice.some((t) => t.kind === "ident" && dynamicSqlVars.has(t.text))` (as `hasDynamicVar`).
    - If `hasFormatSql` or `hasDynamicVar`, calls `issues.push({ rule: "rust/sql-injection", file: rel, line: tok.line, message: `dynamic …`.
  - **If** `isBin` is missing or false and `tok.text` is "sleep" and `code[i + 1]?.text` is "(" and `code[i - 1]?.text` is "::":
    - Computes `prev2` as `code[i - 2]?.text`.
    - **If** `prev2` is "thread":
      - Calls `issues.push({ rule: "rust/no-timers", file: rel, line: tok.line, message: "std::thread:…`.
    - **Otherwise:**
      - **If** `prev2` is "time" and `code[i - 3]?.text` is "::" and `code[i - 4]?.text` is "tokio":
        - Calls `findBalancedEnd(code, i + 1, "(", ")")` (as `end`).
        - Calls `code.slice(i + 2, end).map((t) => t.text).join("")` (as `argsText`).
        - Calls `/ZERO|from_(?:millis|secs|micros|nanos)\(0\)/.test(argsText)` (as `isZero`).
        - If `isZero` is missing or false, calls `issues.push({ rule: "rust/no-timers", file: rel, line: tok.line, message: "tokio::time:…`.
  - **If** `lang` is "solana":
    - If `tok.text` is "AccountInfo" or `tok.text` is "UncheckedAccount" and `code[i - 1]?.text` is ":", if `!hasLineCommentMatch(comments, tok.line, /\/\/\/\s*CHECK\s*:/, 3)`, calls `issues.push({ rule: "solana/account-check", file: rel, line: tok.line, message: `${tok.…`.
    - If `SOLANA_UNCHECKED_MATH` already contains `tok.text` and `code[i - 1]?.text` is "." and `code[i + 1]?.text` is "(", if `!hasLineCommentMatch(comments, tok.line, /--\s*\S|@audit\b/)`, calls `issues.push({ rule: "solana/unchecked-math", file: rel, line: tok.line, message: `${tok…`.

*Source: [lint-polyglot.ts:1808–1928](../../../../packages/vibestack/src/lint-polyglot.ts#L1808-L1928)*

### `findRustCfgTestRanges(code)`

*Takes `code: readonly RustToken[]`; returns `[number, number][]`.*

- Computes `ranges` as `[]`.
- **For let i = 0; i + 5 < code.length; i += 1:**
  - **If** `code[i]!.text === "#"` and `code[i + 1]?.text` is "[" and `code[i + 2]?.text` is "cfg" and `code[i + 3]?.text` is "(":
    - Calls `findBalancedEnd(code, i + 1, "[", "]")` (as `attrEnd`).
    - Calls `code.slice(i + 4, attrEnd).map((t) => t.text).join("")` (as `joined`).
    - If `!/\btest\b/.test(joined)`, reads `continue;`.
    - **For let k = attrEnd + 1; k < code.length; k += 1:**
      - **If** `code[k]!.text === "{"`:
        - Calls `findBalancedEnd(code, k, "{", "}")` (as `end`).
        - Calls `ranges.push([k, end])`.
        - Updates `i = end`.
        - Reads `break;`.
      - If `code[k]!.text === ";"`, reads `break;`.
- Returns `ranges`.

*Source: [lint-polyglot.ts:1930–1949](../../../../packages/vibestack/src/lint-polyglot.ts#L1930-L1949)*

### `isGeneratedRustCrate(name)`

*Takes `name: string`; returns `boolean`.*

Returns `name.endsWith("_gen") || name.endsWith("_machine")`.

*Source: [lint-polyglot.ts:1951–1953](../../../../packages/vibestack/src/lint-polyglot.ts#L1951-L1953)*

### `lintRustFile(rel, source, lang, ownCrates, issues)`

*Takes `rel: string`, `source: string`, `lang: "rust" | "solana"`, `ownCrates: ReadonlySet<string>`, `issues: PolyglotLintIssue[]`.*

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
- Computes `inCfgTest` as `(idx: number) => cfgTestRanges.some(([s, e]) => idx >= s && idx <= e)`.
- If `isCrateRoot` and `!hasForbidUnsafeCode(code)`, calls `issues.push({ rule: "rust/unsafe", file: rel, line: 1, message: "crate root must declar…`.
- **For const tok of allTokens:**
  - If `tok.kind` is not "comment", reads `continue;`.
  - **If** `WARN_COMMENT_RE.test(tok.text)`:
    - Calls `issues.push({ rule: "rust/hygiene", file: rel, line: tok.line, message: "TODO/FIXME/LEG…`.
  - **Otherwise:**
    - If `!RUST_ALLOWED_COMMENT_RE.test(tok.text)`, calls `issues.push({ rule: "rust/comments", file: rel, line: tok.line, message: "stray comment…`.
- Calls `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`.
- Computes `localModules` as `new Set<string>()`.
- Computes `hasLogImport` as `false`.
- **For let i = 0; i + 1 < code.length; i += 1:**
  - If `code[i]!.text === "mod"` and `code[i + 1]?.kind` is "ident", calls `localModules.add(code[i + 1]!.text)`.
  - **If** `code[i]!.text === "use"` and `code[i + 1]?.kind` is "ident":
    - Computes `rootIdent` as `code[i + 1]!.text`.
    - If `rootIdent` is "tracing" or `rootIdent` is "log", updates `hasLogImport = true`.
    - If `rootIdent` is "mockall" or `rootIdent` is "insta", calls `issues.push({ rule: "rust/test-hygiene", file: rel, line: code[i]!.line, message: `'${r…`.
    - **If** `rootIdent` is "crate" or `rootIdent` is "self" or `rootIdent` is "super" or `ownCrates` already contains `rootIdent`:
      - **For let k = i + 2; k < code.length && code[k]!.t…; k += 1:**
        - If `code[k]!.kind === "ident"` and `isGeneratedRustCrate(code[k]!.text)`, calls `localModules.add(code[k]!.text)`.
- **For let i = 0; i < code.length; i += 1:**
  - Computes `tok` as `code[i]`.
  - **If** `isSrc`:
    - If `tok.text` is "unsafe" and `["{", "fn", "impl", "trait"].includes(code[i + 1]?.text ?? "")`, calls `issues.push({ rule: "rust/unsafe", file: rel, line: tok.line, message: `unsafe ${code[i…`.
    - If `tok.text` is "transmute" and `((code[i - 1]?.text === "::" && code[i - 2]?.text === "mem") || code[i + 1]?.text === "(" || code[i + 1]?.text …`, calls `issues.push({ rule: "rust/unsafe", file: rel, line: tok.line, message: "std::mem::trans…`.
    - If `tok.text` is "todo" or `tok.text` is "unimplemented" or `tok.text` is "dbg" and `code[i + 1]?.text === "!"`, calls `issues.push({ rule: "rust/hygiene", file: rel, line: tok.line, message: `${tok.text}!()…`.
  - If `tok.text` is "mock" or `tok.text` is "assert_snapshot" or `tok.text` is "assert_debug_snapshot" or `tok.text` is "assert_json_snapshot" and `c…`, calls `issues.push({ rule: "rust/test-hygiene", file: rel, line: tok.line, message: `${tok.tex…`.
  - If `isTests` is missing or false and `isAuth` is missing or false and `!inCfgTest(i)` and `tok.text` is "authenticated" and `code[i + 1]?.text` is "(", calls `issues.push({ rule: "machine/senders", file: rel, line: tok.line, message: "authenticat…`.
  - If `isEgress` is missing or false and `tok.kind` is "ident" and `RUST_DECLASSIFY_RE.test(tok.text)` and `code[i + 1]?.text` is "(", calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: `${tok.text}(…`.
  - **If** `tok.text` is "use" or `tok.text` is "extern" and `code[i + 1]?.text` is "crate" and `i + 1` is below `code.length`:
    - Computes `crateIdx` as `tok.text === "use" ? i + 1 : i + 2`.
    - Computes `crateTok` as `code[crateIdx]`.
    - If `crateTok?.kind` is "ident" and `isGeneratedRustCrate(crateTok.text)` and `ownCrates` does not contain `crateTok.text`, calls `issues.push({ rule: "machine/own", file: rel, line: crateTok.line, message: `cannot imp…`.
  - **Otherwise:**
    - If `tok.kind` is "ident" and `isGeneratedRustCrate(tok.text)` and `code[i + 1]?.text` is "::" and `code[i - 1]?.text` is not "::" and `code[i - 1]?.text` is not `…`, calls `issues.push({ rule: "machine/own", file: rel, line: tok.line, message: `cannot import a…`.
  - **If** `tok.text` is "fn" and `code[i + 1]?.kind` is "ident":
    - Computes `isPubFn` as `false`.
    - **For let back = i - 1; back >= Math.max(0, i - 6); back -= 1:**
      - Computes `prev` as `code[back]!.text`.
      - **If** `prev` is "pub":
        - Updates `isPubFn = true`.
        - Reads `break;`.
      - If `prev` is ";" or `prev` is "}" or `prev` is "{", reads `break;`.
    - Computes `braceIdx` as `-1`.
    - **For let k = i + 2; k < code.length; k += 1:**
      - **If** `code[k]!.text === "{"`:
        - Updates `braceIdx = k`.
        - Reads `break;`.
      - If `code[k]!.text === ";"`, reads `break;`.
    - **If** `braceIdx` exceeds `0`:
      - Calls `findBalancedEnd(code, braceIdx, "{", "}")` (as `bodyEnd`).
      - If `isEgress`, calls `checkRustEgressFnBody(code, braceIdx, bodyEnd, isPubFn, hasLogImport, rel, issues)`.
      - **If** `isSrc` and `!inCfgTest(i)`:
        - Computes `codeLineSet` as `new Set<number>()`.
        - **For let k = i; k <= bodyEnd; k += 1:**
          - Calls `codeLineSet.add(code[k]!.line)`.
        - If `codeLineSet.size` exceeds `MAX_FUNCTION_LINES`, calls `issues.push({ rule: "rust/max-lines", file: rel, line: tok.line, message: `function '${…`.
- If `isSrc`, calls `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`.
- Calls `checkRustRequests(code, rel, issues)`.

*Source: [lint-polyglot.ts:1955–2158](../../../../packages/vibestack/src/lint-polyglot.ts#L1955-L2158)*

### `collectRustWorkspaceCrates(ownerDir)`

*Takes `ownerDir: string`; returns `{ ownCrates: Set<string>; manifests: string[]; }`.*

- Computes `ownCrates` as `new Set<string>()`.
- Computes `manifests` as `[]`.
- Computes `tryAddManifest` as `(relPath: string) => { const abs = path.join(ownerDir, relPath); if (!fs.existsSync…`.
- Calls `tryAddManifest("Cargo.toml")`.
- Calls `tryAddManifest("gen/Cargo.toml")`.
- **For const memberRel of discoverCargoWorkspaceMembers(ownerDir):**
  - Calls `tryAddManifest(memberRel === "." ? "Cargo.toml" : `${memberRel}/Cargo.toml`)`.
- Calls `path.resolve(ownerDir, "gen")` (as `genRoot`).
- **For const relManifest of [...new Set(manifests)]:**
  - If `relManifest.startsWith("gen/")` or `relManifest` is "gen/Cargo.toml", reads `continue;`.
  - Calls `path.join(ownerDir, relManifest)` (as `absManifest`).
  - Calls `path.dirname(absManifest)` (as `manifestDir`).
  - **Tries the following:**
    - Calls `fs.readFileSync(absManifest, "utf8")` (as `text`).
    - **For const m of text.matchAll(/^([A-Za-z0-9_-]+)\s*=\s*\{[^}\n]*\…:**
      - Calls `m[1]!.replaceAll("-", "_")` (as `depCrate`).
      - Calls `path.resolve(manifestDir, m[2]!)` (as `depTarget`).
      - If `depTarget` is `genRoot`, calls `ownCrates.add(depCrate)`.
    **On failure:** handles it with ``.
- Returns `{ ownCrates, manifests: [...new Set(manifests)] }`.

*Source: [lint-polyglot.ts:2160–2191](../../../../packages/vibestack/src/lint-polyglot.ts#L2160-L2191)*

### `checkCargoTomlLints(ownerDir, manifests, issues)`

*Takes `ownerDir: string`, `manifests: readonly string[]`, `issues: PolyglotLintIssue[]`.*

- Computes `forbiddenClippy` as `new Set(["unwrap_used", "expect_used", "panic", "todo", "unimplemented", "dbg_macro…`.
- **For const rel of manifests:**
  - If `rel.startsWith("gen/")` or `rel` is "gen/Cargo.toml", reads `continue;`.
  - Computes `text` as `undefined`.
  - Tries to updates `text = fs.readFileSync(path.join(ownerDir, rel), "utf8")`; if that fails, reads `continue;`.
  - Calls `text.split(/\r?\n/)` (as `lines`).
  - Computes `section` as `""`.
  - **For let idx = 0; idx < lines.length; idx += 1:**
    - Calls `lines[idx]!.replace(/#.*$/, "").trim()` (as `clean`).
    - If `clean` is missing or false, reads `continue;`.
    - Calls `/^\[([^\]]+)\]$/.exec(clean)` (as `hdr`).
    - **If** `hdr`:
      - Updates `section = hdr[1]!.trim()`.
      - Reads `continue;`.
    - Computes `isRustLints` as `section === "lints.rust" || section === "workspace.lints.rust"`.
    - Computes `isClippyLints` as `section === "lints.clippy" || section === "workspace.lints.clippy"`.
    - If `isRustLints` is missing or false and `isClippyLints` is missing or false, reads `continue;`.
    - Calls `/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/.exec(clean)` (as `kv`).
    - If `kv` is missing or false, reads `continue;`.
    - Computes `key` as `kv[1]`.
    - Calls `(/\blevel\s*=\s*["']?([a-z]+)["']?/i.exec(kv[2]!)?.[1] ?? kv[2]!.replace(/^["']|["']$/g…` (as `level`).
    - If `isRustLints` and `key` is "unsafe_code" and `level` is "allow" or `level` is "warn", calls `issues.push({ rule: "rust/unsafe", file: rel, line: idx + 1, message: `[${section}] uns…`.
    - If `isClippyLints` and `forbiddenClippy` already contains `key` and `level` is "allow" or `level` is "warn", calls `issues.push({ rule: "rust/hygiene", file: rel, line: idx + 1, message: `[${section}] ${…`.

*Source: [lint-polyglot.ts:2193–2231](../../../../packages/vibestack/src/lint-polyglot.ts#L2193-L2231)*

### `auditCargoTomlLints(ownerDir)`

*Takes `ownerDir: string`; returns `PolyglotLintIssue[]`.*

- Calls `collectRustWorkspaceCrates(ownerDir)` (as `{ manifests }`).
- Computes `issues` as `[]`.
- Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
- Calls `sortIssues(issues)`.
- Returns `issues`.

*Source: [lint-polyglot.ts:2233–2239](../../../../packages/vibestack/src/lint-polyglot.ts#L2233-L2239)*

### `lintRustOwner(ownerDir, lang)`

*Takes `ownerDir: string`, `lang: "rust" | "solana"`; returns `PolyglotLintResult`.*

- Calls `walkFiles(ownerDir, ".rs")` (as `files`).
- If `files` is empty, returns the result of `summarize(lang, [])`.
- Calls `collectRustWorkspaceCrates(ownerDir)` (as `{ ownCrates, manifests }`).
- Computes `issues` as `[]`.
- Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
- **For const rel of files:**
  - Calls `fs.readFileSync(path.join(ownerDir, rel), "utf8")` (as `source`).
  - Calls `lintRustFile(rel, source, lang, ownCrates, issues)`.
- Calls `sortIssues(issues)`.
- Returns the result of `summarize(lang, issues)`.

*Source: [lint-polyglot.ts:2241–2253](../../../../packages/vibestack/src/lint-polyglot.ts#L2241-L2253)*

### `tokenizeCStyle(source)`

*Takes `source: string`; returns `CStyleTokenized`.*

- Calls `source.split(/\r?\n/)` (as `rawLines`).
- Computes `codeLines` as `[]`.
- Computes `commentLines` as `new Map<number, string[]>()`.
- Computes `addComment` as `(lineNo: number, text: string) => { const list = commentLines.get(lineNo) ?? []; li…`.
- Computes `inBlock` as `false`.
- Computes `inTriple` as `false`.
- **For let idx = 0; idx < rawLines.length; idx += 1:**
  - Computes `lineNo` as `idx + 1`.
  - Computes `raw` as `rawLines[idx]`.
  - Computes `out` as `""`.
  - Computes `quote` as `undefined`.
  - Computes `escaped` as `false`.
  - Computes `blockStart` as `inBlock ? 0 : -1`.
  - **For let i = 0; i < raw.length; i += 1:**
    - Computes `ch` as `raw[i]`.
    - Computes `next` as `raw[i + 1]`.
    - **If** `inBlock`:
      - **If** `ch` is "*" and `next` is "/":
        - Calls `addComment(lineNo, raw.slice(blockStart, i + 2))`.
        - Updates `inBlock = false`.
        - Updates `blockStart = -1`.
        - Updates `i += 1`.
        - Updates `out += " "`.
      - Reads `continue;`.
    - **If** `inTriple`:
      - **If** `ch` is '"' and `next` is '"' and `raw[i + 2]` is '"':
        - Updates `inTriple = false`.
        - Updates `i += 2`.
      - Reads `continue;`.
    - **If** `quote`:
      - **If** `escaped`:
        - Updates `escaped = false`.
        - Reads `continue;`.
      - **If** `ch` is "\\":
        - Updates `escaped = true`.
        - Reads `continue;`.
      - If `ch` is `quote`, updates `quote = undefined`.
      - Reads `continue;`.
    - **If** `ch` is "/" and `next` is "/":
      - Calls `addComment(lineNo, raw.slice(i))`.
      - Reads `break;`.
    - **If** `ch` is "/" and `next` is "*":
      - Updates `inBlock = true`.
      - Updates `blockStart = i`.
      - Updates `i += 1`.
      - Updates `out += " "`.
      - Reads `continue;`.
    - **If** `ch` is '"' and `next` is '"' and `raw[i + 2]` is '"':
      - Updates `inTriple = true`.
      - Updates `i += 2`.
      - Updates `out += " "`.
      - Reads `continue;`.
    - **If** `ch` is '"' or `ch` is "'":
      - Updates `quote = ch`.
      - Updates `out += " "`.
      - Reads `continue;`.
    - Updates `out += ch`.
  - If `inBlock` and `blockStart` is at least `0`, calls `addComment(lineNo, raw.slice(blockStart))`.
  - Calls `codeLines.push(out)`.
- Returns `{ codeLines, commentLines, rawLines }`.

*Source: [lint-polyglot.ts:2261–2336](../../../../packages/vibestack/src/lint-polyglot.ts#L2261-L2336)*

### `checkCStyleFunctionLengths(codeLines, fnHeaderRe, rule, rel, issues)`

*Takes `codeLines: readonly string[]`, `fnHeaderRe: RegExp`, `rule: string`, `rel: string`, `issues: PolyglotLintIssue[]`.*

- **For let i = 0; i < codeLines.length; i += 1:**
  - Calls `fnHeaderRe.exec(codeLines[i]!)` (as `m`).
  - If `m` is missing or false, reads `continue;`.
  - Computes `fnName` as `m[1] ?? "anonymous"`.
  - Computes `depth` as `0`.
  - Computes `opened` as `false`.
  - Computes `nonEmpty` as `0`.
  - **For let j = i; j < codeLines.length; j += 1:**
    - Computes `line` as `codeLines[j]`.
    - If `line.trim().length` exceeds `0`, updates `nonEmpty += 1`.
    - **For const ch of line:**
      - **If** `ch` is "{":
        - Updates `depth += 1`.
        - Updates `opened = true`.
      - **Otherwise:**
        - If `ch` is "}", updates `depth -= 1`.
    - **If** `opened` and `depth` is at most `0`:
      - If `nonEmpty` exceeds `MAX_FUNCTION_LINES`, calls `issues.push({ rule, file: rel, line: i + 1, message: `function '${fnName}' exceeds ${MA…`.
      - Reads `break;`.
    - If `opened` is missing or false and `line.includes(";")`, reads `break;`.

*Source: [lint-polyglot.ts:2338–2373](../../../../packages/vibestack/src/lint-polyglot.ts#L2338-L2373)*

### `checkCStyleComments(commentLines, rel, cfg, issues)`

*Takes `commentLines: ReadonlyMap<number, string[]>`, `rel: string`, `cfg: CStyleCommentRules`, `issues: PolyglotLintIssue[]`.*

- **For const [lineNo, list] of commentLines:**
  - **For const c of list:**
    - **If** `WARN_COMMENT_RE.test(c)`:
      - Calls `issues.push({ rule: cfg.warnRule, file: rel, line: lineNo, message: "TODO/FIXME/LEGACY/…`.
      - Reads `continue;`.
    - Calls `cfg.disableRe.exec(c)` (as `dm`).
    - **If** `dm`:
      - Computes `directive` as `dm[1]`.
      - Calls `(dm[2] ?? "").trim()` (as `rest`).
      - Calls `rest.split("--", 1)[0]!.trim()` (as `beforeReason`).
      - Calls `Boolean(cfg.allowParenSingleRule && /^\([A-Za-z0-9_-]+\)$/.test(rest))` (as `isNativeParenRule`).
      - **If** `!/[A-Za-z0-9_-]+/.test(beforeReason)`:
        - Calls `issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `bare '${directi…`.
      - **Otherwise:**
        - **If** `cfg.forbiddenDisableRe.test(beforeReason)`:
          - Calls `issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `disabling safet…`.
        - **Otherwise:**
          - If `isNativeParenRule` is missing or false and `!REASON_SUFFIX_RE.test(rest)`, calls `issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `'${directive}' …`.
      - Reads `continue;`.
    - If `!cfg.allowedRe.test(c)`, calls `issues.push({ rule: cfg.commentRule, file: rel, line: lineNo, message: cfg.strayMessage…`.

*Source: [lint-polyglot.ts:2386–2418](../../../../packages/vibestack/src/lint-polyglot.ts#L2386-L2418)*

### `collectTypedSecretVars(codeLines, declRe)`

*Takes `codeLines: readonly string[]`, `declRe: RegExp`; returns `Set<string>`.*

- Computes `secretVars` as `new Set<string>()`.
- **For const line of codeLines:**
  - Calls `declRe.exec(line)` (as `m`).
  - If `m`, calls `secretVars.add(m[1]!)`.
  - Calls `/\b([A-Za-z_]\w*)\s*:\s*Secret\w*/.exec(line)` (as `p`).
  - If `p`, calls `secretVars.add(p[1]!)`.
- Returns `secretVars`.

*Source: [lint-polyglot.ts:2420–2429](../../../../packages/vibestack/src/lint-polyglot.ts#L2420-L2429)*

### `checkSecretLogLine(secretVars, line, raw, logRe, rule, rel, lineNo, issues)`

*Takes `secretVars: ReadonlySet<string>`, `line: string`, `raw: string`, `logRe: RegExp`, `rule: string`, `rel: string`, `lineNo: number`, `issues: PolyglotLintIssue[]`.*

- Returns if `secretVars.size` is `0` or `!logRe.test(line)`.
- **For const v of secretVars:**
  - **If** `new RegExp(`\\b${v}\\b`).test(raw)`:
    - Calls `issues.push({ rule, file: rel, line: lineNo, message: `secret value '${v}' must not be …`.
    - Returns.

*Source: [lint-polyglot.ts:2431–2448](../../../../packages/vibestack/src/lint-polyglot.ts#L2431-L2448)*

### `lintSimpleOwner(ownerDir, lang, ext, lintFile)`

*Takes `ownerDir: string`, `lang: TargetLang`, `ext: string`, `lintFile: (rel: string, source: string, issues: PolyglotL…`; returns `PolyglotLintResult`.*

- Calls `walkFiles(ownerDir, ext)` (as `files`).
- If `files` is empty, returns the result of `summarize(lang, [])`.
- Computes `issues` as `[]`.
- **For const rel of files:**
  - Calls `lintFile(rel, fs.readFileSync(path.join(ownerDir, rel), "utf8"), issues)`.
- Calls `sortIssues(issues)`.
- Returns the result of `summarize(lang, issues)`.

*Source: [lint-polyglot.ts:2450–2464](../../../../packages/vibestack/src/lint-polyglot.ts#L2450-L2464)*

### `lintSolidityFile(rel, source, issues)`

*Takes `rel: string`, `source: string`, `issues: PolyglotLintIssue[]`.*

- Calls `tokenizeCStyle(source)` (as `{ codeLines, commentLines, rawLines }`).
- Calls `rel.startsWith("src/")` (as `isSrc`).
- Calls `rel.startsWith("script/")` (as `isScript`).
- Calls `checkCStyleComments(commentLines, rel, SOL_COMMENT_RULES, issues)`.
- **For let i = 0; i < codeLines.length; i += 1:**
  - Computes `lineNo` as `i + 1`.
  - Computes `line` as `codeLines[i]`.
  - Computes `raw` as `rawLines[i]`.
  - If `isSrc` or `isScript` and `SOL_PRIVKEY_ASSIGN_RE.test(raw)` or `SOL_VM_PRIVKEY_RE.test(raw)`, calls `issues.push({ rule: "solidity/hardcoded-private-key", file: rel, line: lineNo, message:…`.
  - If `isSrc` is missing or false, reads `continue;`.
  - If `/\btx\s*\.\s*origin\b/.test(line)`, calls `issues.push({ rule: "solidity/tx-origin", file: rel, line: lineNo, message: "tx.origin …`.
  - If `/\bselfdestruct\s*\(/.test(line)`, calls `issues.push({ rule: "solidity/selfdestruct", file: rel, line: lineNo, message: "selfdes…`.
  - If `/\bsuicide\s*\(/.test(line)`, calls `issues.push({ rule: "solidity/suicide", file: rel, line: lineNo, message: "suicide is f…`.
  - If `/\.\s*delegatecall\s*\(/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, calls `issues.push({ rule: "solidity/delegatecall", file: rel, line: lineNo, message: "delegat…`.
  - If `/\bassembly\s*(?:"[^"]*"\s*)?\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, calls `issues.push({ rule: "solidity/assembly", file: rel, line: lineNo, message: "inline asse…`.
  - If `/\bunchecked\s*\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@audit\b/)`, calls `issues.push({ rule: "solidity/unchecked", file: rel, line: lineNo, message: "unchecked …`.
  - **If** `/\.\s*(?:call|send)\s*(?:\{[^}]*\}\s*)?\(/.test(line)`:
    - Calls `/\(\s*bool\b[^=]*=|\bbool\s+\w+\s*=|\b(?:require|if|assert)\s*\(/.test(line)` (as `checked`).
    - If `checked` is missing or false, calls `issues.push({ rule: "solidity/unchecked-call", file: rel, line: lineNo, message: "low-l…`.
- If `isSrc`, calls `checkCStyleFunctionLengths(codeLines, /\bfunction\s+([A-Za-z_]\w*)\s*\(/, "solidity/max…`.

*Source: [lint-polyglot.ts:2479–2565](../../../../packages/vibestack/src/lint-polyglot.ts#L2479-L2565)*

### `lintSolidityOwner(ownerDir)`

*Takes `ownerDir: string`; returns `PolyglotLintResult`.*

- Computes `files` as `[]`.
- **For const dirName of ["src", "script", "test"]:**
  - Calls `path.join(ownerDir, dirName)` (as `sub`).
  - If `fs.existsSync(sub)`, calls `walkFiles(sub, ".sol", dirName, files, SOLIDITY_SKIP_DIRS)`.
- If `files` is empty, returns the result of `summarize("solidity", [])`.
- Computes `issues` as `[]`.
- **For const rel of files:**
  - Calls `fs.readFileSync(path.join(ownerDir, rel), "utf8")` (as `source`).
  - Calls `lintSolidityFile(rel, source, issues)`.
- Calls `sortIssues(issues)`.
- Returns the result of `summarize("solidity", issues)`.

*Source: [lint-polyglot.ts:2567–2583](../../../../packages/vibestack/src/lint-polyglot.ts#L2567-L2583)*

### `lintSwiftFile(rel, source, issues)`

*Takes `rel: string`, `source: string`, `issues: PolyglotLintIssue[]`.*

- Calls `tokenizeCStyle(source)` (as `{ codeLines, commentLines, rawLines }`).
- Calls `SWIFT_TEST_FILE_RE.test(rel)` (as `isTest`).
- Calls `checkCStyleComments(commentLines, rel, SWIFT_COMMENT_RULES, issues)`.
- Calls `collectTypedSecretVars(codeLines, /\b(?:let|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)` (as `secretVars`).
- **For let i = 0; i < codeLines.length; i += 1:**
  - Computes `lineNo` as `i + 1`.
  - Computes `line` as `codeLines[i]`.
  - Computes `raw` as `rawLines[i]`.
  - **If** `isTest`:
    - If `/\bXCTSkip\s*\(/.test(line)`, calls `issues.push({ rule: "swift/test-hygiene", file: rel, line: lineNo, message: "XCTSkip() …`.
    - Reads `continue;`.
  - If `/\b(?:try|as)!(?!\s*=)/.test(line)` or `/[A-Za-z0-9_\])]!(?!=)/.test(line)`, calls `issues.push({ rule: "swift/force-unwrap", file: rel, line: lineNo, message: "force unwr…`.
  - If `/\b(?:fatalError|preconditionFailure|exit)\s*\(/.test(line)`, calls `issues.push({ rule: "swift/fatal", file: rel, line: lineNo, message: "fatalError()/prec…`.
  - If `/\b(?:Unsafe(?:Mutable)?(?:Raw)?(?:Buffer)?Pointer|unsafeBitCast)\b/.test(line)`, calls `issues.push({ rule: "swift/unsafe", file: rel, line: lineNo, message: "unsafe pointer/b…`.
  - **If** `/\b(?:sleep|usleep|Thread\.sleep|Timer\.scheduledTimer)\s*\(/.test(line)`:
    - Calls `issues.push({ rule: "swift/no-timers", file: rel, line: lineNo, message: "blocking slee…`.
  - **Otherwise:**
    - **If** `/\bTask\.sleep\s*\(([^)]*)\)/.test(line)`:
      - Computes `arg` as `/\bTask\.sleep\s*\(([^)]*)\)/.exec(line)?.[1] ?? ""`.
      - If `!/^(?:nanoseconds:\s*)?0$/.test(arg.trim())`, calls `issues.push({ rule: "swift/no-timers", file: rel, line: lineNo, message: "non-zero Task…`.
  - If `/(?<![A-Za-z0-9_.])\b(?:print|debugPrint|dump)\s*\(/.test(line)`, calls `issues.push({ rule: "swift/no-print", file: rel, line: lineNo, message: "print()/debugP…`.
  - If `/environment\s*\[\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\]\s*\?\?\s*"[^"]+"/i.test(raw)`, calls `issues.push({ rule: "swift/secrets", file: rel, line: lineNo, message: "hardcoded fallb…`.
  - If `/\b(?:execute|query|rawQuery)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\\\(/i.test(raw)`, calls `issues.push({ rule: "swift/sql-injection", file: rel, line: lineNo, message: "SQL strin…`.
  - Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:print|debugPrint|NSLog|os_log|logger\.\…`.
- If `isTest` is missing or false, calls `checkCStyleFunctionLengths(codeLines, /\bfunc\s+([A-Za-z_]\w*)\s*[<(]/, "swift/max-line…`.

*Source: [lint-polyglot.ts:2596–2646](../../../../packages/vibestack/src/lint-polyglot.ts#L2596-L2646)*

### `lintKotlinFile(rel, source, issues)`

*Takes `rel: string`, `source: string`, `issues: PolyglotLintIssue[]`.*

- Calls `tokenizeCStyle(source)` (as `{ codeLines, commentLines, rawLines }`).
- Calls `KOTLIN_TEST_FILE_RE.test(rel)` (as `isTest`).
- Calls `checkCStyleComments(commentLines, rel, KOTLIN_COMMENT_RULES, issues)`.
- Calls `collectTypedSecretVars(codeLines, /\b(?:val|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)` (as `secretVars`).
- **For let i = 0; i < codeLines.length; i += 1:**
  - Computes `lineNo` as `i + 1`.
  - Computes `line` as `codeLines[i]`.
  - Computes `raw` as `rawLines[i]`.
  - Calls `/@Suppress\s*\(([^)]*)\)/.exec(raw)` (as `sup`).
  - **If** `sup`:
    - Calls `sup[1]!.trim()` (as `arg`).
    - **If** `arg` is missing or false:
      - Calls `issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "emp…`.
    - **Otherwise:**
      - **If** `KOTLIN_FORBIDDEN_SUPPRESS_RE.test(arg)`:
        - Calls `issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "@Su…`.
      - **Otherwise:**
        - If `!hasLineCommentMatch(commentLines, lineNo, REASON_SUFFIX_RE)`, calls `issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "@Su…`.
  - **If** `isTest`:
    - If `/@(?:Ignore|Disabled)\b/.test(line)`, calls `issues.push({ rule: "kotlin/test-hygiene", file: rel, line: lineNo, message: "@Ignore/@…`.
    - If `/\b(?:mockk|spyk|Mockito\.mock)\s*[` is below `(]/.test(line)`, calls `issues.push({ rule: "kotlin/test-hygiene", file: rel, line: lineNo, message: "mocking f…`.
    - Reads `continue;`.
  - If `line.includes("!!")`, calls `issues.push({ rule: "kotlin/force-unwrap", file: rel, line: lineNo, message: "non-null …`.
  - If `/\b(?:TODO|error|exitProcess)\s*\(|\bSystem\.exit\s*\(/.test(line)`, calls `issues.push({ rule: "kotlin/fatal", file: rel, line: lineNo, message: "TODO()/error()/S…`.
  - If `/\bsun\.misc\.Unsafe\b|\bRuntime\.getRuntime\s*\(\s*\)\s*\.exec\s*\(/.test(line) || (/\bProcessBuilder\s*\(/.test(line) && /"(?:sh|bash|cmd…`, calls `issues.push({ rule: "kotlin/unsafe", file: rel, line: lineNo, message: "unsafe/shell ex…`.
  - **If** `/\bThread\.sleep\s*\(|\bTimer\s*\(\s*\)\s*\.schedule\s*\(/.test(line)`:
    - Calls `issues.push({ rule: "kotlin/no-timers", file: rel, line: lineNo, message: "blocking sle…`.
  - **Otherwise:**
    - **If** `/\bdelay\s*\(([^)]*)\)/.test(line)`:
      - Computes `arg` as `/\bdelay\s*\(([^)]*)\)/.exec(line)?.[1]?.trim() ?? ""`.
      - If `!/^0L?$/.test(arg)`, calls `issues.push({ rule: "kotlin/no-timers", file: rel, line: lineNo, message: "non-zero del…`.
  - If `/(?<![A-Za-z0-9_.])\b(?:println|print)\s*\(/.test(line)`, calls `issues.push({ rule: "kotlin/no-print", file: rel, line: lineNo, message: "println()/pri…`.
  - If `/System\.getenv\s*\(\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API_KEY|TOKEN|AUTH)[^"]*"\s*\)\s*\?:\s*"[^"]+"/i.test(raw)`, calls `issues.push({ rule: "kotlin/secrets", file: rel, line: lineNo, message: "hardcoded fall…`.
  - If `/\b(?:rawQuery|execSQL|executeQuery|executeUpdate)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"]*\$[A-Za-z_{]/i.test(raw)`, calls `issues.push({ rule: "kotlin/sql-injection", file: rel, line: lineNo, message: "SQL stri…`.
  - Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:println|print|Log\.[diewv]|logger\.\w+)…`.
- If `isTest` is missing or false, calls `checkCStyleFunctionLengths(codeLines, /\bfun\s+(?:<[^>]+>\s*)?(?:[A-Za-z_]\w*\.)?([A-Za…`.

*Source: [lint-polyglot.ts:2660–2725](../../../../packages/vibestack/src/lint-polyglot.ts#L2660-L2725)*

### `lintSwiftOwner(ownerDir)`

*Takes `ownerDir: string`; returns `PolyglotLintResult`.*

Returns the result of `lintSimpleOwner(ownerDir, "swift", ".swift", lintSwiftFile)`.

*Source: [lint-polyglot.ts:2727–2729](../../../../packages/vibestack/src/lint-polyglot.ts#L2727-L2729)*

### `lintKotlinOwner(ownerDir)`

*Takes `ownerDir: string`; returns `PolyglotLintResult`.*

Returns the result of `lintSimpleOwner(ownerDir, "kotlin", ".kt", lintKotlinFile)`.

*Source: [lint-polyglot.ts:2731–2733](../../../../packages/vibestack/src/lint-polyglot.ts#L2731-L2733)*

### `lintPolyglotOwner(ownerDir, lang)`

Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners.

*Takes `ownerDir: string`, `lang: TargetLang`; asynchronously returns `Promise<PolyglotLintResult>`.*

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

*Takes `ownerDir: string`, `lang: TargetLang`; asynchronously returns `Promise<{ readonly ok: false; readonly summary: string; readonly detail: string; readonly cacheable: false; } | undefined>`.*

Awaits `lintPolyglotOwner(ownerDir, lang)` — Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners. (as `policy`), returns `undefined` if `policy.ok`, and returns `{ ok: false, summary: policy.summary, detail: policy.issues.map((i) => `${i.file}:${i.lin…`.

*Source: [lint-polyglot.ts:2761–2773](../../../../packages/vibestack/src/lint-polyglot.ts#L2761-L2773)*
