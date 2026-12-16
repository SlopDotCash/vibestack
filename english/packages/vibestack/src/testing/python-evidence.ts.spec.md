# python-evidence.ts

*Source: [packages/vibestack/src/testing/python-evidence.ts](../../../../../packages/vibestack/src/testing/python-evidence.ts) · TypeScript · rev `f3812e4c2306`*

## Types & Contracts

- **`PythonSource`** *(interface)* — `code: string[]`, `comments: [number, number][]`, `docstrings: [number, number][]` · [python-evidence.ts:5–9](../../../../../packages/vibestack/src/testing/python-evidence.ts#L5-L9)
- **`PythonTestSpan`** *(interface)* — `name: string`, `startLine: number`, `endLine: number`, `inactive?: boolean` · [python-evidence.ts:80–85](../../../../../packages/vibestack/src/testing/python-evidence.ts#L80-L85)

## Behavior

### `PYTEST_CONFIG_FILES`

*Returns `ReadonlySet<string>`.*

Sets the pytest config files (`PYTEST_CONFIG_FILES`) to `new Set([ "pytest.toml", ".pytest.toml", "pytest.ini", ".pytest.ini", "pyproject.to…`.

*Source: [python-evidence.ts:1–3](../../../../../packages/vibestack/src/testing/python-evidence.ts#L1-L3)*

### `scanPythonLines(lines)`

*Takes `lines` (`readonly string[]`); returns `PythonSource`.*

- Sets the result to `{ code: [], comments: [], docstrings: [] }`.
- Sets the quote to "".
- Sets the doc start to nothing (`undefined`).
- Sets the allows doc to true.
- Sets the offset to 0.
- Sets the header to "".
- Walks through each raw in the lines:
  - Sets the code to "".
  - For let i = 0; i < raw.length; :
    - Sets the ch to the entry for the i in raw.
    - When the quote exists:
      - When the ch is "\\":
        - Updates `i += 2`.
        - Skips to the next iteration.
      - When the raw does not start with quote, i:
        - Increments the i.
        - Skips to the next iteration.
      - Updates `i += quote.length`.
      - If the doc start is present and `/^\s*(?:#.*)?$/.test(raw.slice(i))`, appends `[docStart, offset + i]` to the result's docstrings.
      - Updates the quote to "".
      - Updates the doc start to nothing (`undefined`).
      - Skips to the next iteration.
    - When the ch is "#":
      - Appends `[offset + i, offset + raw.length]` to the result's comments.
      - Exits the loop.
    - When the ch is '"' or the ch is "'":
      - Updates the quote to `raw.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch`.
      - If the allows doc exists and the quote's length is 3 and `/^\s*[ru]?$/i.test(code)`, updates the doc start to `offset + i`.
      - Updates the allows doc to false.
      - Updates `code += " "`.
      - Updates `i += quote.length`.
      - Skips to the next iteration.
    - Updates `code += ch`.
    - Increments the i.
  - When `code.trim()`:
    - When `/^(?:async\s+)?(?:def|class)\s/.test(code.trim())`:
      - Updates the header to `code.trim()`.
    - Otherwise:
      - If the header exists, updates `header += code.trim()`.
    - Updates the allows doc to `header.endsWith(":")`.
    - If the allows doc exists or `header.includes("):")`, updates the header to "".
  - Appends the code to the result's code.
  - Updates `offset += raw.length + 1`.
- Returns the result.

*Source: [python-evidence.ts:11–56](../../../../../packages/vibestack/src/testing/python-evidence.ts#L11-L56)*

### `pythonStatements(code)`

*Takes `code` (`readonly string[]`); returns `{ line: number; end: number; text: string; }[]`.*

- Sets the statements to an empty list.
- Sets the depth to 0.
- Sets the text to "".
- Sets the line to 1.
- For let i = 0; i < code.length; i++:
  - Calls `code[i]!.trimEnd()`.
  - If the text is missing, updates the line to `i + 1`.
  - Walks through each ch in the raw:
    - If `"([{".includes(ch)`, increments the depth.
    - If `")]}".includes(ch)`, updates the depth to `Math.max(0, depth - 1)`.
  - Calls `raw.endsWith("\\")`.
  - Updates `text += text ? " " + raw.trimStart() : raw`.
  - If the continued exists, updates the text to `text.slice(0, -1)`.
  - When `!(continued || depth)`:
    - If `text.trim()`, appends `{ line, end: i + 1, text }` to the statements.
    - Updates the text to "".
- Returns the statements.

*Source: [python-evidence.ts:58–78](../../../../../packages/vibestack/src/testing/python-evidence.ts#L58-L78)*

### `indentation(text)`

*Takes `text` (`string`); returns `number`.*

Returns `text.length - text.trimStart().length`.

*Source: [python-evidence.ts:90](../../../../../packages/vibestack/src/testing/python-evidence.ts#L90)*

### `inlineBody(definition)`

*Takes `definition` (`string`); returns `string`.*

- Sets the depth to 0.
- For let i = 0; i < definition.length; i++:
  - Sets the ch to the entry for the i in definition.
  - When `"([{".includes(ch)`:
    - Increments the depth.
  - Otherwise:
    - When `")]}".includes(ch)`:
      - Decrements the depth.
    - Otherwise:
      - If the depth is missing and the ch is ":", delegates to `definition.slice(i + 1).trim()`.
- Returns "".

*Source: [python-evidence.ts:92–101](../../../../../packages/vibestack/src/testing/python-evidence.ts#L92-L101)*

### `scanPythonTestDefs(lines, code?)`

*Takes `lines` (`readonly string[]`) and optional `code` (`readonly string[]`); returns `PythonTestSpan[]`.*

- Calls `pythonStatements(code)`.
- Sets the spans to an empty list.
- Sets the parents to an empty list.
- Sets the aliases to whether `new Map<string, string>()`.
- For each `{ line, module, member, bindi…` in `pythonImports(code)`:
  - If `/^(?:pytest|pytest_asyncio|unittest)$/.test(module)` or `indentation(code[line - 1]!)`, saves the binding in the aliases.
- Sets the canonical to `(s: string) => aliases.size ? s.replace(/(?<![.\w])[A-Za-z_]\w*/g, (name) => aliase…`.
- Sets the decorator start to nothing (`undefined`).
- Sets the disabled to false.
- Sets the fixture to false.
- Sets the module disabled to false.
- Sets the declared to whether `new Map<string, PythonTestSpan>()`.
- For let i = 0; i < statements.length; i++:
  - Sets `{ line, end, text }` to the entry for the i in statements.
  - Calls `indentation(text)`.
  - Calls `text.trimStart()`.
  - While `parents.length` and `parents.at(-1)!.indent >= indent`:
    - Calls `parents.pop()`.
  - When the trimmed starts with "@":
    - Updates `decoratorStart ??= line`.
    - Calls `canonical(trimmed.slice(1).trim())`.
    - Updates `disabled ||= inactiveMark.exec(decorator)?.index === 0 || unittestSkip.t…`.
    - Updates `fixture ||= /^(?:pytest|pytest_asyncio)\.fixture\b/.test(decorator)`.
    - Skips to the next iteration.
  - Calls `/^(?:(\w+(?:\.\w+)*)\.)?__test__\s*=\s*False\b/.exec(trimmed)`.
  - Sets the mark to `/^pytestmark\s*=\s*(.*)/.exec(trimmed)?.[1]`.
  - When the flag exists or the mark exists and `inactiveMark.test(canonical(mark))`:
    - Calls `parents.map((p) => p.name)`.
    - When `flag?.[1]`:
      - Appends `...flag[1].split(".")` to the scope.
    - Otherwise:
      - When `parents.length`:
        - Updates `parents.at(-1)!.inactive = true`.
      - Otherwise:
        - Updates the module disabled to true.
    - Calls `scope.join("::")`.
    - Walks through each span in the spans:
      - If the prefix is missing or its name is the prefix or its name starts with prefix + "::", updates `span.inactive = true`.
  - When `/^if\s+(?:False|0|(?:typing\.)?TYPE_CHECKING)\s*:/.test(trimmed)`:
    - While `i + 1` is below the statements' length and `indentation(statements[i + 1]!…`:
      - Increments the i.
    - Skips to the next iteration.
  - Sets the start line to `decoratorStart ?? line`.
  - Sets the is fixture to the fixture.
  - Updates the fixture to false.
  - Sets the inactive to `disabled || moduleDisabled || parents.some((p) => p.inactive)`.
  - Updates the decorator start to nothing (`undefined`).
  - Updates the disabled to false.
  - Calls `/^class\s+([A-Za-z_]\w*)/.exec(trimmed)`.
  - When the cls exists:
    - Appends whether `{ indent, name: cls[1]!, inactive: inactive || (!cls[1]!.st…` to the parents.
    - Skips to the next iteration.
  - Calls `/^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(trimmed)`.
  - When the function exists:
    - When the is fixture exists or `!fn[1]!.startsWith("test")`:
      - Appends `{ indent, name: fn[1]!, inactive: true }` to the parents.
      - Skips to the next iteration.
    - Sets the parts to `[inlineBody(trimmed)]`.
    - Calls `indentation(statements[i + 1]?.text ?? "")`.
    - Calls `skipsTest.test(canonical(parts[0]!))`.
    - Sets the end line to the end.
    - For let j = i + 1; j < statements.length && inde…; j++:
      - Updates the end line to `statements[j]!.end`.
      - Sets the statement to `statements[j]!.text`.
      - Appends `statement.trim()` to the parts.
      - If `indentation(statement)` is the body indent, updates `skipped ||= skipsTest.test(canonical(statement))`.
      - Updates the i to the j.
    - While the end line is below the lines' length and `indentation(lines[endLine]!) > in…`:
      - Increments the end line.
    - Calls `parts.filter(Boolean)`.
    - Calls `body.every((s) => /^(?:pass|\.\.\.|return(?: None)?|assert\s+True(?:\s*,.*)?|assert\s+(…`.
    - Calls `[...parents.map((p) => p.name), fn[1]!].join("::")`.
    - Looks up the name in the declared.
    - If the previous exists, updates `previous.inactive = true`.
    - Sets the span to whether `{ name, startLine, endLine, ...(inactive || empty || skipped ? { inactive: true } :…`.
    - Saves the name in the declared.
    - Appends the span to the spans.
- Returns the spans.

*Source: [python-evidence.ts:103–183](../../../../../packages/vibestack/src/testing/python-evidence.ts#L103-L183)*

### `pythonImports(code)`

*Takes `code` (`readonly string[]`); returns `{ line: number; module: string; binding: string; member?: string; }[]`.*

- Sets the imports to an empty list.
- For each `{ line, text }` in `pythonStatements(code)`:
  - Walks through each piece in `text.split(";")`:
    - Calls `/(?:^|:)\s*(?:from\s+([.\w\s]+?)\s+)?import\b\s*(.+)$/.exec(piece)`.
    - When the statement exists:
      - Calls `statement[1]?.replace(/\s+/g, "")`.
      - Walks through each item in `statement[2]!.replace(/[()]/g, "").split(",")`:
        - Calls `item.trim().replace(/\s*\.\s*/g, ".").split(/\s+as\s+/)`.
        - When the name exists:
          - Sets the module to ``gen.${name}`` when the from is "gen", otherwise `from ?? name`.
          - Appends `{ line, module, binding: alias ?? (from ? name : name.split…` to the imports.
- Returns the imports.

*Source: [python-evidence.ts:185–204](../../../../../packages/vibestack/src/testing/python-evidence.ts#L185-L204)*

### `pytestPlugins(lines, code)`

*Takes `lines` (`readonly string[]`) and `code` (`readonly string[]`); returns `{ modules: string[]; dynamic: boolean; }`.*

- Sets the modules to an empty list.
- Sets the dynamic to false.
- When `code.some((s) => s.includes("pytest_plugins"))`:
  - For each `{ line, end, text }` in `pythonStatements(code)`:
    - When `/\bpytest_plugins\b/.test(text)`:
      - When `!/^\s*pytest_plugins\s*(?::[^=]+)?=\s*[[\](),\s]*$/.test(text)`:
        - Updates the dynamic to true.
        - Skips to the next iteration.
      - Calls `lines.slice(line - 1, end).map((s) => s.split("#", 1)[0]!).join(" ")`.
      - Calls `raw.slice(raw.indexOf("=") + 1)`.
      - If `/["']\s*["']/.test(expression)`, updates the dynamic to true.
      - Calls `expression.replace(/(["'])([\w.,\s]+)\1/g, (_, _quote, value: string) => { modules.push…`.
      - If `!/^[[\](),\s]*$/.test(literal)`, updates the dynamic to true.
- Returns `modules` and `dynamic`.

*Source: [python-evidence.ts:206–227](../../../../../packages/vibestack/src/testing/python-evidence.ts#L206-L227)*

### `pythonTestReach(code, ignored)`

*Takes `code` (`readonly string[]`) and `ignored` (`ReadonlySet<string>`); returns `(first: number, last: number) => boolean`.*

- Sets the bindings to whether `new Map<string, "gen" | "app">()`.
- For each `{ module, binding }` in `pythonImports(code)`:
  - Sets the top to `module.split(".")[0]`.
  - When the top is "gen":
    - Saves the binding in the bindings.
  - Otherwise:
    - If the ignored does not contain the top, saves the binding in the bindings.
- Sets the helpers to whether `new Map<string, [number, number]>()`.
- For let i = 0; i < code.length; i++:
  - Sets the name to `/^(?:async\s+)?(?:def|class)\s+(\w+)/.exec(code[i]!)?.[1]`.
  - When the name exists or the name starts with "test":
    - Sets the j to `i + 1`.
    - While the j is below the code's length and `(!code[j]!.trim() || indentation(code[j]…`:
      - Increments the j.
    - Saves the name in the helpers.
- Sets the gen to false.
- Sets the seen to whether `new Set<string>()`.
- Sets the ranges to `[[first, last]]`.
- For each `[start, end]` in `ranges`:
  - Walks through each line in `code.slice(start - 1, end)`:
    - When `!(/^\s*(?:from|import)\b/.test(line))`:
      - For each `[name]` in `line.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)`:
        - When `!(seen.has(name))`:
          - Adds the name to the seen.
          - Looks up the name in the bindings.
          - Returns false if the binding is "app".
          - If the binding is "gen", updates the gen to true.
          - Looks up the name in the helpers.
          - If the helper exists, appends the helper to the ranges.
- Returns the gen.

*Source: [python-evidence.ts:229–264](../../../../../packages/vibestack/src/testing/python-evidence.ts#L229-L264)*
