# Module Specification: `lint-polyglot.ts`

- **Source:** `packages/vibestack/src/lint-polyglot.ts` (TypeScript, rev `bc696549a651`)
- **Coverage:** 77 explained · 0 partial · 0 opaque (77 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PolyglotLintIssue` | readonly `rule: string`, readonly `file: string`, readonly `line: number`, readonly `message: string` | `lint-polyglot.ts:L8-L13` |
| export interface | `PolyglotLintResult` | readonly `ok: boolean`, readonly `issues: readonly PolyglotLintIssue[]`, readonly `summary: string` | `lint-polyglot.ts:L15-L19` |
| interface | `RustToken` | readonly `kind: "ident" \| "punct" \| "string" \| "comment"`, readonly `text: string`, readonly `line: number` | `lint-polyglot.ts:L1333-L1337` |
| interface | `CStyleTokenized` | readonly `codeLines: string[]`, readonly `commentLines: Map<number, string[]>`, readonly `rawLines: string[]` | `lint-polyglot.ts:L2255-L2259` |
| interface | `CStyleCommentRules` | readonly `warnRule: string`, readonly `commentRule: string`, readonly `disableRule: string`, readonly `allowedRe: RegExp`, readonly `disableRe: RegExp`, readonly `forbiddenDisableRe: RegExp`, readonly `strayMessage: string`, readonly `allowParenSingleRule?: boolean` | `lint-polyglot.ts:L2375-L2384` |

## Behaviors

### `walkFiles` (function)

- **Inputs:** `baseDir: string`, `ext: string`, `relBase: string`, `out: string[]`, `extraSkipDirs?: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `entries` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: entries = fs.readdirSync(baseDir, { withFileTypes: true }).
   **On failure** (`any exception`):
      1. Returns `out`.
3. Calls `entries.sort((a, b) => a.name.localeCompare(b.name))`.
4. **Loops (for-of)** over `const entry of entries`:
   1. **If** `entry.isDirectory()`:
      1. **If** `SKIP_DIRS.has(entry.name) || extraSkipDirs?.has(entry.name) || entry.name.start…`:
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L68`).
      2. Calls `walkFiles( path.join(baseDir, entry.name), ext, relBase ? `${relBase}/${entry.name}` : …`.
      **Otherwise:**
         1. **If** `entry.isFile() && entry.name.endsWith(ext)`:
            1. Calls `out.push(relBase ? `${relBase}/${entry.name}` : entry.name)`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L52-L81`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/lint-polyglot.ts:52-81` (offsets `1235..2070`, hash `f1455999090f`)

</details>

### `summarize` (function)

- **Inputs:** `lang: TargetLang`, `issues: readonly PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `PolyglotLintResult`

**Execution sequence:**
1. **If** `issues.length === 0`:
   1. Returns `{ ok: true, issues, summary: `polyglot policy checks passed (${lang})` }`.
2. Returns `{ ok: false, issues, summary: `polyglot policy checks found ${issues.length} issue${issue…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L83-L92`, status: explained)</summary>

- Raw return type: `PolyglotLintResult`
- Source span: `packages/vibestack/src/lint-polyglot.ts:83-92` (offsets `2072..2442`, hash `188206c39b15`)

</details>

### `sortIssues` (function)

- **Inputs:** `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `issues.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeC…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L94-L96`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:94-96` (offsets `2444..2608`, hash `935d97314578`)

</details>

### `resolveVenvPython` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `binDir` to `process.platform === "win32" ? "Scripts" : "bin"`.
2. Sets `ext` to `process.platform === "win32" ? ".exe" : ""`.
3. **Loops (for-of)** over `const name of ["python3", "python"]`:
   1. Stores as `candidate`: Calls `path.join(ownerDir, ".venv", binDir, `${name}${ext}`)`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      2. Returns `candidate`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1264`).
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1255-L1268`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1255-1268` (offsets `57587..58048`, hash `4a75ddba345e`)

</details>

### `collectPythonOwnerContext` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `{ ownMachines: string[]; localPkgs: string[]; }`

**Execution sequence:**
1. Sets `ownMachines` to `[]`.
2. Stores as `genDir`: Calls `path.join(ownerDir, "gen")`.
3. **If** `fs.existsSync(genDir)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const item of fs.readdirSync(genDir)`:
         1. **If** `item.endsWith("_machine.py")`:
            1. Calls `ownMachines.push(item.slice(0, -3))`.
      **On failure** (`any exception`): handles via `undefined`.
4. Sets `localPkgs` to `new Set<string>(["gen", "src"])`.
5. **Loops (for-of)** over `const base of [ownerDir, path.join(ownerDir, "src")]`:
   1. **If** `!fs.existsSync(base)`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1282`).
   2. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const item of fs.readdirSync(base, { withFileTypes: true })`:
         1. **If** `item.isDirectory() && !SKIP_DIRS.has(item.name) && !item.name.startsWith(".")`:
            1. Calls `localPkgs.add(item.name)`.
      **On failure** (`any exception`): handles via `undefined`.
6. Returns `{ ownMachines, localPkgs: [...localPkgs] }`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1270-L1292`, status: explained)</summary>

- Raw return type: `{ ownMachines: string[]; localPkgs: string[]; }`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1270-1292` (offsets `58050..58920`, hash `c6e767d044b7`)

</details>

### `lintPythonOwner` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PolyglotLintResult>`

**Execution sequence:**
1. Stores as `files`: Calls `walkFiles(ownerDir, ".py")`.
2. **If** `files.length === 0`:
   1. Returns result of: Calls `summarize("python", [])`.
3. Sets `pyBin` to `resolveVenvPython(ownerDir) ?? onPath("python3") ?? onPath("python")`.
4. **If** `!pyBin`:
   1. Returns result of: Calls `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: "python3 is…`.
5. Stores as `{ ownMachines, localPkgs }`: Calls `collectPythonOwnerContext(ownerDir)`.
6. Sets `output` to `new Promise<{ code: number; stdout: string; stderr: string }>((resolve, reject) => …`.
7. **If** `output.code !== 0`:
   1. Returns result of: Calls `summarize("python", [{ rule: "python/runtime", file: ".", line: 1, message: `Python AST…`.
8. Stores as `parsed`: Calls `JSON.parse(output.stdout)`.
9. Returns result of: Calls `summarize("python", parsed)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1294-L1331`, status: explained)</summary>

- Raw return type: `Promise<PolyglotLintResult>`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1294-1331` (offsets `58922..60483`, hash `45ee8afae368`)

</details>

### `matchRustRawString` (function)

- **Inputs:** `text: string`, `idx: number`
- **Contract (declared/inferred):** Returns `{ hashes: number; quoteIdx: number; } | undefined`

**Execution sequence:**
1. **If** `text[idx] !== "r"`:
   1. Returns `undefined`.
2. Sets `j` to `idx + 1`.
3. **Loops (while)** over `j < text.length && text[j] === "#"`:
   1. Mutates state: j += 1.
4. **If** `text[j] === '"'`:
   1. Returns `{ hashes: j - idx - 1, quoteIdx: j }`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1339-L1345`, status: explained)</summary>

- Raw return type: `{ hashes: number; quoteIdx: number; } | undefined`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1339-1345` (offsets `60619..60930`, hash `77dd3b88571a`)

</details>

### `tokenizeRust` (function)

- **Inputs:** `source: string`
- **Contract (declared/inferred):** Returns `RustToken[]`

**Execution sequence:**
1. Sets `tokens` to `[]`.
2. Sets `line` to `1`.
3. Sets `i` to `0`.
4. **Loops (while)** over `i < source.length`:
   1. Sets `ch` to `source[i]`.
   2. Sets `next` to `source[i + 1]`.
   3. **If** `ch === "\n"`:
      1. Mutates state: line += 1.
      2. Mutates state: i += 1.
      3. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1359`).
   4. **If** `ch === " " || ch === "\t" || ch === "\r"`:
      1. Mutates state: i += 1.
      2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1363`).
   5. **If** `ch === "/" && next === "/"`:
      1. Sets `startLine` to `line`.
      2. Sets `start` to `i`.
      3. **Loops (while)** over `i < source.length && source[i] !== "\n"`:
         1. Mutates state: i += 1.
      4. Calls `tokens.push({ kind: "comment", text: source.slice(start, i), line: startLine })`.
      5. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1371`).
   6. **If** `ch === "/" && next === "*"`:
      1. Sets `startLine` to `line`.
      2. Sets `start` to `i`.
      3. Sets `depth` to `1`.
      4. Mutates state: i += 2.
      5. **Loops (while)** over `i < source.length && depth > 0`:
         1. **If** `source[i] === "\n"`:
            1. Mutates state: line += 1.
         2. **If** `source[i] === "/" && source[i + 1] === "*"`:
            1. Mutates state: depth += 1.
            2. Mutates state: i += 2.
            **Otherwise:**
               1. **If** `source[i] === "*" && source[i + 1] === "/"`:
                  1. Mutates state: depth -= 1.
                  2. Mutates state: i += 2.
                  **Otherwise:**
                     1. Mutates state: i += 1.
      6. Calls `tokens.push({ kind: "comment", text: source.slice(start, i), line: startLine })`.
      7. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1392`).
   7. **If** `(ch === "r" || ((ch === "b" || ch === "c") && next === "r")) && (ch === "r" ? m…`:
      1. Sets `rawStart` to `ch === "r" ? matchRustRawString(source, i)! : matchRustRawString(source, i + 1)!`.
      2. Sets `startLine` to `line`.
      3. Sets `start` to `i`.
      4. Mutates state: i = rawStart.quoteIdx + 1.
      5. Sets `closing` to ``"${"#".repeat(rawStart.hashes)}``.
      6. **Loops (while)** over `i < source.length`:
         1. **If** `source[i] === "\n"`:
            1. Mutates state: line += 1.
         2. **If** `source.startsWith(closing, i)`:
            1. Mutates state: i += closing.length.
            2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1408`).
         3. Mutates state: i += 1.
      7. Calls `tokens.push({ kind: "string", text: source.slice(start, i), line: startLine })`.
      8. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1413`).
   8. **If** `ch === '"' || ((ch === "b" || ch === "c") && next === '"')`:
      1. Sets `startLine` to `line`.
      2. Sets `start` to `i`.
      3. Mutates state: i += ch === '"' ? 1 : 2.
      4. **Loops (while)** over `i < source.length`:
         1. **If** `source[i] === "\n"`:
            1. Mutates state: line += 1.
         2. **If** `source[i] === "\\"`:
            1. Mutates state: i += 2.
            2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1424`).
         3. **If** `source[i] === '"'`:
            1. Mutates state: i += 1.
            2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1428`).
         4. Mutates state: i += 1.
      5. Calls `tokens.push({ kind: "string", text: source.slice(start, i), line: startLine })`.
      6. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1433`).
   9. **If** `ch === "'" || (ch === "b" && next === "'")`:
      1. Sets `qIdx` to `ch === "'" ? i : i + 1`.
      2. Sets `startLine` to `line`.
      3. Sets `endIdx` to `-1`.
      4. **If** `source[qIdx + 1] === "\\"`:
         1. Sets `k` to `qIdx + 2`.
         2. **If** `source[k] === "u" && source[k + 1] === "{"`:
            1. Stores as `close`: Calls `source.indexOf("}", k + 2)`.
            2. **If** `close > 0 && source[close + 1] === "'"`:
               1. Mutates state: endIdx = close + 1.
            **Otherwise:**
               1. **If** `source[k] === "x" && source[k + 3] === "'"`:
                  1. Mutates state: endIdx = k + 3.
                  **Otherwise:**
                     1. **If** `source[k + 1] === "'"`:
                        1. Mutates state: endIdx = k + 1.
         **Otherwise:**
            1. **If** `source[qIdx + 1] && source[qIdx + 1] !== "'" && source[qIdx + 1] !== "\n" && so…`:
               1. Mutates state: endIdx = qIdx + 2.
      5. **If** `endIdx > 0`:
         1. Calls `tokens.push({ kind: "string", text: source.slice(i, endIdx + 1), line: startLine })`.
         2. Mutates state: i = endIdx + 1.
         3. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1456`).
   10. **If** `/[A-Za-z_]/.test(ch)`:
      1. Sets `startLine` to `line`.
      2. Sets `start` to `i`.
      3. **Loops (while)** over `i < source.length && /[A-Za-z0-9_]/.test(source[i]!)`:
         1. Mutates state: i += 1.
      4. Calls `tokens.push({ kind: "ident", text: source.slice(start, i), line: startLine })`.
      5. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1465`).
   11. **If** `ch === ":" && next === ":"`:
      1. Calls `tokens.push({ kind: "punct", text: "::", line })`.
      2. Mutates state: i += 2.
      3. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1471`).
   12. **If** `ch === "-" && next === ">"`:
      1. Calls `tokens.push({ kind: "punct", text: "->", line })`.
      2. Mutates state: i += 2.
      3. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1476`).
   13. Calls `tokens.push({ kind: "punct", text: ch, line })`.
   14. Mutates state: i += 1.
5. Returns `tokens`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1347-L1484`, status: explained)</summary>

