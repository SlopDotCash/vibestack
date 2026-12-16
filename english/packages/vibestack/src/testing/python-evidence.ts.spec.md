# python-evidence.ts

*Source: [packages/vibestack/src/testing/python-evidence.ts](../../../../../packages/vibestack/src/testing/python-evidence.ts) · TypeScript · rev `f3812e4c2306`*

## Types & Contracts

- **`PythonSource`** *(interface)* — `code: string[]`, `comments: [number, number][]`, `docstrings: [number, number][]` · [python-evidence.ts:5–9](../../../../../packages/vibestack/src/testing/python-evidence.ts#L5-L9)
- **`PythonTestSpan`** *(interface)* — `name: string`, `startLine: number`, `endLine: number`, `inactive?: boolean` · [python-evidence.ts:80–85](../../../../../packages/vibestack/src/testing/python-evidence.ts#L80-L85)

## Behavior

### `PYTEST_CONFIG_FILES`

*Returns `ReadonlySet<string>`.*

Computes `PYTEST_CONFIG_FILES` as `new Set([ "pytest.toml", ".pytest.toml", "pytest.ini", ".pytest.ini", "pyproject.to…`.

*Source: [python-evidence.ts:1–3](../../../../../packages/vibestack/src/testing/python-evidence.ts#L1-L3)*

### `scanPythonLines(lines)`

*Takes `lines: readonly string[]`; returns `PythonSource`.*

- Computes `result` as `{ code: [], comments: [], docstrings: [] }`.
- Computes `quote` as `""`.
- Computes `docStart` as `undefined`.
- Computes `allowsDoc` as `true`.
- Computes `offset` as `0`.
- Computes `header` as `""`.
- **For const raw of lines:**
  - Computes `code` as `""`.
  - **For let i = 0; i < raw.length; :**
    - Computes `ch` as `raw[i]`.
    - **If** `quote`:
      - **If** `ch` is "\\":
        - Updates `i += 2`.
        - Reads `continue;`.
      - **If** `!raw.startsWith(quote, i)`:
        - Increments `i`.
        - Reads `continue;`.
      - Updates `i += quote.length`.
      - If `docStart` is present and `/^\s*(?:#.*)?$/.test(raw.slice(i))`, calls `result.docstrings.push([docStart, offset + i])`.
      - Updates `quote = ""`.
      - Updates `docStart = undefined`.
      - Reads `continue;`.
    - **If** `ch` is "#":
      - Calls `result.comments.push([offset + i, offset + raw.length])`.
      - Reads `break;`.
    - **If** `ch` is '"' or `ch` is "'":
      - Updates `quote = raw.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch`.
      - If `allowsDoc` and `quote.length` is `3` and `/^\s*[ru]?$/i.test(code)`, updates `docStart = offset + i`.
      - Updates `allowsDoc = false`.
      - Updates `code += " "`.
      - Updates `i += quote.length`.
      - Reads `continue;`.
    - Updates `code += ch`.
    - Increments `i`.
  - **If** `code.trim()`:
    - **If** `/^(?:async\s+)?(?:def|class)\s/.test(code.trim())`:
      - Updates `header = code.trim()`.
    - **Otherwise:**
      - If `header`, updates `header += code.trim()`.
    - Updates `allowsDoc = header.endsWith(":")`.
    - If `allowsDoc` or `header.includes("):")`, updates `header = ""`.
  - Calls `result.code.push(code)`.
  - Updates `offset += raw.length + 1`.
- Returns `result`.

*Source: [python-evidence.ts:11–56](../../../../../packages/vibestack/src/testing/python-evidence.ts#L11-L56)*

### `pythonStatements(code)`

*Takes `code: readonly string[]`; returns `{ line: number; end: number; text: string; }[]`.*

- Computes `statements` as `[]`.
- Computes `depth` as `0`.
- Computes `text` as `""`.
- Computes `line` as `1`.
- **For let i = 0; i < code.length; i++:**
  - Calls `code[i]!.trimEnd()` (as `raw`).
  - If `text` is missing or false, updates `line = i + 1`.
  - **For const ch of raw:**
    - If `"([{".includes(ch)`, increments `depth`.
    - If `")]}".includes(ch)`, updates `depth = Math.max(0, depth - 1)`.
  - Calls `raw.endsWith("\\")` (as `continued`).
  - Updates `text += text ? " " + raw.trimStart() : raw`.
  - If `continued`, updates `text = text.slice(0, -1)`.
  - If `continued` or `depth`, reads `continue;`.
  - If `text.trim()`, calls `statements.push({ line, end: i + 1, text })`.
  - Updates `text = ""`.
- Returns `statements`.

*Source: [python-evidence.ts:58–78](../../../../../packages/vibestack/src/testing/python-evidence.ts#L58-L78)*

### `indentation(text)`

*Takes `text: string`; returns `number`.*

Returns `text.length - text.trimStart().length`.

*Source: [python-evidence.ts:90](../../../../../packages/vibestack/src/testing/python-evidence.ts#L90)*

### `inlineBody(definition)`

*Takes `definition: string`; returns `string`.*

- Computes `depth` as `0`.
- **For let i = 0; i < definition.length; i++:**
  - Computes `ch` as `definition[i]`.
  - **If** `"([{".includes(ch)`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `")]}".includes(ch)`:
      - Decrements `depth`.
    - **Otherwise:**
      - If `depth` is missing or false and `ch` is ":", returns the result of `definition.slice(i + 1).trim()`.
- Returns `""`.

*Source: [python-evidence.ts:92–101](../../../../../packages/vibestack/src/testing/python-evidence.ts#L92-L101)*

### `scanPythonTestDefs(lines, code)`

*Takes `lines: readonly string[]`, `code: readonly string[]`; returns `PythonTestSpan[]`.*

- Calls `pythonStatements(code)` (as `statements`).
- Computes `spans` as `[]`.
- Computes `parents` as `[]`.
- Computes `aliases` as `new Map<string, string>()`.
- **For const { line, module, member, bindi… of pythonImports(code):**
  - If `!/^(?:pytest|pytest_asyncio|unittest)$/.test(module)` or `indentation(code[line - 1]!)`, reads `continue;`.
  - Saves `binding` in `aliases`.
- Computes `canonical` as `(s: string) => aliases.size ? s.replace(/(?<![.\w])[A-Za-z_]\w*/g, (name) => aliase…`.
- Computes `decoratorStart` as `undefined`.
- Computes `disabled` as `false`.
- Computes `fixture` as `false`.
- Computes `moduleDisabled` as `false`.
- Computes `declared` as `new Map<string, PythonTestSpan>()`.
- **For let i = 0; i < statements.length; i++:**
  - Computes `{ line, end, text }` as `statements[i]`.
  - Calls `indentation(text)` (as `indent`).
  - Calls `text.trimStart()` (as `trimmed`).
  - **For parents.length && parents.at(-1)!.indent >= indent:**
    - Calls `parents.pop()`.
  - **If** `trimmed.startsWith("@")`:
    - Updates `decoratorStart ??= line`.
    - Calls `canonical(trimmed.slice(1).trim())` (as `decorator`).
    - Updates `disabled ||= inactiveMark.exec(decorator)?.index === 0 || unittestSkip.t…`.
    - Updates `fixture ||= /^(?:pytest|pytest_asyncio)\.fixture\b/.test(decorator)`.
    - Reads `continue;`.
  - Calls `/^(?:(\w+(?:\.\w+)*)\.)?__test__\s*=\s*False\b/.exec(trimmed)` (as `flag`).
  - Computes `mark` as `/^pytestmark\s*=\s*(.*)/.exec(trimmed)?.[1]`.
  - **If** `flag` or `mark` and `inactiveMark.test(canonical(mark))`:
    - Calls `parents.map((p) => p.name)` (as `scope`).
    - **If** `flag?.[1]`:
      - Calls `scope.push(...flag[1].split("."))`.
    - **Otherwise:**
      - **If** `parents.length`:
        - Updates `parents.at(-1)!.inactive = true`.
      - **Otherwise:**
        - Updates `moduleDisabled = true`.
    - Calls `scope.join("::")` (as `prefix`).
    - **For const span of spans:**
      - If `prefix` is missing or false or `span.name` is `prefix` or `span.name.startsWith(prefix + "::")`, updates `span.inactive = true`.
  - **If** `/^if\s+(?:False|0|(?:typing\.)?TYPE_CHECKING)\s*:/.test(trimmed)`:
    - **For i + 1 < statements.length && indentation(statements[i + 1]!…:**
      - Increments `i`.
    - Reads `continue;`.
  - Computes `startLine` as `decoratorStart ?? line`.
  - Computes `isFixture` as `fixture`.
  - Updates `fixture = false`.
  - Computes `inactive` as `disabled || moduleDisabled || parents.some((p) => p.inactive)`.
  - Updates `decoratorStart = undefined`.
  - Updates `disabled = false`.
  - Calls `/^class\s+([A-Za-z_]\w*)/.exec(trimmed)` (as `cls`).
  - **If** `cls`:
    - Calls `parents.push({ indent, name: cls[1]!, inactive: inactive || (!cls[1]!.startsWith("Test"…`.
    - Reads `continue;`.
  - Calls `/^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(trimmed)` (as `fn`).
  - If `fn` is missing or false, reads `continue;`.
  - **If** `isFixture` or `!fn[1]!.startsWith("test")`:
    - Calls `parents.push({ indent, name: fn[1]!, inactive: true })`.
    - Reads `continue;`.
  - Computes `parts` as `[inlineBody(trimmed)]`.
  - Calls `indentation(statements[i + 1]?.text ?? "")` (as `bodyIndent`).
  - Calls `skipsTest.test(canonical(parts[0]!))` (as `skipped`).
  - Computes `endLine` as `end`.
  - **For let j = i + 1; j < statements.length && inde…; j++:**
    - Updates `endLine = statements[j]!.end`.
    - Computes `statement` as `statements[j]!.text`.
    - Calls `parts.push(statement.trim())`.
    - If `indentation(statement)` is `bodyIndent`, updates `skipped ||= skipsTest.test(canonical(statement))`.
    - Updates `i = j`.
  - **For endLine < lines.length && indentation(lines[endLine]!) > in…:**
    - Increments `endLine`.
  - Calls `parts.filter(Boolean)` (as `body`).
  - Calls `body.every((s) => /^(?:pass|\.\.\.|return(?: None)?|assert\s+True(?:\s*,.*)?|assert\s+(…` (as `empty`).
  - Calls `[...parents.map((p) => p.name), fn[1]!].join("::")` (as `name`).
  - Calls `declared.get(name)` (as `previous`).
  - If `previous`, updates `previous.inactive = true`.
  - Computes `span` as `{ name, startLine, endLine, ...(inactive || empty || skipped ? { inactive: true } :…`.
  - Saves `name` in `declared`.
  - Calls `spans.push(span)`.
- Returns `spans`.

*Source: [python-evidence.ts:103–183](../../../../../packages/vibestack/src/testing/python-evidence.ts#L103-L183)*

### `pythonImports(code)`

*Takes `code: readonly string[]`; returns `{ line: number; module: string; binding: string; member?: string; }[]`.*

- Computes `imports` as `[]`.
- **For const { line, text } of pythonStatements(code):**
  - **For const piece of text.split(";"):**
    - Calls `/(?:^|:)\s*(?:from\s+([.\w\s]+?)\s+)?import\b\s*(.+)$/.exec(piece)` (as `statement`).
    - If `statement` is missing or false, reads `continue;`.
    - Calls `statement[1]?.replace(/\s+/g, "")` (as `from`).
    - **For const item of statement[2]!.replace(/[()]/g, "").split(","):**
      - Calls `item.trim().replace(/\s*\.\s*/g, ".").split(/\s+as\s+/)` (as `[name, alias]`).
      - If `name` is missing or false, reads `continue;`.
      - Computes `module` as `from === "gen" ? `gen.${name}` : from ?? name`.
      - Calls `imports.push({ line, module, binding: alias ?? (from ? name : name.split(".")[0]!), ...…`.
- Returns `imports`.

*Source: [python-evidence.ts:185–204](../../../../../packages/vibestack/src/testing/python-evidence.ts#L185-L204)*

### `pytestPlugins(lines, code)`

*Takes `lines: readonly string[]`, `code: readonly string[]`; returns `{ modules: string[]; dynamic: boolean; }`.*

- Computes `modules` as `[]`.
- Computes `dynamic` as `false`.
- **If** `code.some((s) => s.includes("pytest_plugins"))`:
  - **For const { line, end, text } of pythonStatements(code):**
    - If `!/\bpytest_plugins\b/.test(text)`, reads `continue;`.
    - **If** `!/^\s*pytest_plugins\s*(?::[^=]+)?=\s*[[\](),\s]*$/.test(text)`:
      - Updates `dynamic = true`.
      - Reads `continue;`.
    - Calls `lines.slice(line - 1, end).map((s) => s.split("#", 1)[0]!).join(" ")` (as `raw`).
    - Calls `raw.slice(raw.indexOf("=") + 1)` (as `expression`).
    - If `/["']\s*["']/.test(expression)`, updates `dynamic = true`.
    - Calls `expression.replace(/(["'])([\w.,\s]+)\1/g, (_, _quote, value: string) => { modules.push…` (as `literal`).
    - If `!/^[[\](),\s]*$/.test(literal)`, updates `dynamic = true`.
- Returns `{ modules, dynamic }`.

*Source: [python-evidence.ts:206–227](../../../../../packages/vibestack/src/testing/python-evidence.ts#L206-L227)*

### `pythonTestReach(code, ignored)`

*Takes `code: readonly string[]`, `ignored: ReadonlySet<string>`; returns `(first: number, last: number) => boolean`.*

- Computes `bindings` as `new Map<string, "gen" | "app">()`.
- **For const { module, binding } of pythonImports(code):**
  - Computes `top` as `module.split(".")[0]`.
  - **If** `top` is "gen":
    - Saves `binding` in `bindings`.
  - **Otherwise:**
    - If `ignored` does not contain `top`, saves `binding` in `bindings`.
- Computes `helpers` as `new Map<string, [number, number]>()`.
- **For let i = 0; i < code.length; i++:**
  - Computes `name` as `/^(?:async\s+)?(?:def|class)\s+(\w+)/.exec(code[i]!)?.[1]`.
  - If `name` is missing or false or `name.startsWith("test")`, reads `continue;`.
  - Computes `j` as `i + 1`.
  - **For j < code.length && (!code[j]!.trim() || indentation(code[j]…:**
    - Increments `j`.
  - Saves `name` in `helpers`.
- Computes `gen` as `false`.
- Computes `seen` as `new Set<string>()`.
- Computes `ranges` as `[[first, last]]`.
- **For const [start, end] of ranges:**
  - **For const line of code.slice(start - 1, end):**
    - If `/^\s*(?:from|import)\b/.test(line)`, reads `continue;`.
    - **For const [name] of line.matchAll(/(?<![.\w])[A-Za-z_]\w*/g):**
      - If `seen` already contains `name`, reads `continue;`.
      - Calls `seen.add(name)`.
      - Calls `bindings.get(name)` (as `binding`).
      - Returns `false` if `binding` is "app".
      - If `binding` is "gen", updates `gen = true`.
      - Calls `helpers.get(name)` (as `helper`).
      - If `helper`, calls `ranges.push(helper)`.
- Returns `gen`.

*Source: [python-evidence.ts:229–264](../../../../../packages/vibestack/src/testing/python-evidence.ts#L229-L264)*
