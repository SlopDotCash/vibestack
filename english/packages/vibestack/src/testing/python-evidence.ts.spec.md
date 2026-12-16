# Module Specification: `python-evidence.ts`

- **Source:** `packages/vibestack/src/testing/python-evidence.ts` (TypeScript, rev `f3812e4c2306`)
- **Coverage:** 14 explained · 0 partial · 0 opaque (14 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `PythonSource` | `code: string[]`, `comments: [number, number][]`, `docstrings: [number, number][]` | `python-evidence.ts:L5-L9` |
| interface | `PythonTestSpan` | `name: string`, `startLine: number`, `endLine: number`, `inactive?: boolean` | `python-evidence.ts:L80-L85` |

## Behaviors

### `PYTEST_CONFIG_FILES` (exported value)

- **Contract (declared/inferred):** Returns `ReadonlySet<string>`

**Execution sequence:**
1. Sets `PYTEST_CONFIG_FILES` to `new Set([ "pytest.toml", ".pytest.toml", "pytest.ini", ".pytest.ini", "pyproject.to…`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L1-L3`, status: explained)</summary>

- Raw return type: `ReadonlySet<string>`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:1-3` (offsets `0..173`, hash `b1db1ee78283`)

</details>

### `scanPythonLines` (exported function)

- **Inputs:** `lines: readonly string[]`
- **Contract (declared/inferred):** Returns `PythonSource`

**Execution sequence:**
1. Sets `result` to `{ code: [], comments: [], docstrings: [] }`.
2. Sets `quote` to `""`.
3. Sets `docStart` to `undefined`.
4. Sets `allowsDoc` to `true`.
5. Sets `offset` to `0`.
6. Sets `header` to `""`.
7. **Loops (for-of)** over `const raw of lines`:
   1. Sets `code` to `""`.
   2. **Loops (for)** over `let i = 0; i < raw.length; `:
      1. Sets `ch` to `raw[i]`.
      2. **If** `quote`:
         1. **If** `ch === "\\"`:
            1. Mutates state: i += 2.
            2. **[Opaque expression]** `continue;` (`python-evidence.ts:L23`).
         2. **If** `!raw.startsWith(quote, i)`:
            1. Mutates state: Increments `i`.
            2. **[Opaque expression]** `continue;` (`python-evidence.ts:L24`).
         3. Mutates state: i += quote.length.
         4. **If** `docStart !== undefined && /^\s*(?:#.*)?$/.test(raw.slice(i))`:
            1. Calls `result.docstrings.push([docStart, offset + i])`.
         5. Mutates state: quote = "".
         6. Mutates state: docStart = undefined.
         7. **[Opaque expression]** `continue;` (`python-evidence.ts:L29`).
      3. **If** `ch === "#"`:
         1. Calls `result.comments.push([offset + i, offset + raw.length])`.
         2. **[Opaque expression]** `break;` (`python-evidence.ts:L33`).
      4. **If** `ch === '"' || ch === "'"`:
         1. Mutates state: quote = raw.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch.
         2. **If** `allowsDoc && quote.length === 3 && /^\s*[ru]?$/i.test(code)`:
            1. Mutates state: docStart = offset + i.
         3. Mutates state: allowsDoc = false.
         4. Mutates state: code += " ".
         5. Mutates state: i += quote.length.
         6. **[Opaque expression]** `continue;` (`python-evidence.ts:L41`).
      5. Mutates state: code += ch.
      6. Mutates state: Increments `i`.
   3. **If** `code.trim()`:
      1. **If** `/^(?:async\s+)?(?:def|class)\s/.test(code.trim())`:
         1. Mutates state: header = code.trim().
         **Otherwise:**
            1. **If** `header`:
               1. Mutates state: header += code.trim().
      2. Mutates state: allowsDoc = header.endsWith(":").
      3. **If** `allowsDoc || header.includes("):")`:
         1. Mutates state: header = "".
   4. Calls `result.code.push(code)`.
   5. Mutates state: offset += raw.length + 1.
8. Returns `result`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L11-L56`, status: explained)</summary>

- Raw return type: `PythonSource`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:11-56` (offsets `287..1801`, hash `a2b8896bc7f2`)

</details>

### `pythonStatements` (function)

- **Inputs:** `code: readonly string[]`
- **Contract (declared/inferred):** Returns `{ line: number; end: number; text: string; }[]`

**Execution sequence:**
1. Sets `statements` to `[]`.
2. Sets `depth` to `0`.
3. Sets `text` to `""`.
4. Sets `line` to `1`.
5. **Loops (for)** over `let i = 0; i < code.length; i++`:
   1. Stores as `raw`: Calls `code[i]!.trimEnd()`.
   2. **If** `!text`:
      1. Mutates state: line = i + 1.
   3. **Loops (for-of)** over `const ch of raw`:
      1. **If** `"([{".includes(ch)`:
         1. Mutates state: Increments `depth`.
      2. **If** `")]}".includes(ch)`:
         1. Mutates state: depth = Math.max(0, depth - 1).
   4. Stores as `continued`: Calls `raw.endsWith("\\")`.
   5. Mutates state: text += text ? " " + raw.trimStart() : raw.
   6. **If** `continued`:
      1. Mutates state: text = text.slice(0, -1).
   7. **If** `continued || depth`:
      1. **[Opaque expression]** `continue;` (`python-evidence.ts:L73`).
   8. **If** `text.trim()`:
      1. Calls `statements.push({ line, end: i + 1, text })`.
   9. Mutates state: text = "".
6. Returns `statements`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L58-L78`, status: explained)</summary>

- Raw return type: `{ line: number; end: number; text: string; }[]`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:58-78` (offsets `1803..2547`, hash `32df610061e2`)

</details>

### `indentation` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `text.length - text.trimStart().length`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L90`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:90-90` (offsets `3023..3099`, hash `4a3ffa0ee15c`)

</details>

### `inlineBody` (function)

- **Inputs:** `definition: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `depth` to `0`.
2. **Loops (for)** over `let i = 0; i < definition.length; i++`:
   1. Sets `ch` to `definition[i]`.
   2. **If** `"([{".includes(ch)`:
      1. Mutates state: Increments `depth`.
      **Otherwise:**
         1. **If** `")]}".includes(ch)`:
            1. Mutates state: Decrements `depth`.
            **Otherwise:**
               1. **If** `!depth && ch === ":"`:
                  1. Returns result of: Calls `definition.slice(i + 1).trim()`.
3. Returns `""`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L92-L101`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:92-101` (offsets `3101..3418`, hash `58bb845ad5ad`)

</details>

### `scanPythonTestDefs` (exported function)

- **Inputs:** `lines: readonly string[]`, `code: readonly string[]`
- **Contract (declared/inferred):** Returns `PythonTestSpan[]`

**Execution sequence:**
1. Stores as `statements`: Calls `pythonStatements(code)`.
2. Sets `spans` to `[]`.
3. Sets `parents` to `[]`.
4. Sets `aliases` to `new Map<string, string>()`.
5. **Loops (for-of)** over `const { line, module, member, bindi… of pythonImports(code)`:
   1. **If** `!/^(?:pytest|pytest_asyncio|unittest)$/.test(module) || indentation(code[line -…`:
      1. **[Opaque expression]** `continue;` (`python-evidence.ts:L109`).
   2. Mutates state: Stores `binding` → `member ? module + "." + member : module` in `aliases`.
6. Sets `canonical` to `(s: string) => aliases.size ? s.replace(/(?<![.\w])[A-Za-z_]\w*/g, (name) => aliase…`.
7. Sets `decoratorStart` to `undefined`.
8. Sets `disabled` to `false`.
9. Sets `fixture` to `false`.
10. Sets `moduleDisabled` to `false`.
11. Sets `declared` to `new Map<string, PythonTestSpan>()`.
12. **Loops (for)** over `let i = 0; i < statements.length; i++`:
   1. Sets `{ line, end, text }` to `statements[i]`.
   2. Stores as `indent`: Calls `indentation(text)`.
   3. Stores as `trimmed`: Calls `text.trimStart()`.
   4. **Loops (while)** over `parents.length && parents.at(-1)!.indent >= indent`:
      1. Calls `parents.pop()`.
   5. **If** `trimmed.startsWith("@")`:
      1. Mutates state: decoratorStart ??= line.
      2. Stores as `decorator`: Calls `canonical(trimmed.slice(1).trim())`.
      3. Mutates state: disabled ||= inactiveMark.exec(decorator)?.index === 0 || unittestSkip.t….
      4. Mutates state: fixture ||= /^(?:pytest|pytest_asyncio)\.fixture\b/.test(decorator).
      5. **[Opaque expression]** `continue;` (`python-evidence.ts:L128`).
   6. Stores as `flag`: Calls `/^(?:(\w+(?:\.\w+)*)\.)?__test__\s*=\s*False\b/.exec(trimmed)`.
   7. Sets `mark` to `/^pytestmark\s*=\s*(.*)/.exec(trimmed)?.[1]`.
   8. **If** `flag || (mark && inactiveMark.test(canonical(mark)))`:
      1. Stores as `scope`: Calls `parents.map((p) => p.name)`.
      2. **If** `flag?.[1]`:
         1. Calls `scope.push(...flag[1].split("."))`.
         **Otherwise:**
            1. **If** `parents.length`:
               1. Mutates state: parents.at(-1)!.inactive = true.
               **Otherwise:**
                  1. Mutates state: moduleDisabled = true.
      3. Stores as `prefix`: Calls `scope.join("::")`.
      4. **Loops (for-of)** over `const span of spans`:
         1. **If** `!prefix || span.name === prefix || span.name.startsWith(prefix + "::")`:
            1. Mutates state: span.inactive = true.
   9. **If** `/^if\s+(?:False|0|(?:typing\.)?TYPE_CHECKING)\s*:/.test(trimmed)`:
      1. **Loops (while)** over `i + 1 < statements.length && indentation(statements[i + 1]!…`:
         1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`python-evidence.ts:L142`).
   10. Sets `startLine` to `decoratorStart ?? line`.
   11. Sets `isFixture` to `fixture`.
   12. Mutates state: fixture = false.
   13. Sets `inactive` to `disabled || moduleDisabled || parents.some((p) => p.inactive)`.
   14. Mutates state: decoratorStart = undefined.
   15. Mutates state: disabled = false.
   16. Stores as `cls`: Calls `/^class\s+([A-Za-z_]\w*)/.exec(trimmed)`.
   17. **If** `cls`:
      1. Calls `parents.push({ indent, name: cls[1]!, inactive: inactive || (!cls[1]!.startsWith("Test"…`.
      2. **[Opaque expression]** `continue;` (`python-evidence.ts:L153`).
   18. Stores as `fn`: Calls `/^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(trimmed)`.
   19. **If** `!fn`:
      1. **[Opaque expression]** `continue;` (`python-evidence.ts:L156`).
   20. **If** `isFixture || !fn[1]!.startsWith("test")`:
      1. Calls `parents.push({ indent, name: fn[1]!, inactive: true })`.
      2. **[Opaque expression]** `continue;` (`python-evidence.ts:L159`).
   21. Sets `parts` to `[inlineBody(trimmed)]`.
   22. Stores as `bodyIndent`: Calls `indentation(statements[i + 1]?.text ?? "")`.
   23. Stores as `skipped`: Calls `skipsTest.test(canonical(parts[0]!))`.
   24. Sets `endLine` to `end`.
   25. **Loops (for)** over `let j = i + 1; j < statements.length && inde…; j++`:
      1. Mutates state: endLine = statements[j]!.end.
      2. Sets `statement` to `statements[j]!.text`.
      3. Calls `parts.push(statement.trim())`.
      4. **If** `indentation(statement) === bodyIndent`:
         1. Mutates state: skipped ||= skipsTest.test(canonical(statement)).
      5. Mutates state: i = j.
   26. **Loops (while)** over `endLine < lines.length && indentation(lines[endLine]!) > in…`:
      1. Mutates state: Increments `endLine`.
   27. Stores as `body`: Calls `parts.filter(Boolean)`.
   28. Stores as `empty`: Calls `body.every((s) => /^(?:pass|\.\.\.|return(?: None)?|assert\s+True(?:\s*,.*)?|assert\s+(…`.
   29. Stores as `name`: Calls `[...parents.map((p) => p.name), fn[1]!].join("::")`.
   30. Stores as `previous`: Calls `declared.get(name)`.
   31. **If** `previous`:
      1. Mutates state: previous.inactive = true.
   32. Sets `span` to `{ name, startLine, endLine, ...(inactive || empty || skipped ? { inactive: true } :…`.
   33. Mutates state: Stores `name` → `span` in `declared`.
   34. Calls `spans.push(span)`.
13. Returns `spans`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L103-L183`, status: explained)</summary>

- Raw return type: `PythonTestSpan[]`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:103-183` (offsets `3420..7537`, hash `ce8f3f1e99d4`)

</details>

### `pythonImports` (exported function)

- **Inputs:** `code: readonly string[]`
- **Contract (declared/inferred):** Returns `{ line: number; module: string; binding: string; member?: string; }[]`

**Execution sequence:**
1. Sets `imports` to `[]`.
2. **Loops (for-of)** over `const { line, text } of pythonStatements(code)`:
   1. **Loops (for-of)** over `const piece of text.split(";")`:
      1. Stores as `statement`: Calls `/(?:^|:)\s*(?:from\s+([.\w\s]+?)\s+)?import\b\s*(.+)$/.exec(piece)`.
      2. **If** `!statement`:
         1. **[Opaque expression]** `continue;` (`python-evidence.ts:L190`).
      3. Stores as `from`: Calls `statement[1]?.replace(/\s+/g, "")`.
      4. **Loops (for-of)** over `const item of statement[2]!.replace(/[()]/g, "").split(",")`:
         1. Stores as `[name, alias]`: Calls `item.trim().replace(/\s*\.\s*/g, ".").split(/\s+as\s+/)`.
         2. **If** `!name`:
            1. **[Opaque expression]** `continue;` (`python-evidence.ts:L194`).
         3. Sets `module` to `from === "gen" ? `gen.${name}` : from ?? name`.
         4. Calls `imports.push({ line, module, binding: alias ?? (from ? name : name.split(".")[0]!), ...…`.
3. Returns `imports`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L185-L204`, status: explained)</summary>

- Raw return type: `{ line: number; module: string; binding: string; member?: string; }[]`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:185-204` (offsets `7539..8456`, hash `c1aa25b36f40`)

</details>

### `pytestPlugins` (exported function)

- **Inputs:** `lines: readonly string[]`, `code: readonly string[]`
- **Contract (declared/inferred):** Returns `{ modules: string[]; dynamic: boolean; }`

**Execution sequence:**
1. Sets `modules` to `[]`.
2. Sets `dynamic` to `false`.
3. **If** `code.some((s) => s.includes("pytest_plugins"))`:
   1. **Loops (for-of)** over `const { line, end, text } of pythonStatements(code)`:
      1. **If** `!/\bpytest_plugins\b/.test(text)`:
         1. **[Opaque expression]** `continue;` (`python-evidence.ts:L211`).
      2. **If** `!/^\s*pytest_plugins\s*(?::[^=]+)?=\s*[[\](),\s]*$/.test(text)`:
         1. Mutates state: dynamic = true.
         2. **[Opaque expression]** `continue;` (`python-evidence.ts:L214`).
      3. Stores as `raw`: Calls `lines.slice(line - 1, end).map((s) => s.split("#", 1)[0]!).join(" ")`.
      4. Stores as `expression`: Calls `raw.slice(raw.indexOf("=") + 1)`.
      5. **If** `/["']\s*["']/.test(expression)`:
         1. Mutates state: dynamic = true.
      6. Stores as `literal`: Calls `expression.replace(/(["'])([\w.,\s]+)\1/g, (_, _quote, value: string) => { modules.push…`.
      7. **If** `!/^[[\](),\s]*$/.test(literal)`:
         1. Mutates state: dynamic = true.
4. Returns `{ modules, dynamic }`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L206-L227`, status: explained)</summary>

- Raw return type: `{ modules: string[]; dynamic: boolean; }`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:206-227` (offsets `8458..9413`, hash `918f0b78f247`)

</details>

### `pythonTestReach` (exported function)

- **Inputs:** `code: readonly string[]`, `ignored: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `(first: number, last: number) => boolean`

**Execution sequence:**
1. Sets `bindings` to `new Map<string, "gen" | "app">()`.
2. **Loops (for-of)** over `const { module, binding } of pythonImports(code)`:
   1. Sets `top` to `module.split(".")[0]`.
   2. **If** `top === "gen"`:
      1. Mutates state: Stores `binding` → `"gen"` in `bindings`.
      **Otherwise:**
         1. **If** `!ignored.has(top)`:
            1. Mutates state: Stores `binding` → `"app"` in `bindings`.
3. Sets `helpers` to `new Map<string, [number, number]>()`.
4. **Loops (for)** over `let i = 0; i < code.length; i++`:
   1. Sets `name` to `/^(?:async\s+)?(?:def|class)\s+(\w+)/.exec(code[i]!)?.[1]`.
   2. **If** `!name || name.startsWith("test")`:
      1. **[Opaque expression]** `continue;` (`python-evidence.ts:L239`).
   3. Sets `j` to `i + 1`.
   4. **Loops (while)** over `j < code.length && (!code[j]!.trim() || indentation(code[j]…`:
      1. Mutates state: Increments `j`.
   5. Mutates state: Stores `name` → `[i + 1, j]` in `helpers`.
5. Sets `gen` to `false`.
6. Sets `seen` to `new Set<string>()`.
7. Sets `ranges` to `[[first, last]]`.
8. **Loops (for-of)** over `const [start, end] of ranges`:
   1. **Loops (for-of)** over `const line of code.slice(start - 1, end)`:
      1. **If** `/^\s*(?:from|import)\b/.test(line)`:
         1. **[Opaque expression]** `continue;` (`python-evidence.ts:L250`).
      2. **Loops (for-of)** over `const [name] of line.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)`:
         1. **If** `seen.has(name)`:
            1. **[Opaque expression]** `continue;` (`python-evidence.ts:L252`).
         2. Calls `seen.add(name)`.
         3. Stores as `binding`: Calls `bindings.get(name)`.
         4. **If** `binding === "app"`:
            1. Returns `false`.
         5. **If** `binding === "gen"`:
            1. Mutates state: gen = true.
         6. Stores as `helper`: Calls `helpers.get(name)`.
         7. **If** `helper`:
            1. Calls `ranges.push(helper)`.
9. Returns `gen`.

<details>
<summary>Details & Provenance (`python-evidence.ts:L229-L264`, status: explained)</summary>

- Raw return type: `(first: number, last: number) => boolean`
- Source span: `packages/vibestack/src/testing/python-evidence.ts:229-264` (offsets `9415..10871`, hash `ec19d9bb2be4`)

</details>