- Raw return type: `RustToken[]`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1347-1484` (offsets `60932..64927`, hash `015228ef7afa`)

</details>

### `findBalancedEnd` (function)

- **Inputs:** `code: readonly RustToken[]`, `openIdx: number`, `openChar: string`, `closeChar: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = openIdx; i < code.length; i += 1`:
   1. Sets `t` to `code[i]!.text`.
   2. **If** `t === openChar`:
      1. Mutates state: depth += 1.
      **Otherwise:**
         1. **If** `t === closeChar`:
            1. Mutates state: depth -= 1.
            2. **If** `depth === 0`:
               1. Returns `i`.
3. Returns `code.length - 1`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1486-L1497`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1486-1497` (offsets `64929..65299`, hash `5f794d9d2283`)

</details>

### `parseRustLetBinding` (function)

- **Inputs:** `code: readonly RustToken[]`, `letIdx: number`, `limit: number`
- **Contract (declared/inferred):** Returns `{ varName: string; eqIdx: number; } | undefined`

**Execution sequence:**
1. Sets `varName` to `undefined`.
2. **Loops (for)** over `let k = letIdx + 1; k < limit; k += 1`:
   1. Sets `t` to `code[k]`.
   2. **If** `t.text === "="`:
      1. Returns `varName ? { varName, eqIdx: k } : undefined`.
   3. **If** `t.text === ";"`:
      1. Returns `undefined`.
   4. **If** `!varName && t.kind === "ident" && t.text !== "mut"`:
      1. Mutates state: varName = t.text.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1499-L1508`, status: explained)</summary>

- Raw return type: `{ varName: string; eqIdx: number; } | undefined`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1499-1508` (offsets `65301..65767`, hash `ae4f04e820d4`)

</details>

### `findRustStatementEnd` (function)

- **Inputs:** `code: readonly RustToken[]`, `startIdx: number`, `limit: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `semi` to `startIdx`.
2. Sets `depth` to `0`.
3. **Loops (while)** over `semi < limit`:
   1. Sets `t` to `code[semi]!.text`.
   2. **If** `t === "(" || t === "{" || t === "["`:
      1. Mutates state: depth += 1.
      **Otherwise:**
         1. **If** `t === ")" || t === "}" || t === "]"`:
            1. Mutates state: depth -= 1.
            **Otherwise:**
               1. **If** `t === ";" && depth === 0`:
                  1. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1517`).
   3. Mutates state: semi += 1.
4. Returns `semi`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1510-L1521`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1510-1521` (offsets `65769..66167`, hash `87526a61eff5`)

</details>

### `commentLinesByLine` (function)

- **Inputs:** `tokens: readonly RustToken[]`
- **Contract (declared/inferred):** Returns `Map<number, string[]>`

**Execution sequence:**
1. Sets `map` to `new Map<number, string[]>()`.
2. **Loops (for-of)** over `const tok of tokens`:
   1. **If** `tok.kind !== "comment"`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1548`).
   2. Sets `list` to `map.get(tok.line) ?? []`.
   3. Calls `list.push(tok.text)`.
   4. Mutates state: Stores `tok.line` → `list` in `map`.
3. Returns `map`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1545-L1554`, status: explained)</summary>

- Raw return type: `Map<number, string[]>`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1545-1554` (offsets `67890..68203`, hash `1c8aad06f692`)

</details>

### `hasLineCommentMatch` (function)

