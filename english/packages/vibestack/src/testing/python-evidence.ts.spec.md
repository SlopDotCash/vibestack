# python-evidence.ts

*Source: [packages/vibestack/src/testing/python-evidence.ts](../../../../../packages/vibestack/src/testing/python-evidence.ts) · TypeScript · rev `f3812e4c2306`*

## Types & Contracts

- **`PythonSource`** *(interface)* — `code: string[]`, `comments: [number, number][]`, `docstrings: [number, number][]` · [python-evidence.ts:5–9](../../../../../packages/vibestack/src/testing/python-evidence.ts#L5-L9)
- **`PythonTestSpan`** *(interface)* — `name: string`, `startLine: number`, `endLine: number`, `inactive?: boolean` · [python-evidence.ts:80–85](../../../../../packages/vibestack/src/testing/python-evidence.ts#L80-L85)

## Behavior

### `PYTEST_CONFIG_FILES`

*Returns `ReadonlySet<string>`.*

Sets `PYTEST_CONFIG_FILES` to `new Set([ "pytest.toml", ".pytest.toml", "pytest.ini", ".pytest.ini", "pyproject.to…`.

*Source: [python-evidence.ts:1–3](../../../../../packages/vibestack/src/testing/python-evidence.ts#L1-L3)*

### `scanPythonLines(lines)`

*Takes `lines` (`readonly string[]`); returns `PythonSource`.*

- Sets `result` to `{ code: [], comments: [], docstrings: [] }`.
- Sets `quote` to `""`.
- Sets `docStart` to `undefined`.
- Sets `allowsDoc` to `true`.
- Sets `offset` to `0`.
- Sets `header` to `""`.
- **For each `raw` in `lines`:**
  - Sets `code` to `""`.
  - **For let i = 0; i < raw.length; :**
    - Sets `ch` to `raw[i]`.
    - **If** `quote`:
      - **If** `ch` is "\\":
        - Updates `i += 2`.
        - Skips to the next iteration.
      - **If** `raw` does not start with `quote, i`:
        - Increments `i`.
        - Skips to the next iteration.
      - Updates `i += quote.length`.
      - If `docStart` is present and `/^\s*(?:#.*)?$/.test(raw.slice(i))`, appends `[docStart, offset + i]` to `result.docstrings`.
      - Updates `quote = ""`.
      - Updates `docStart = undefined`.
      - Skips to the next iteration.
    - **If** `ch` is "#":
      - Appends `[offset + i, offset + raw.length]` to `result.comments`.
      - Exits the loop.
    - **If** `ch` is '"' or `ch` is "'":
      - Updates `quote = raw.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch`.
      - If `allowsDoc` and `quote.length` is `3` and `/^\s*[ru]?$/i.test(code)`, updates `docStart = offset + i`.
      - Updates `allowsDoc = false`.
      - Updates `code += " "`.
      - Updates `i += quote.length`.
      - Skips to the next iteration.
    - Updates `code += ch`.
    - Increments `i`.
  - **If** `code.trim()`:
    - **If** `/^(?:async\s+)?(?:def|class)\s/.test(code.trim())`:
      - Updates `header = code.trim()`.
    - **Otherwise:**
      - If `header`, updates `header += code.trim()`.
    - Updates `allowsDoc = header.endsWith(":")`.
    - If `allowsDoc` or `header.includes("):")`, updates `header = ""`.
  - Appends `code` to `result.code`.
  - Updates `offset += raw.length + 1`.
- Returns `result`.

*Source: [python-evidence.ts:11–56](../../../../../packages/vibestack/src/testing/python-evidence.ts#L11-L56)*

### `pythonStatements(code)`

*Takes `code` (`readonly string[]`); returns `{ line: number; end: number; text: string; }[]`.*

- Sets `statements` to `[]`.
- Sets `depth` to `0`.
- Sets `text` to `""`.
- Sets `line` to `1`.
- **For let i = 0; i < code.length; i++:**
  - Calls `code[i]!.trimEnd()` (as `raw`).
  - If `text` is missing or false, updates `line = i + 1`.
  - **For each `ch` in `raw`:**
    - If `"([{".includes(ch)`, increments `depth`.
    - If `")]}".includes(ch)`, updates `depth = Math.max(0, depth - 1)`.
  - Calls `raw.endsWith("\\")` (as `continued`).
  - Updates `text += text ? " " + raw.trimStart() : raw`.
  - If `continued`, updates `text = text.slice(0, -1)`.
  - If `continued` or `depth`, skips to the next iteration.
  - If `text.trim()`, appends `{ line, end: i + 1, text }` to `statements`.
  - Updates `text = ""`.
- Returns `statements`.

*Source: [python-evidence.ts:58–78](../../../../../packages/vibestack/src/testing/python-evidence.ts#L58-L78)*

### `indentation(text)`

*Takes `text` (`string`); returns `number`.*

Returns `text.length - text.trimStart().length`.

*Source: [python-evidence.ts:90](../../../../../packages/vibestack/src/testing/python-evidence.ts#L90)*

### `inlineBody(definition)`

*Takes `definition` (`string`); returns `string`.*

- Sets `depth` to `0`.
- **For let i = 0; i < definition.length; i++:**
  - Sets `ch` to `definition[i]`.
  - **If** `"([{".includes(ch)`:
    - Increments `depth`.
  - **Otherwise:**
    - **If** `")]}".includes(ch)`:
      - Decrements `depth`.
    - **Otherwise:**
      - If `depth` is missing or false and `ch` is ":", returns the result of `definition.slice(i + 1).trim()`.
- Returns `""`.

*Source: [python-evidence.ts:92–101](../../../../../packages/vibestack/src/testing/python-evidence.ts#L92-L101)*

### `scanPythonTestDefs(lines, code?)`

*Takes `lines` (`readonly string[]`) and optional `code` (`readonly string[]`); returns `PythonTestSpan[]`.*

- Calls `pythonStatements(code)` (as `statements`).
- Sets `spans` to `[]`.
- Sets `parents` to `[]`.
- Sets `aliases` to `new Map<string, string>()`.
- **For each `{ line, module, member, bindi…` in `pythonImports(code)`:**
  - If `!/^(?:pytest|pytest_asyncio|unittest)$/.test(module)` or `indentation(code[line - 1]!)`, skips to the next iteration.
  - Saves `binding` in `aliases`.
- Sets `canonical` to `(s: string) => aliases.size ? s.replace(/(?<![.\w])[A-Za-z_]\w*/g, (name) => aliase…`.
- Sets `decoratorStart` to `undefined`.
- Sets `disabled` to `false`.
- Sets `fixture` to `false`.
- Sets `moduleDisabled` to `false`.
- Sets `declared` to `new Map<string, PythonTestSpan>()`.
- **For let i = 0; i < statements.length; i++:**
  - Sets `{ line, end, text }` to `statements[i]`.
  - Calls `indentation(text)` (as `indent`).
  - Calls `text.trimStart()` (as `trimmed`).
  - **For parents.length && parents.at(-1)!.indent >= indent:**
    - Calls `parents.pop()`.
  - **If** `trimmed` starts with `"@"`:
    - Updates `decoratorStart ??= line`.
    - Calls `canonical(trimmed.slice(1).trim())` (as `decorator`).
    - Updates `disabled ||= inactiveMark.exec(decorator)?.index === 0 || unittestSkip.t…`.
    - Updates `fixture ||= /^(?:pytest|pytest_asyncio)\.fixture\b/.test(decorator)`.
    - Skips to the next iteration.
  - Calls `/^(?:(\w+(?:\.\w+)*)\.)?__test__\s*=\s*False\b/.exec(trimmed)` (as `flag`).
  - Sets `mark` to `/^pytestmark\s*=\s*(.*)/.exec(trimmed)?.[1]`.
  - **If** `flag` or `mark` and `inactiveMark.test(canonical(mark))`:
    - Calls `parents.map((p) => p.name)` (as `scope`).
    - **If** `flag?.[1]`:
      - Appends `...flag[1].split(".")` to `scope`.
    - **Otherwise:**
      - **If** `parents.length`:
        - Updates `parents.at(-1)!.inactive = true`.
      - **Otherwise:**
        - Updates `moduleDisabled = true`.
    - Calls `scope.join("::")` (as `prefix`).
    - **For each `span` in `spans`:**
      - If `prefix` is missing or false or `span.name` is `prefix` or `span.name` starts with `prefix + "::"`, updates `span.inactive = true`.
  - **If** `/^if\s+(?:False|0|(?:typing\.)?TYPE_CHECKING)\s*:/.test(trimmed)`:
    - **For i + 1 < statements.length && indentation(statements[i + 1]!…:**
      - Increments `i`.
    - Skips to the next iteration.
  - Sets `startLine` to `decoratorStart ?? line`.
  - Sets `isFixture` to `fixture`.
  - Updates `fixture = false`.
  - Sets `inactive` to `disabled || moduleDisabled || parents.some((p) => p.inactive)`.
  - Updates `decoratorStart = undefined`.
  - Updates `disabled = false`.
  - Calls `/^class\s+([A-Za-z_]\w*)/.exec(trimmed)` (as `cls`).
  - **If** `cls`:
    - Appends `{ indent, name: cls[1]!, inactive: inactive || (!cls[1]!.st…` to `parents`.
    - Skips to the next iteration.
  - Calls `/^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(trimmed)` (as `fn`).
  - If `fn` is missing or false, skips to the next iteration.
  - **If** `isFixture` or `!fn[1]!.startsWith("test")`:
    - Appends `{ indent, name: fn[1]!, inactive: true }` to `parents`.
    - Skips to the next iteration.
  - Sets `parts` to `[inlineBody(trimmed)]`.
  - Calls `indentation(statements[i + 1]?.text ?? "")` (as `bodyIndent`).
  - Calls `skipsTest.test(canonical(parts[0]!))` (as `skipped`).
  - Sets `endLine` to `end`.
  - **For let j = i + 1; j < statements.length && inde…; j++:**
    - Updates `endLine = statements[j]!.end`.
    - Sets `statement` to `statements[j]!.text`.
    - Appends `statement.trim()` to `parts`.
    - If `indentation(statement)` is `bodyIndent`, updates `skipped ||= skipsTest.test(canonical(statement))`.
    - Updates `i = j`.
  - **For endLine < lines.length && indentation(lines[endLine]!) > in…:**
    - Increments `endLine`.
  - Calls `parts.filter(Boolean)` (as `body`).
  - Calls `body.every((s) => /^(?:pass|\.\.\.|return(?: None)?|assert\s+True(?:\s*,.*)?|assert\s+(…` (as `empty`).
  - Calls `[...parents.map((p) => p.name), fn[1]!].join("::")` (as `name`).
  - Calls `declared.get(name)` (as `previous`).
  - If `previous`, updates `previous.inactive = true`.
  - Sets `span` to `{ name, startLine, endLine, ...(inactive || empty || skipped ? { inactive: true } :…`.
  - Saves `name` in `declared`.
  - Appends `span` to `spans`.
- Returns `spans`.

*Source: [python-evidence.ts:103–183](../../../../../packages/vibestack/src/testing/python-evidence.ts#L103-L183)*

### `pythonImports(code)`

*Takes `code` (`readonly string[]`); returns `{ line: number; module: string; binding: string; member?: string; }[]`.*

- Sets `imports` to `[]`.
- **For each `{ line, text }` in `pythonStatements(code)`:**
  - **For each `piece` in `text.split(";")`:**
    - Calls `/(?:^|:)\s*(?:from\s+([.\w\s]+?)\s+)?import\b\s*(.+)$/.exec(piece)` (as `statement`).
    - If `statement` is missing or false, skips to the next iteration.
    - Calls `statement[1]?.replace(/\s+/g, "")` (as `from`).
    - **For each `item` in `statement[2]!.replace(/[()]/g, "").split(",")`:**
      - Calls `item.trim().replace(/\s*\.\s*/g, ".").split(/\s+as\s+/)` (as `[name, alias]`).
      - If `name` is missing or false, skips to the next iteration.
      - Sets `module` to ``gen.${name}`` when `from` is "gen", otherwise `from ?? name`.
      - Appends `{ line, module, binding: alias ?? (from ? name : name.split…` to `imports`.
- Returns `imports`.

*Source: [python-evidence.ts:185–204](../../../../../packages/vibestack/src/testing/python-evidence.ts#L185-L204)*

### `pytestPlugins(lines, code)`

*Takes `lines` (`readonly string[]`) and `code` (`readonly string[]`); returns `{ modules: string[]; dynamic: boolean; }`.*

- Sets `modules` to `[]`.
- Sets `dynamic` to `false`.
- **If** `code.some((s) => s.includes("pytest_plugins"))`:
  - **For each `{ line, end, text }` in `pythonStatements(code)`:**
    - If `!/\bpytest_plugins\b/.test(text)`, skips to the next iteration.
    - **If** `!/^\s*pytest_plugins\s*(?::[^=]+)?=\s*[[\](),\s]*$/.test(text)`:
      - Updates `dynamic = true`.
      - Skips to the next iteration.
    - Calls `lines.slice(line - 1, end).map((s) => s.split("#", 1)[0]!).join(" ")` (as `raw`).
    - Calls `raw.slice(raw.indexOf("=") + 1)` (as `expression`).
    - If `/["']\s*["']/.test(expression)`, updates `dynamic = true`.
    - Calls `expression.replace(/(["'])([\w.,\s]+)\1/g, (_, _quote, value: string) => { modules.push…` (as `literal`).
    - If `!/^[[\](),\s]*$/.test(literal)`, updates `dynamic = true`.
- Returns `{ modules, dynamic }`.

*Source: [python-evidence.ts:206–227](../../../../../packages/vibestack/src/testing/python-evidence.ts#L206-L227)*

### `pythonTestReach(code, ignored)`

*Takes `code` (`readonly string[]`) and `ignored` (`ReadonlySet<string>`); returns `(first: number, last: number) => boolean`.*

- Sets `bindings` to `new Map<string, "gen" | "app">()`.
- **For each `{ module, binding }` in `pythonImports(code)`:**
  - Sets `top` to `module.split(".")[0]`.
  - **If** `top` is "gen":
    - Saves `binding` in `bindings`.
  - **Otherwise:**
    - If `ignored` does not contain `top`, saves `binding` in `bindings`.
- Sets `helpers` to `new Map<string, [number, number]>()`.
- **For let i = 0; i < code.length; i++:**
  - Sets `name` to `/^(?:async\s+)?(?:def|class)\s+(\w+)/.exec(code[i]!)?.[1]`.
  - If `name` is missing or false or `name` starts with `"test"`, skips to the next iteration.
  - Sets `j` to `i + 1`.
  - **For j < code.length && (!code[j]!.trim() || indentation(code[j]…:**
    - Increments `j`.
  - Saves `name` in `helpers`.
- Sets `gen` to `false`.
- Sets `seen` to `new Set<string>()`.
- Sets `ranges` to `[[first, last]]`.
- **For each `[start, end]` in `ranges`:**
  - **For each `line` in `code.slice(start - 1, end)`:**
    - If `/^\s*(?:from|import)\b/.test(line)`, skips to the next iteration.
    - **For each `[name]` in `line.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)`:**
      - If `seen` already contains `name`, skips to the next iteration.
      - Calls `seen.add(name)`.
      - Calls `bindings.get(name)` (as `binding`).
      - Returns `false` if `binding` is "app".
      - If `binding` is "gen", updates `gen = true`.
      - Calls `helpers.get(name)` (as `helper`).
      - If `helper`, appends `helper` to `ranges`.
- Returns `gen`.

*Source: [python-evidence.ts:229–264](../../../../../packages/vibestack/src/testing/python-evidence.ts#L229-L264)*