- **Inputs:** `comments: ReadonlyMap<number, string[]>`, `line: number`, `re: RegExp`, `lookback: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for)** over `let delta = 0; delta <= lookback; delta += 1`:
   1. Stores as `list`: Calls `comments.get(line - delta)`.
   2. **If** `list?.some((c) => re.test(c))`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1556-L1562`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1556-1562` (offsets `68205..68499`, hash `289c2ba068c2`)

</details>

### `hasForbidUnsafeCode` (function)

- **Inputs:** `code: readonly RustToken[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i + 5 < code.length; i += 1`:
   1. **If** `code[i]!.text === "#" && code[i + 1]!.text === "!" && code[i + 2]!.text === "["…`:
      1. Stores as `end`: Calls `findBalancedEnd(code, i + 4, "(", ")")`.
      2. **Loops (for)** over `let k = i + 5; k < end; k += 1`:
         1. **If** `code[k]!.text === "unsafe_code"`:
            1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1564-L1580`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1564-1580` (offsets `68501..69004`, hash `1b5d6f7145a5`)

</details>

### `checkRustAttributes` (function)

- **Inputs:** `code: readonly RustToken[]`, `comments: ReadonlyMap<number, string[]>`, `rel: string`, `isSrc: boolean`, `isTests: boolean`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i + 2 < code.length; i += 1`:
   1. **If** `code[i]!.text !== "#"`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1591`).
   2. Sets `isInner` to `code[i + 1]!.text === "!"`.
   3. Sets `bracketIdx` to `isInner ? i + 2 : i + 1`.
   4. **If** `code[bracketIdx]?.text !== "["`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1594`).
   5. Stores as `bracketEnd`: Calls `findBalancedEnd(code, bracketIdx, "[", "]")`.
   6. Sets `attrName` to `code[bracketIdx + 1]?.text`.
   7. Sets `line` to `code[i]!.line`.
   8. **If** `attrName === "ignore"`:
      1. Calls `issues.push({ rule: "rust/test-hygiene", file: rel, line, message: "#[ignore] skipped t…`.
      2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1606`).
   9. **If** `attrName === "automock"`:
      1. Calls `issues.push({ rule: "rust/test-hygiene", file: rel, line, message: "mockall #[automock]…`.
      2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1615`).
   10. **If** `attrName !== "allow" && attrName !== "expect"`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1617`).
   11. Stores as `joined`: Calls `code.slice(bracketIdx + 2, bracketEnd).map((t) => t.text).join("")`.
   12. **If** `isSrc && /\bunsafe_code\b/.test(joined)`:
      1. Calls `issues.push({ rule: "rust/unsafe", file: rel, line, message: `#[${attrName}(unsafe_code…`.
   13. **If** `RUST_FORBIDDEN_ALLOW_LINTS.test(joined)`:
      1. Calls `issues.push({ rule: "rust/hygiene", file: rel, line, message: `#[${attrName}(...)] on w…`.
   14. **If** `!isTests && RUST_REASONED_ALLOW_LINTS.test(joined)`:
      1. Stores as `hasAttrReason`: Calls `/\breason\s*=/.test(joined)`.
      2. **If** `!hasAttrReason && !hasLineCommentMatch(comments, line, RUST_ALLOW_REASON_RE)`:
         1. Calls `issues.push({ rule: "rust/hygiene", file: rel, line, message: `#[${attrName}(...)] requ…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1582-L1648`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1582-1648` (offsets `69006..71106`, hash `52c80737a395`)

</details>

### `checkRustEgressFnBody` (function)

- **Inputs:** `code: readonly RustToken[]`, `bodyStart: number`, `bodyEnd: number`, `isPubFn: boolean`, `hasLogImport: boolean`, `rel: string`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `releasedVars` to `new Set<string>()`.
2. Sets `sliceUsesReleased` to `(from: number, to: number): boolean => { for (let k = from; k <= to; k += 1) { cons…`.
3. **Loops (for)** over `let i = bodyStart + 1; i < bodyEnd; i += 1`:
   1. Sets `tok` to `code[i]`.
   2. **If** `tok.text === "let"`:
      1. Stores as `binding`: Calls `parseRustLetBinding(code, i, bodyEnd)`.
      2. **If** `binding`:
         1. Stores as `semi`: Calls `findRustStatementEnd(code, binding.eqIdx + 1, bodyEnd)`.
         2. **If** `sliceUsesReleased(binding.eqIdx + 1, semi - 1)`:
            1. Calls `releasedVars.add(binding.varName)`.
   3. **If** `tok.kind === "ident" && code[i + 1]?.text === "!" && (code[i + 2]?.text === "("…`:
      1. Sets `openChar` to `code[i + 2]!.text`.
      2. Sets `closeChar` to `openChar === "(" ? ")" : openChar === "[" ? "]" : "}"`.
      3. Stores as `end`: Calls `findBalancedEnd(code, i + 2, openChar, closeChar)`.
      4. Sets `isQualifiedLog` to `RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text === "::" && (code[i - 2]?.te…`.
      5. Sets `isUnqualifiedLog` to `hasLogImport && RUST_TRACING_MACROS.has(tok.text) && code[i - 1]?.text !== "::"`.
      6. **If** `(RUST_FORBIDDEN_EGRESS_MACROS.has(tok.text) || isQualifiedLog || isUnqualifiedL…`:
         1. Calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: `declassified…`.
   4. **If** `tok.text === "Err" && code[i + 1]?.text === "("`:
      1. Stores as `end`: Calls `findBalancedEnd(code, i + 1, "(", ")")`.
      2. **If** `sliceUsesReleased(i + 2, end - 1)`:
         1. Calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: "declassified…`.
   5. **If** `tok.text === "serde_json" && code[i + 1]?.text === "::" && code[i + 2]?.kind ==…`:
      1. Stores as `end`: Calls `findBalancedEnd(code, i + 3, "(", ")")`.
      2. **If** `sliceUsesReleased(i + 4, end - 1)`:
         1. Calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: `declassified…`.
   6. **If** `isPubFn && tok.text === "return"`:
      1. Stores as `semi`: Calls `findRustStatementEnd(code, i + 1, bodyEnd)`.
      2. **If** `sliceUsesReleased(i + 1, semi - 1)`:
         1. Calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: "declassified…`.
4. **If** `isPubFn`:
   1. Sets `tailStart` to `bodyEnd - 1`.
   2. Sets `depth` to `0`.
   3. **Loops (while)** over `tailStart > bodyStart`:
      1. Sets `t` to `code[tailStart]!.text`.
      2. **If** `t === ")" || t === "}" || t === "]"`:
         1. Mutates state: depth += 1.
         **Otherwise:**
            1. **If** `t === "(" || t === "{" || t === "["`:
               1. Mutates state: depth -= 1.
               **Otherwise:**
                  1. **If** `t === ";" && depth === 0`:
                     1. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1748`).
      3. Mutates state: tailStart -= 1.
   4. Sets `exprStart` to `tailStart + 1`.
   5. Sets `exprEnd` to `bodyEnd - 1`.
   6. **If** `exprStart <= exprEnd && code[exprEnd]?.text !== ";" && code[exprStart]?.text !=…`:
      1. Calls `issues.push({ rule: "machine/egress", file: rel, line: code[exprStart]!.line, message: …`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1650-L1762`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1650-1762` (offsets `71108..75158`, hash `7e6701a30af1`)

</details>

### `checkRustRequests` (function)

- **Inputs:** `code: readonly RustToken[]`, `rel: string`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `tainted` to `new Set<string>()`.
2. **Loops (for)** over `let i = 0; i < code.length; i += 1`:
   1. Sets `tok` to `code[i]`.
   2. **If** `tok.kind === "ident" && RUST_REQ_EXTRACTORS.has(tok.text) && code[i + 1]?.text …`:
      1. Calls `tainted.add(code[i + 2]!.text)`.
   3. **If** `tok.text === "let"`:
      1. Stores as `binding`: Calls `parseRustLetBinding(code, i, code.length)`.
      2. **If** `binding`:
         1. Sets `semi` to `binding.eqIdx + 1`.
         2. **Loops (while)** over `semi < code.length && code[semi]!.text !== ";"`:
            1. Mutates state: semi += 1.
         3. **Loops (for)** over `let k = binding.eqIdx + 1; k < semi; k += 1`:
            1. Sets `id` to `code[k]!.text`.
            2. **If** `RUST_REQ_EXTRACTORS.has(id) || RUST_REQ_IDENTS.has(id) || tainted.has(id)`:
               1. Calls `tainted.add(binding.varName)`.
               2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1780`).
   4. **If** `tok.text === "parse_sender" && code[i + 1]?.text === "("`:
      1. Stores as `end`: Calls `findBalancedEnd(code, i + 1, "(", ")")`.
      2. **Loops (for)** over `let k = i + 2; k < end; k += 1`:
         1. Sets `cur` to `code[k]`.
         2. **If** `cur.kind !== "ident"`:
            1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1789`).
         3. Stores as `isExtractor`: Calls `RUST_REQ_EXTRACTORS.has(cur.text)`.
         4. Sets `isReqDot` to `(cur.text === "req" || cur.text === "request") && code[k + 1]?.text === "."`.
         5. Sets `isReqIdent` to `RUST_REQ_IDENTS.has(cur.text) && code[k - 1]?.text !== "."`.
         6. Sets `isTaintedVar` to `tainted.has(cur.text) && code[k - 1]?.text !== "."`.
         7. **If** `isExtractor || isReqDot || isReqIdent || isTaintedVar`:
            1. Calls `issues.push({ rule: "machine/requests", file: rel, line: tok.line, message: "parse_send…`.
            2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1801`).

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1764-L1806`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1764-1806` (offsets `75160..76986`, hash `717fa708ffde`)

</details>

### `checkRustEnvAndSqlAndTimers` (function)

- **Inputs:** `code: readonly RustToken[]`, `comments: ReadonlyMap<number, string[]>`, `rel: string`, `lang: "rust" | "solana"`, `isBin: boolean`, `cfgTestRanges: readonly [number, number][]`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `inCfgTest` to `(idx: number) => cfgTestRanges.some(([s, e]) => idx >= s && idx <= e)`.
2. Sets `dynamicSqlVars` to `new Set<string>()`.
3. **Loops (for)** over `let i = 0; i < code.length; i += 1`:
   1. **If** `inCfgTest(i)`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1821`).
   2. Sets `tok` to `code[i]`.
   3. **If** `tok.text === "let"`:
      1. Stores as `binding`: Calls `parseRustLetBinding(code, i, code.length)`.
      2. **If** `binding`:
         1. Stores as `semi`: Calls `findRustStatementEnd(code, binding.eqIdx + 1, code.length)`.
         2. **Loops (for)** over `let k = binding.eqIdx + 1; k < semi; k += 1`:
            1. **If** `code[k]!.text === "format" && code[k + 1]?.text === "!" && code[k + 2]?.text ==…`:
               1. Stores as `fmtEnd`: Calls `findBalancedEnd(code, k + 2, "(", ")")`.
               2. **If** `code.slice(k + 3, fmtEnd).some((t) => t.kind === "string" && SQL_KEYWORD_RE.tes…`:
                  1. Calls `dynamicSqlVars.add(binding.varName)`.
   4. **If** `tok.text === "var" && code[i - 1]?.text === "::" && code[i - 2]?.text === "env"…`:
      1. Stores as `argEnd`: Calls `findBalancedEnd(code, i + 1, "(", ")")`.
      2. Sets `keyTok` to `code[i + 2]`.
      3. **If** `keyTok?.kind === "string" && SECRET_ENV_KEY_RE.test(keyTok.text)`:
         1. Stores as `semi`: Calls `findRustStatementEnd(code, argEnd + 1, code.length)`.
         2. **Loops (for)** over `let k = argEnd + 1; k < semi; k += 1`:
            1. **If** `code[k]!.text === "." && (code[k + 1]?.text === "unwrap_or" || code[k + 1]?.tex…`:
               1. Stores as `fbEnd`: Calls `findBalancedEnd(code, k + 2, "(", ")")`.
               2. Stores as `hasNonEmptyLit`: Calls `code.slice(k + 3, fbEnd).some((t) => t.kind === "string" && t.text.length > 2)`.
               3. **If** `hasNonEmptyLit`:
                  1. Calls `issues.push({ rule: "rust/secrets", file: rel, line: tok.line, message: "hardcoded fall…`.
               4. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1856`).
   5. **If** `RUST_SQL_FUNCS.has(tok.text) && code[i + 1]?.text === "("`:
      1. Stores as `end`: Calls `findBalancedEnd(code, i + 1, "(", ")")`.
      2. Stores as `argSlice`: Calls `code.slice(i + 2, end)`.
      3. Stores as `hasFormatSql`: Calls `argSlice.some((t, idx) => t.text === "format" && argSlice[idx + 1]?.text === "!" && arg…`.
      4. Stores as `hasDynamicVar`: Calls `argSlice.some((t) => t.kind === "ident" && dynamicSqlVars.has(t.text))`.
      5. **If** `hasFormatSql || hasDynamicVar`:
         1. Calls `issues.push({ rule: "rust/sql-injection", file: rel, line: tok.line, message: `dynamic …`.
   6. **If** `!isBin && tok.text === "sleep" && code[i + 1]?.text === "(" && code[i - 1]?.tex…`:
      1. Sets `prev2` to `code[i - 2]?.text`.
      2. **If** `prev2 === "thread"`:
         1. Calls `issues.push({ rule: "rust/no-timers", file: rel, line: tok.line, message: "std::thread:…`.
         **Otherwise:**
            1. **If** `prev2 === "time" && code[i - 3]?.text === "::" && code[i - 4]?.text === "tokio"`:
               1. Stores as `end`: Calls `findBalancedEnd(code, i + 1, "(", ")")`.
               2. Stores as `argsText`: Calls `code.slice(i + 2, end).map((t) => t.text).join("")`.
               3. Stores as `isZero`: Calls `/ZERO|from_(?:millis|secs|micros|nanos)\(0\)/.test(argsText)`.
               4. **If** `!isZero`:
                  1. Calls `issues.push({ rule: "rust/no-timers", file: rel, line: tok.line, message: "tokio::time:…`.
   7. **If** `lang === "solana"`:
      1. **If** `(tok.text === "AccountInfo" || tok.text === "UncheckedAccount") && code[i - 1]?…`:
         1. **If** `!hasLineCommentMatch(comments, tok.line, /\/\/\/\s*CHECK\s*:/, 3)`:
            1. Calls `issues.push({ rule: "solana/account-check", file: rel, line: tok.line, message: `${tok.…`.
      2. **If** `SOLANA_UNCHECKED_MATH.has(tok.text) && code[i - 1]?.text === "." && code[i + 1]…`:
         1. **If** `!hasLineCommentMatch(comments, tok.line, /--\s*\S|@audit\b/)`:
            1. Calls `issues.push({ rule: "solana/unchecked-math", file: rel, line: tok.line, message: `${tok…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1808-L1928`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1808-1928` (offsets `76988..81845`, hash `457e2fd3c04b`)

</details>

### `findRustCfgTestRanges` (function)

- **Inputs:** `code: readonly RustToken[]`
- **Contract (declared/inferred):** Returns `[number, number][]`

**Execution sequence:**
1. Sets `ranges` to `[]`.
2. **Loops (for)** over `let i = 0; i + 5 < code.length; i += 1`:
   1. **If** `code[i]!.text === "#" && code[i + 1]?.text === "[" && code[i + 2]?.text === "cf…`:
      1. Stores as `attrEnd`: Calls `findBalancedEnd(code, i + 1, "[", "]")`.
      2. Stores as `joined`: Calls `code.slice(i + 4, attrEnd).map((t) => t.text).join("")`.
      3. **If** `!/\btest\b/.test(joined)`:
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1936`).
      4. **Loops (for)** over `let k = attrEnd + 1; k < code.length; k += 1`:
         1. **If** `code[k]!.text === "{"`:
            1. Stores as `end`: Calls `findBalancedEnd(code, k, "{", "}")`.
            2. Calls `ranges.push([k, end])`.
            3. Mutates state: i = end.
            4. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1942`).
         2. **If** `code[k]!.text === ";"`:
            1. **[Opaque expression]** `break;` (`lint-polyglot.ts:L1944`).
3. Returns `ranges`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1930-L1949`, status: explained)</summary>

- Raw return type: `[number, number][]`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1930-1949` (offsets `81847..82636`, hash `4f1c64b04ba8`)

</details>

### `isGeneratedRustCrate` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith("_gen") || name.endsWith("_machine")`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1951-L1953`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1951-1953` (offsets `82638..82755`, hash `9a4bdc159a98`)

</details>

### `lintRustFile` (function)

- **Inputs:** `rel: string`, `source: string`, `lang: "rust" | "solana"`, `ownCrates: ReadonlySet<string>`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `allTokens`: Calls `tokenizeRust(source)`.
2. Stores as `comments`: Calls `commentLinesByLine(allTokens)`.
3. Stores as `code`: Calls `allTokens.filter((t) => t.kind !== "comment")`.
4. Stores as `isSrc`: Calls `RUST_SRC_FILE_RE.test(rel)`.
5. Stores as `isBin`: Calls `RUST_BIN_FILE_RE.test(rel)`.
6. Stores as `isTests`: Calls `RUST_TEST_FILE_RE.test(rel)`.
7. Stores as `isCrateRoot`: Calls `RUST_CRATE_ROOT_RE.test(rel)`.
8. Stores as `isAuth`: Calls `RUST_AUTH_FILE_RE.test(rel)`.
9. Stores as `isEgress`: Calls `RUST_EGRESS_FILE_RE.test(rel)`.
10. Stores as `cfgTestRanges`: Calls `findRustCfgTestRanges(code)`.
11. Sets `inCfgTest` to `(idx: number) => cfgTestRanges.some(([s, e]) => idx >= s && idx <= e)`.
12. **If** `isCrateRoot && !hasForbidUnsafeCode(code)`:
   1. Calls `issues.push({ rule: "rust/unsafe", file: rel, line: 1, message: "crate root must declar…`.
13. **Loops (for-of)** over `const tok of allTokens`:
   1. **If** `tok.kind !== "comment"`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L1984`).
   2. **If** `WARN_COMMENT_RE.test(tok.text)`:
      1. Calls `issues.push({ rule: "rust/hygiene", file: rel, line: tok.line, message: "TODO/FIXME/LEG…`.
      **Otherwise:**
         1. **If** `!RUST_ALLOWED_COMMENT_RE.test(tok.text)`:
            1. Calls `issues.push({ rule: "rust/comments", file: rel, line: tok.line, message: "stray comment…`.
14. Calls `checkRustAttributes(code, comments, rel, isSrc, isTests, issues)`.
15. Sets `localModules` to `new Set<string>()`.
16. Sets `hasLogImport` to `false`.
17. **Loops (for)** over `let i = 0; i + 1 < code.length; i += 1`:
   1. **If** `code[i]!.text === "mod" && code[i + 1]?.kind === "ident"`:
      1. Calls `localModules.add(code[i + 1]!.text)`.
   2. **If** `code[i]!.text === "use" && code[i + 1]?.kind === "ident"`:
      1. Sets `rootIdent` to `code[i + 1]!.text`.
      2. **If** `rootIdent === "tracing" || rootIdent === "log"`:
         1. Mutates state: hasLogImport = true.
      3. **If** `rootIdent === "mockall" || rootIdent === "insta"`:
         1. Calls `issues.push({ rule: "rust/test-hygiene", file: rel, line: code[i]!.line, message: `'${r…`.
      4. **If** `rootIdent === "crate" || rootIdent === "self" || rootIdent === "super" || ownCr…`:
         1. **Loops (for)** over `let k = i + 2; k < code.length && code[k]!.t…; k += 1`:
            1. **If** `code[k]!.kind === "ident" && isGeneratedRustCrate(code[k]!.text)`:
               1. Calls `localModules.add(code[k]!.text)`.
18. **Loops (for)** over `let i = 0; i < code.length; i += 1`:
   1. Sets `tok` to `code[i]`.
   2. **If** `isSrc`:
      1. **If** `tok.text === "unsafe" && ["{", "fn", "impl", "trait"].includes(code[i + 1]?.tex…`:
         1. Calls `issues.push({ rule: "rust/unsafe", file: rel, line: tok.line, message: `unsafe ${code[i…`.
      2. **If** `tok.text === "transmute" && ((code[i - 1]?.text === "::" && code[i - 2]?.text =…`:
         1. Calls `issues.push({ rule: "rust/unsafe", file: rel, line: tok.line, message: "std::mem::trans…`.
      3. **If** `(tok.text === "todo" || tok.text === "unimplemented" || tok.text === "dbg") && …`:
         1. Calls `issues.push({ rule: "rust/hygiene", file: rel, line: tok.line, message: `${tok.text}!()…`.
   3. **If** `(tok.text === "mock" || tok.text === "assert_snapshot" || tok.text === "assert_…`:
      1. Calls `issues.push({ rule: "rust/test-hygiene", file: rel, line: tok.line, message: `${tok.tex…`.
   4. **If** `!isTests && !isAuth && !inCfgTest(i) && tok.text === "authenticated" && code[i …`:
      1. Calls `issues.push({ rule: "machine/senders", file: rel, line: tok.line, message: "authenticat…`.
   5. **If** `!isEgress && tok.kind === "ident" && RUST_DECLASSIFY_RE.test(tok.text) && code[…`:
      1. Calls `issues.push({ rule: "machine/egress", file: rel, line: tok.line, message: `${tok.text}(…`.
   6. **If** `(tok.text === "use" || (tok.text === "extern" && code[i + 1]?.text === "crate")…`:
      1. Sets `crateIdx` to `tok.text === "use" ? i + 1 : i + 2`.
      2. Sets `crateTok` to `code[crateIdx]`.
      3. **If** `crateTok?.kind === "ident" && isGeneratedRustCrate(crateTok.text) && !ownCrates…`:
         1. Calls `issues.push({ rule: "machine/own", file: rel, line: crateTok.line, message: `cannot imp…`.
      **Otherwise:**
         1. **If** `tok.kind === "ident" && isGeneratedRustCrate(tok.text) && code[i + 1]?.text ===…`:
            1. Calls `issues.push({ rule: "machine/own", file: rel, line: tok.line, message: `cannot import a…`.
   7. **If** `tok.text === "fn" && code[i + 1]?.kind === "ident"`:
      1. Sets `isPubFn` to `false`.
      2. **Loops (for)** over `let back = i - 1; back >= Math.max(0, i - 6); back -= 1`:
         1. Sets `prev` to `code[back]!.text`.
         2. **If** `prev === "pub"`:
            1. Mutates state: isPubFn = true.
            2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2125`).
         3. **If** `prev === ";" || prev === "}" || prev === "{"`:
            1. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2126`).
      3. Sets `braceIdx` to `-1`.
      4. **Loops (for)** over `let k = i + 2; k < code.length; k += 1`:
         1. **If** `code[k]!.text === "{"`:
            1. Mutates state: braceIdx = k.
            2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2130`).
         2. **If** `code[k]!.text === ";"`:
            1. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2131`).
      5. **If** `braceIdx > 0`:
         1. Stores as `bodyEnd`: Calls `findBalancedEnd(code, braceIdx, "{", "}")`.
         2. **If** `isEgress`:
            1. Calls `checkRustEgressFnBody(code, braceIdx, bodyEnd, isPubFn, hasLogImport, rel, issues)`.
         3. **If** `isSrc && !inCfgTest(i)`:
            1. Sets `codeLineSet` to `new Set<number>()`.
            2. **Loops (for)** over `let k = i; k <= bodyEnd; k += 1`:
               1. Calls `codeLineSet.add(code[k]!.line)`.
            3. **If** `codeLineSet.size > MAX_FUNCTION_LINES`:
               1. Calls `issues.push({ rule: "rust/max-lines", file: rel, line: tok.line, message: `function '${…`.
19. **If** `isSrc`:
   1. Calls `checkRustEnvAndSqlAndTimers(code, comments, rel, lang, isBin, cfgTestRanges, issues)`.
20. Calls `checkRustRequests(code, rel, issues)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L1955-L2158`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:1955-2158` (offsets `82757..89889`, hash `507c2c9c39d5`)

</details>

### `collectRustWorkspaceCrates` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `{ ownCrates: Set<string>; manifests: string[]; }`

**Execution sequence:**
1. Sets `ownCrates` to `new Set<string>()`.
2. Sets `manifests` to `[]`.
3. Sets `tryAddManifest` to `(relPath: string) => { const abs = path.join(ownerDir, relPath); if (!fs.existsSync…`.
4. Calls `tryAddManifest("Cargo.toml")`.
5. Calls `tryAddManifest("gen/Cargo.toml")`.
6. **Loops (for-of)** over `const memberRel of discoverCargoWorkspaceMembers(ownerDir)`:
   1. Calls `tryAddManifest(memberRel === "." ? "Cargo.toml" : `${memberRel}/Cargo.toml`)`.
7. Stores as `genRoot`: Calls `path.resolve(ownerDir, "gen")`.
8. **Loops (for-of)** over `const relManifest of [...new Set(manifests)]`:
   1. **If** `relManifest.startsWith("gen/") || relManifest === "gen/Cargo.toml"`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2178`).
   2. Stores as `absManifest`: Calls `path.join(ownerDir, relManifest)`.
   3. Stores as `manifestDir`: Calls `path.dirname(absManifest)`.
   4. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(absManifest, "utf8")`.
      2. **Loops (for-of)** over `const m of text.matchAll(/^([A-Za-z0-9_-]+)\s*=\s*\{[^}\n]*\…`:
         1. Stores as `depCrate`: Calls `m[1]!.replaceAll("-", "_")`.
         2. Stores as `depTarget`: Calls `path.resolve(manifestDir, m[2]!)`.
         3. **If** `depTarget === genRoot`:
            1. Calls `ownCrates.add(depCrate)`.
      **On failure** (`any exception`): handles via `undefined`.
9. Returns `{ ownCrates, manifests: [...new Set(manifests)] }`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2160-L2191`, status: explained)</summary>

- Raw return type: `{ ownCrates: Set<string>; manifests: string[]; }`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2160-2191` (offsets `89891..91275`, hash `79453b748455`)

</details>

### `checkCargoTomlLints` (function)

- **Inputs:** `ownerDir: string`, `manifests: readonly string[]`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `forbiddenClippy` to `new Set(["unwrap_used", "expect_used", "panic", "todo", "unimplemented", "dbg_macro…`.
2. **Loops (for-of)** over `const rel of manifests`:
   1. **If** `rel.startsWith("gen/") || rel === "gen/Cargo.toml"`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2196`).
   2. Sets `text` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: text = fs.readFileSync(path.join(ownerDir, rel), "utf8").
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2198`).
   4. Stores as `lines`: Calls `text.split(/\r?\n/)`.
   5. Sets `section` to `""`.
   6. **Loops (for)** over `let idx = 0; idx < lines.length; idx += 1`:
      1. Stores as `clean`: Calls `lines[idx]!.replace(/#.*$/, "").trim()`.
      2. **If** `!clean`:
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2203`).
      3. Stores as `hdr`: Calls `/^\[([^\]]+)\]$/.exec(clean)`.
      4. **If** `hdr`:
         1. Mutates state: section = hdr[1]!.trim().
         2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2205`).
      5. Sets `isRustLints` to `section === "lints.rust" || section === "workspace.lints.rust"`.
      6. Sets `isClippyLints` to `section === "lints.clippy" || section === "workspace.lints.clippy"`.
      7. **If** `!isRustLints && !isClippyLints`:
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2208`).
      8. Stores as `kv`: Calls `/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/.exec(clean)`.
      9. **If** `!kv`:
         1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2210`).
      10. Sets `key` to `kv[1]`.
      11. Stores as `level`: Calls `(/\blevel\s*=\s*["']?([a-z]+)["']?/i.exec(kv[2]!)?.[1] ?? kv[2]!.replace(/^["']|["']$/g…`.
      12. **If** `isRustLints && key === "unsafe_code" && (level === "allow" || level === "warn")`:
         1. Calls `issues.push({ rule: "rust/unsafe", file: rel, line: idx + 1, message: `[${section}] uns…`.
      13. **If** `isClippyLints && forbiddenClippy.has(key) && (level === "allow" || level === "w…`:
         1. Calls `issues.push({ rule: "rust/hygiene", file: rel, line: idx + 1, message: `[${section}] ${…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2193-L2231`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2193-2231` (offsets `91277..93120`, hash `f1645c63c063`)

</details>

### `auditCargoTomlLints` (exported function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `PolyglotLintIssue[]`

**Execution sequence:**
1. Stores as `{ manifests }`: Calls `collectRustWorkspaceCrates(ownerDir)`.
2. Sets `issues` to `[]`.
3. Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
4. Calls `sortIssues(issues)`.
5. Returns `issues`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2233-L2239`, status: explained)</summary>

- Raw return type: `PolyglotLintIssue[]`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2233-2239` (offsets `93122..93395`, hash `f99850386bad`)

</details>

### `lintRustOwner` (function)

- **Inputs:** `ownerDir: string`, `lang: "rust" | "solana"`
- **Contract (declared/inferred):** Returns `PolyglotLintResult`

**Execution sequence:**
1. Stores as `files`: Calls `walkFiles(ownerDir, ".rs")`.
2. **If** `files.length === 0`:
   1. Returns result of: Calls `summarize(lang, [])`.
3. Stores as `{ ownCrates, manifests }`: Calls `collectRustWorkspaceCrates(ownerDir)`.
4. Sets `issues` to `[]`.
5. Calls `checkCargoTomlLints(ownerDir, manifests, issues)`.
6. **Loops (for-of)** over `const rel of files`:
   1. Stores as `source`: Calls `fs.readFileSync(path.join(ownerDir, rel), "utf8")`.
   2. Calls `lintRustFile(rel, source, lang, ownCrates, issues)`.
7. Calls `sortIssues(issues)`.
8. Returns result of: Calls `summarize(lang, issues)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2241-L2253`, status: explained)</summary>

- Raw return type: `PolyglotLintResult`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2241-2253` (offsets `93397..93966`, hash `d2cf146eb2da`)

</details>

### `tokenizeCStyle` (function)

- **Inputs:** `source: string`
- **Contract (declared/inferred):** Returns `CStyleTokenized`

**Execution sequence:**
1. Stores as `rawLines`: Calls `source.split(/\r?\n/)`.
2. Sets `codeLines` to `[]`.
3. Sets `commentLines` to `new Map<number, string[]>()`.
4. Sets `addComment` to `(lineNo: number, text: string) => { const list = commentLines.get(lineNo) ?? []; li…`.
5. Sets `inBlock` to `false`.
6. Sets `inTriple` to `false`.
7. **Loops (for)** over `let idx = 0; idx < rawLines.length; idx += 1`:
   1. Sets `lineNo` to `idx + 1`.
   2. Sets `raw` to `rawLines[idx]`.
   3. Sets `out` to `""`.
   4. Sets `quote` to `undefined`.
   5. Sets `escaped` to `false`.
   6. Sets `blockStart` to `inBlock ? 0 : -1`.
   7. **Loops (for)** over `let i = 0; i < raw.length; i += 1`:
      1. Sets `ch` to `raw[i]`.
      2. Sets `next` to `raw[i + 1]`.
      3. **If** `inBlock`:
         1. **If** `ch === "*" && next === "/"`:
            1. Calls `addComment(lineNo, raw.slice(blockStart, i + 2))`.
            2. Mutates state: inBlock = false.
            3. Mutates state: blockStart = -1.
            4. Mutates state: i += 1.
            5. Mutates state: out += " ".
         2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2291`).
      4. **If** `inTriple`:
         1. **If** `ch === '"' && next === '"' && raw[i + 2] === '"'`:
            1. Mutates state: inTriple = false.
            2. Mutates state: i += 2.
         2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2298`).
      5. **If** `quote`:
         1. **If** `escaped`:
            1. Mutates state: escaped = false.
            2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2301`).
         2. **If** `ch === "\\"`:
            1. Mutates state: escaped = true.
            2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2302`).
         3. **If** `ch === quote`:
            1. Mutates state: quote = undefined.
         4. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2304`).
      6. **If** `ch === "/" && next === "/"`:
         1. Calls `addComment(lineNo, raw.slice(i))`.
         2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2308`).
      7. **If** `ch === "/" && next === "*"`:
         1. Mutates state: inBlock = true.
         2. Mutates state: blockStart = i.
         3. Mutates state: i += 1.
         4. Mutates state: out += " ".
         5. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2315`).
      8. **If** `ch === '"' && next === '"' && raw[i + 2] === '"'`:
         1. Mutates state: inTriple = true.
         2. Mutates state: i += 2.
         3. Mutates state: out += " ".
         4. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2321`).
      9. **If** `ch === '"' || ch === "'"`:
         1. Mutates state: quote = ch.
         2. Mutates state: out += " ".
         3. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2326`).
      10. Mutates state: out += ch.
   8. **If** `inBlock && blockStart >= 0`:
      1. Calls `addComment(lineNo, raw.slice(blockStart))`.
   9. Calls `codeLines.push(out)`.
8. Returns `{ codeLines, commentLines, rawLines }`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2261-L2336`, status: explained)</summary>

- Raw return type: `CStyleTokenized`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2261-2336` (offsets `94110..96171`, hash `0ca8b1dea1d2`)

</details>

### `checkCStyleFunctionLengths` (function)

- **Inputs:** `codeLines: readonly string[]`, `fnHeaderRe: RegExp`, `rule: string`, `rel: string`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < codeLines.length; i += 1`:
   1. Stores as `m`: Calls `fnHeaderRe.exec(codeLines[i]!)`.
   2. **If** `!m`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2347`).
   3. Sets `fnName` to `m[1] ?? "anonymous"`.
   4. Sets `depth` to `0`.
   5. Sets `opened` to `false`.
   6. Sets `nonEmpty` to `0`.
   7. **Loops (for)** over `let j = i; j < codeLines.length; j += 1`:
      1. Sets `line` to `codeLines[j]`.
      2. **If** `line.trim().length > 0`:
         1. Mutates state: nonEmpty += 1.
      3. **Loops (for-of)** over `const ch of line`:
         1. **If** `ch === "{"`:
            1. Mutates state: depth += 1.
            2. Mutates state: opened = true.
            **Otherwise:**
               1. **If** `ch === "}"`:
                  1. Mutates state: depth -= 1.
      4. **If** `opened && depth <= 0`:
         1. **If** `nonEmpty > MAX_FUNCTION_LINES`:
            1. Calls `issues.push({ rule, file: rel, line: i + 1, message: `function '${fnName}' exceeds ${MA…`.
         2. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2368`).
      5. **If** `!opened && line.includes(";")`:
         1. **[Opaque expression]** `break;` (`lint-polyglot.ts:L2370`).

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2338-L2373`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2338-2373` (offsets `96173..97185`, hash `c5cb9187d8f0`)

</details>

### `checkCStyleComments` (function)

- **Inputs:** `commentLines: ReadonlyMap<number, string[]>`, `rel: string`, `cfg: CStyleCommentRules`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const [lineNo, list] of commentLines`:
   1. **Loops (for-of)** over `const c of list`:
      1. **If** `WARN_COMMENT_RE.test(c)`:
         1. Calls `issues.push({ rule: cfg.warnRule, file: rel, line: lineNo, message: "TODO/FIXME/LEGACY/…`.
         2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2396`).
      2. Stores as `dm`: Calls `cfg.disableRe.exec(c)`.
      3. **If** `dm`:
         1. Sets `directive` to `dm[1]`.
         2. Stores as `rest`: Calls `(dm[2] ?? "").trim()`.
         3. Stores as `beforeReason`: Calls `rest.split("--", 1)[0]!.trim()`.
         4. Stores as `isNativeParenRule`: Calls `Boolean(cfg.allowParenSingleRule && /^\([A-Za-z0-9_-]+\)$/.test(rest))`.
         5. **If** `!/[A-Za-z0-9_-]+/.test(beforeReason)`:
            1. Calls `issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `bare '${directi…`.
            **Otherwise:**
               1. **If** `cfg.forbiddenDisableRe.test(beforeReason)`:
                  1. Calls `issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `disabling safet…`.
                  **Otherwise:**
                     1. **If** `!isNativeParenRule && !REASON_SUFFIX_RE.test(rest)`:
                        1. Calls `issues.push({ rule: cfg.disableRule, file: rel, line: lineNo, message: `'${directive}' …`.
         6. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2411`).
      4. **If** `!cfg.allowedRe.test(c)`:
         1. Calls `issues.push({ rule: cfg.commentRule, file: rel, line: lineNo, message: cfg.strayMessage…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2386-L2418`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2386-2418` (offsets `97489..99050`, hash `d160a10ae2fb`)

</details>

### `collectTypedSecretVars` (function)

- **Inputs:** `codeLines: readonly string[]`, `declRe: RegExp`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `secretVars` to `new Set<string>()`.
2. **Loops (for-of)** over `const line of codeLines`:
   1. Stores as `m`: Calls `declRe.exec(line)`.
   2. **If** `m`:
      1. Calls `secretVars.add(m[1]!)`.
   3. Stores as `p`: Calls `/\b([A-Za-z_]\w*)\s*:\s*Secret\w*/.exec(line)`.
   4. **If** `p`:
      1. Calls `secretVars.add(p[1]!)`.
3. Returns `secretVars`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2420-L2429`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2420-2429` (offsets `99052..99407`, hash `968b03579c7c`)

</details>

### `checkSecretLogLine` (function)

- **Inputs:** `secretVars: ReadonlySet<string>`, `line: string`, `raw: string`, `logRe: RegExp`, `rule: string`, `rel: string`, `lineNo: number`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `secretVars.size === 0 || !logRe.test(line)`:
   1. Returns `void`.
2. **Loops (for-of)** over `const v of secretVars`:
   1. **If** `new RegExp(`\\b${v}\\b`).test(raw)`:
      1. Calls `issues.push({ rule, file: rel, line: lineNo, message: `secret value '${v}' must not be …`.
      2. Returns `void`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2431-L2448`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2431-2448` (offsets `99409..99888`, hash `86f522854343`)

</details>

### `lintSimpleOwner` (function)

- **Inputs:** `ownerDir: string`, `lang: TargetLang`, `ext: string`, `lintFile: (rel: string, source: string, issues: PolyglotL…`
- **Contract (declared/inferred):** Returns `PolyglotLintResult`

**Execution sequence:**
1. Stores as `files`: Calls `walkFiles(ownerDir, ext)`.
2. **If** `files.length === 0`:
   1. Returns result of: Calls `summarize(lang, [])`.
3. Sets `issues` to `[]`.
4. **Loops (for-of)** over `const rel of files`:
   1. Calls `lintFile(rel, fs.readFileSync(path.join(ownerDir, rel), "utf8"), issues)`.
5. Calls `sortIssues(issues)`.
6. Returns result of: Calls `summarize(lang, issues)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2450-L2464`, status: explained)</summary>

- Raw return type: `PolyglotLintResult`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2450-2464` (offsets `99890..100381`, hash `3d09f6d538d4`)

</details>

### `lintSolidityFile` (function)

- **Inputs:** `rel: string`, `source: string`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `{ codeLines, commentLines, rawLines }`: Calls `tokenizeCStyle(source)`.
2. Stores as `isSrc`: Calls `rel.startsWith("src/")`.
3. Stores as `isScript`: Calls `rel.startsWith("script/")`.
4. Calls `checkCStyleComments(commentLines, rel, SOL_COMMENT_RULES, issues)`.
5. **Loops (for)** over `let i = 0; i < codeLines.length; i += 1`:
   1. Sets `lineNo` to `i + 1`.
   2. Sets `line` to `codeLines[i]`.
   3. Sets `raw` to `rawLines[i]`.
   4. **If** `(isSrc || isScript) && (SOL_PRIVKEY_ASSIGN_RE.test(raw) || SOL_VM_PRIVKEY_RE.te…`:
      1. Calls `issues.push({ rule: "solidity/hardcoded-private-key", file: rel, line: lineNo, message:…`.
   5. **If** `!isSrc`:
      1. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2499`).
   6. **If** `/\btx\s*\.\s*origin\b/.test(line)`:
      1. Calls `issues.push({ rule: "solidity/tx-origin", file: rel, line: lineNo, message: "tx.origin …`.
   7. **If** `/\bselfdestruct\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "solidity/selfdestruct", file: rel, line: lineNo, message: "selfdes…`.
   8. **If** `/\bsuicide\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "solidity/suicide", file: rel, line: lineNo, message: "suicide is f…`.
   9. **If** `/\.\s*delegatecall\s*\(/.test(line) && !hasLineCommentMatch(commentLines, lineN…`:
      1. Calls `issues.push({ rule: "solidity/delegatecall", file: rel, line: lineNo, message: "delegat…`.
   10. **If** `/\bassembly\s*(?:"[^"]*"\s*)?\{/.test(line) && !hasLineCommentMatch(commentLine…`:
      1. Calls `issues.push({ rule: "solidity/assembly", file: rel, line: lineNo, message: "inline asse…`.
   11. **If** `/\bunchecked\s*\{/.test(line) && !hasLineCommentMatch(commentLines, lineNo, /@a…`:
      1. Calls `issues.push({ rule: "solidity/unchecked", file: rel, line: lineNo, message: "unchecked …`.
   12. **If** `/\.\s*(?:call|send)\s*(?:\{[^}]*\}\s*)?\(/.test(line)`:
      1. Stores as `checked`: Calls `/\(\s*bool\b[^=]*=|\bbool\s+\w+\s*=|\b(?:require|if|assert)\s*\(/.test(line)`.
      2. **If** `!checked`:
         1. Calls `issues.push({ rule: "solidity/unchecked-call", file: rel, line: lineNo, message: "low-l…`.
6. **If** `isSrc`:
   1. Calls `checkCStyleFunctionLengths(codeLines, /\bfunction\s+([A-Za-z_]\w*)\s*\(/, "solidity/max…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2479-L2565`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2479-2565` (offsets `101237..104172`, hash `4e264fd90c44`)

</details>

### `lintSolidityOwner` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `PolyglotLintResult`

**Execution sequence:**
1. Sets `files` to `[]`.
2. **Loops (for-of)** over `const dirName of ["src", "script", "test"]`:
   1. Stores as `sub`: Calls `path.join(ownerDir, dirName)`.
   2. **If** `fs.existsSync(sub)`:
      1. Calls `walkFiles(sub, ".sol", dirName, files, SOLIDITY_SKIP_DIRS)`.
3. **If** `files.length === 0`:
   1. Returns result of: Calls `summarize("solidity", [])`.
4. Sets `issues` to `[]`.
5. **Loops (for-of)** over `const rel of files`:
   1. Stores as `source`: Calls `fs.readFileSync(path.join(ownerDir, rel), "utf8")`.
   2. Calls `lintSolidityFile(rel, source, issues)`.
6. Calls `sortIssues(issues)`.
7. Returns result of: Calls `summarize("solidity", issues)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2567-L2583`, status: explained)</summary>

- Raw return type: `PolyglotLintResult`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2567-2583` (offsets `104174..104787`, hash `611b993ab1ae`)

</details>

### `lintSwiftFile` (function)

- **Inputs:** `rel: string`, `source: string`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `{ codeLines, commentLines, rawLines }`: Calls `tokenizeCStyle(source)`.
2. Stores as `isTest`: Calls `SWIFT_TEST_FILE_RE.test(rel)`.
3. Calls `checkCStyleComments(commentLines, rel, SWIFT_COMMENT_RULES, issues)`.
4. Stores as `secretVars`: Calls `collectTypedSecretVars(codeLines, /\b(?:let|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)`.
5. **Loops (for)** over `let i = 0; i < codeLines.length; i += 1`:
   1. Sets `lineNo` to `i + 1`.
   2. Sets `line` to `codeLines[i]`.
   3. Sets `raw` to `rawLines[i]`.
   4. **If** `isTest`:
      1. **If** `/\bXCTSkip\s*\(/.test(line)`:
         1. Calls `issues.push({ rule: "swift/test-hygiene", file: rel, line: lineNo, message: "XCTSkip() …`.
      2. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2611`).
   5. **If** `/\b(?:try|as)!(?!\s*=)/.test(line) || /[A-Za-z0-9_\])]!(?!=)/.test(line)`:
      1. Calls `issues.push({ rule: "swift/force-unwrap", file: rel, line: lineNo, message: "force unwr…`.
   6. **If** `/\b(?:fatalError|preconditionFailure|exit)\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "swift/fatal", file: rel, line: lineNo, message: "fatalError()/prec…`.
   7. **If** `/\b(?:Unsafe(?:Mutable)?(?:Raw)?(?:Buffer)?Pointer|unsafeBitCast)\b/.test(line)`:
      1. Calls `issues.push({ rule: "swift/unsafe", file: rel, line: lineNo, message: "unsafe pointer/b…`.
   8. **If** `/\b(?:sleep|usleep|Thread\.sleep|Timer\.scheduledTimer)\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "swift/no-timers", file: rel, line: lineNo, message: "blocking slee…`.
      **Otherwise:**
         1. **If** `/\bTask\.sleep\s*\(([^)]*)\)/.test(line)`:
            1. Sets `arg` to `/\bTask\.sleep\s*\(([^)]*)\)/.exec(line)?.[1] ?? ""`.
            2. **If** `!/^(?:nanoseconds:\s*)?0$/.test(arg.trim())`:
               1. Calls `issues.push({ rule: "swift/no-timers", file: rel, line: lineNo, message: "non-zero Task…`.
   9. **If** `/(?<![A-Za-z0-9_.])\b(?:print|debugPrint|dump)\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "swift/no-print", file: rel, line: lineNo, message: "print()/debugP…`.
   10. **If** `/environment\s*\[\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|API…`:
      1. Calls `issues.push({ rule: "swift/secrets", file: rel, line: lineNo, message: "hardcoded fallb…`.
   11. **If** `/\b(?:execute|query|rawQuery)\s*\([^)]*"[^"]*\b(?:SELECT|INSERT|UPDATE|DELETE)\…`:
      1. Calls `issues.push({ rule: "swift/sql-injection", file: rel, line: lineNo, message: "SQL strin…`.
   12. Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:print|debugPrint|NSLog|os_log|logger\.\…`.
6. **If** `!isTest`:
   1. Calls `checkCStyleFunctionLengths(codeLines, /\bfunc\s+([A-Za-z_]\w*)\s*[<(]/, "swift/max-line…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2596-L2646`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2596-2646` (offsets `105411..108496`, hash `c91aa5102ac3`)

</details>

### `lintKotlinFile` (function)

- **Inputs:** `rel: string`, `source: string`, `issues: PolyglotLintIssue[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `{ codeLines, commentLines, rawLines }`: Calls `tokenizeCStyle(source)`.
2. Stores as `isTest`: Calls `KOTLIN_TEST_FILE_RE.test(rel)`.
3. Calls `checkCStyleComments(commentLines, rel, KOTLIN_COMMENT_RULES, issues)`.
4. Stores as `secretVars`: Calls `collectTypedSecretVars(codeLines, /\b(?:val|var)\s+([A-Za-z_]\w*)\s*:\s*Secret\w*/)`.
5. **Loops (for)** over `let i = 0; i < codeLines.length; i += 1`:
   1. Sets `lineNo` to `i + 1`.
   2. Sets `line` to `codeLines[i]`.
   3. Sets `raw` to `rawLines[i]`.
   4. Stores as `sup`: Calls `/@Suppress\s*\(([^)]*)\)/.exec(raw)`.
   5. **If** `sup`:
      1. Stores as `arg`: Calls `sup[1]!.trim()`.
      2. **If** `!arg`:
         1. Calls `issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "emp…`.
         **Otherwise:**
            1. **If** `KOTLIN_FORBIDDEN_SUPPRESS_RE.test(arg)`:
               1. Calls `issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "@Su…`.
               **Otherwise:**
                  1. **If** `!hasLineCommentMatch(commentLines, lineNo, REASON_SUFFIX_RE)`:
                     1. Calls `issues.push({ rule: "kotlin/disable-directives", file: rel, line: lineNo, message: "@Su…`.
   6. **If** `isTest`:
      1. **If** `/@(?:Ignore|Disabled)\b/.test(line)`:
         1. Calls `issues.push({ rule: "kotlin/test-hygiene", file: rel, line: lineNo, message: "@Ignore/@…`.
      2. **If** `/\b(?:mockk|spyk|Mockito\.mock)\s*[<(]/.test(line)`:
         1. Calls `issues.push({ rule: "kotlin/test-hygiene", file: rel, line: lineNo, message: "mocking f…`.
      3. **[Opaque expression]** `continue;` (`lint-polyglot.ts:L2690`).
   7. **If** `line.includes("!!")`:
      1. Calls `issues.push({ rule: "kotlin/force-unwrap", file: rel, line: lineNo, message: "non-null …`.
   8. **If** `/\b(?:TODO|error|exitProcess)\s*\(|\bSystem\.exit\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "kotlin/fatal", file: rel, line: lineNo, message: "TODO()/error()/S…`.
   9. **If** `/\bsun\.misc\.Unsafe\b|\bRuntime\.getRuntime\s*\(\s*\)\s*\.exec\s*\(/.test(line…`:
      1. Calls `issues.push({ rule: "kotlin/unsafe", file: rel, line: lineNo, message: "unsafe/shell ex…`.
   10. **If** `/\bThread\.sleep\s*\(|\bTimer\s*\(\s*\)\s*\.schedule\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "kotlin/no-timers", file: rel, line: lineNo, message: "blocking sle…`.
      **Otherwise:**
         1. **If** `/\bdelay\s*\(([^)]*)\)/.test(line)`:
            1. Sets `arg` to `/\bdelay\s*\(([^)]*)\)/.exec(line)?.[1]?.trim() ?? ""`.
            2. **If** `!/^0L?$/.test(arg)`:
               1. Calls `issues.push({ rule: "kotlin/no-timers", file: rel, line: lineNo, message: "non-zero del…`.
   11. **If** `/(?<![A-Za-z0-9_.])\b(?:println|print)\s*\(/.test(line)`:
      1. Calls `issues.push({ rule: "kotlin/no-print", file: rel, line: lineNo, message: "println()/pri…`.
   12. **If** `/System\.getenv\s*\(\s*"[^"]*(?:SECRET|PASSWORD|PASSWD|PRIVATE_KEY|SIGNING_KEY|…`:
      1. Calls `issues.push({ rule: "kotlin/secrets", file: rel, line: lineNo, message: "hardcoded fall…`.
   13. **If** `/\b(?:rawQuery|execSQL|executeQuery|executeUpdate)\s*\([^)]*"[^"]*\b(?:SELECT|I…`:
      1. Calls `issues.push({ rule: "kotlin/sql-injection", file: rel, line: lineNo, message: "SQL stri…`.
   14. Calls `checkSecretLogLine(secretVars, line, raw, /\b(?:println|print|Log\.[diewv]|logger\.\w+)…`.
6. **If** `!isTest`:
   1. Calls `checkCStyleFunctionLengths(codeLines, /\bfun\s+(?:<[^>]+>\s*)?(?:[A-Za-z_]\w*\.)?([A-Za…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2660-L2725`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2660-2725` (offsets `109166..113275`, hash `cbcbbf4eb4bd`)

</details>

### `lintSwiftOwner` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `PolyglotLintResult`

**Execution sequence:**
1. Returns result of: Calls `lintSimpleOwner(ownerDir, "swift", ".swift", lintSwiftFile)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2727-L2729`, status: explained)</summary>

- Raw return type: `PolyglotLintResult`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2727-2729` (offsets `113277..113412`, hash `140b5620378d`)

</details>

### `lintKotlinOwner` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `PolyglotLintResult`

**Execution sequence:**
1. Returns result of: Calls `lintSimpleOwner(ownerDir, "kotlin", ".kt", lintKotlinFile)`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2731-L2733`, status: explained)</summary>

- Raw return type: `PolyglotLintResult`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2731-2733` (offsets `113414..113549`, hash `153f66e57eb7`)

</details>

### `lintPolyglotOwner` (exported function)

- **Author intent (jsdoc):** Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners.
- **Inputs:** `ownerDir: string`, `lang: TargetLang`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PolyglotLintResult>`

**Execution sequence:**
1. Stores as `resolvedOwnerDir`: Calls `path.resolve(ownerDir)`.
2. **If** `!fs.existsSync(resolvedOwnerDir)`:
   1. Returns result of: Calls `summarize(lang, [])`.
3. **Matches** `lang`:
   **When** `"python"`:
      1. Returns result of: Calls `lintPythonOwner(resolvedOwnerDir)`.
   **When** `"rust"`:
   **When** `"solana"`:
      1. Returns result of: Calls `lintRustOwner(resolvedOwnerDir, lang)`.
   **When** `"solidity"`:
      1. Returns result of: Calls `lintSolidityOwner(resolvedOwnerDir)`.
   **When** `"swift"`:
      1. Returns result of: Calls `lintSwiftOwner(resolvedOwnerDir)`.
   **When** `"kotlin"`:
      1. Returns result of: Calls `lintKotlinOwner(resolvedOwnerDir)`.
   **When** `"vibelang"`:
   **When** `"ts"`:
   **When** `"specs-only"`:
      1. Returns `{ ok: true, issues: [], summary: `no polyglot policy rules for ${lang}` }`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2736-L2758`, status: explained)</summary>

- Raw return type: `Promise<PolyglotLintResult>`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2736-2758` (offsets `113672..114436`, hash `ffc7f189cad4`)

</details>

### `policyLintStageFailure` (exported function)

- **Author intent (jsdoc):** Run `lintPolyglotOwner` and convert any failures into a target stage outcome.
- **Inputs:** `ownerDir: string`, `lang: TargetLang`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: false; readonly summary: string; readonly detail: string; readonly cacheable: false; } | undefined>`

**Execution sequence:**
1. Stores as `policy`: Awaits `lintPolyglotOwner(ownerDir, lang)`. *(callee intent: Fast, zero-external-dependency static policy linter for Rust, Solana, Python, Solidity, Swift, and Kotlin owners.)*
2. **If** `policy.ok`:
   1. Returns `undefined`.
3. Returns `{ ok: false, summary: policy.summary, detail: policy.issues.map((i) => `${i.file}:${i.lin…`.

<details>
<summary>Details & Provenance (`lint-polyglot.ts:L2761-L2773`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: false; readonly summary: string; readonly detail: string; readonly cacheable: false; } | undefined>`
- Source span: `packages/vibestack/src/lint-polyglot.ts:2761-2773` (offsets `114523..115009`, hash `83ad9c68322a`)

</details>
