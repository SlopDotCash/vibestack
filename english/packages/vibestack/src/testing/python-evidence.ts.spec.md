# python-evidence.ts

*Source: [packages/vibestack/src/testing/python-evidence.ts](../../../../../packages/vibestack/src/testing/python-evidence.ts) · TypeScript · rev `f3812e4c2306`*

## Overview

```mermaid
flowchart LR
    scanPythonTestDefs["scanPythonTestDefs"]
    pythonStatements["pythonStatements"]
    indentation["indentation"]
    scanPythonTestDefs --> pythonStatements
    scanPythonTestDefs --> indentation
```

## Data Shapes & Contracts

### `PythonSource` *(Data Shape)* · [python-evidence.ts:5–9](../../../../../packages/vibestack/src/testing/python-evidence.ts#L5-L9)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **code** | list of text | required |
| **comments** | list of `[number, number]` | required |
| **docstrings** | list of `[number, number]` | required |

### `PythonTestSpan` *(Data Shape)* · [python-evidence.ts:80–85](../../../../../packages/vibestack/src/testing/python-evidence.ts#L80-L85)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **startLine** | number | required |
| **endLine** | number | required |
| **inactive** | yes/no flag | optional |

## Behavior

### `PYTEST_CONFIG_FILES`

*Returns set of text.*

Sets the pytest config files (`PYTEST_CONFIG_FILES`) to `new Set([ "pytest.toml", ".pytest.toml", "pytest.ini", ".pytest.ini", "pyproject.to…`.

*Source: [python-evidence.ts:1–3](../../../../../packages/vibestack/src/testing/python-evidence.ts#L1-L3)*

### `scanPythonLines(lines)`

*Takes `lines` (list of text); returns `PythonSource`.*

```mermaid
flowchart TD
    s1(["scanPythonLines"])
    s2["Set result"]
    s1 --> s2
    s3["Set quote"]
    s2 --> s3
    s4["Set doc start"]
    s3 --> s4
    s5["Set allows doc"]
    s4 --> s5
    s6["Set offset"]
    s5 --> s6
    s7["Set header"]
    s6 --> s7
    s8["For each raw in lines"]
    s7 --> s8
    s9(["Return result"])
    s8 --> s9
```

- Sets the result to `{ code: [], comments: [], docstrings: [] }`.
- Sets the quote to "".
- Sets the doc start to nothing (`undefined`).
- Sets the allows doc to true.
- Sets the offset to 0.
- Sets the header to "".
- Walks through each raw in the lines:
  - Sets the code to "".
  - For let i = 0; i < raw.length; :
    - Sets the ch to the entry for `i` in raw.
    - When the quote exists:
      - When the ch is "\\":
        - Updates `i += 2`.
        - Skips to the next iteration.
      - When the raw does not start with quote, i:
        - Increments `i`.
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
    - Increments `i`.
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

*Takes `code` (list of text); returns list of `{ line: number; end: number; text: string; }`.*

```mermaid
flowchart TD
    s1(["pythonStatements"])
    s2["Set statements"]
    s1 --> s2
    s3["Set depth"]
    s2 --> s3
    s4["Set text"]
    s3 --> s4
    s5["Set line"]
    s4 --> s5
    s6["For let i = 0; i code.length; i++"]
    s5 --> s6
    s7(["Return statements"])
    s6 --> s7
```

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

*Takes `text` (text); returns number.*

Returns `text.length - text.trimStart().length`.

*Source: [python-evidence.ts:90](../../../../../packages/vibestack/src/testing/python-evidence.ts#L90)*

### `inlineBody(definition)`

*Takes `definition` (text); returns text.*

```mermaid
flowchart TD
    s1(["inlineBody"])
    s2["Set depth"]
    s1 --> s2
    s3["For let i = 0; i definition.length; i++"]
    s2 --> s3
    s4(["Return "])
    s3 --> s4
```

- Sets the depth to 0.
- For let i = 0; i < definition.length; i++:
  - Sets the ch to the entry for `i` in definition.
  - When `"([{".includes(ch)`:
    - Increments the depth.
  - Otherwise:
    - When `")]}".includes(ch)`:
      - Decrements the depth.
    - Otherwise:
      - If the depth is missing and the ch is ":", trims whitespace from `definition.slice(i + 1)`.
- Returns "".

*Source: [python-evidence.ts:92–101](../../../../../packages/vibestack/src/testing/python-evidence.ts#L92-L101)*

### `scanPythonTestDefs(lines, code?)`

*Takes `lines` (list of text) and optional `code` (list of text); returns list of `PythonTestSpan`.*

- Calls `pythonStatements(code)`.
- Sets the spans to an empty list.
- Sets the parents to an empty list.
- Sets the aliases to `new Map<string, string>()`.
- Walks through each item in `pythonImports(code)`:
  - If `/^(?:pytest|pytest_asyncio|unittest)$/.test(module)` or `indentation(code[line - 1]!)`, saves the binding in the aliases.
- Helper **`canonical(s)`** — Returns `aliases.size ? s.replace(/(?<![.\w])[A-Za-z_]\w*/g, (name) => aliases.get(name) ?? name) …`.
- Sets the decorator start to nothing (`undefined`).
- Sets the disabled to false.
- Sets the fixture to false.
- Sets the module disabled to false.
- Sets the declared to `new Map<string, PythonTestSpan>()`.
- For let i = 0; i < statements.length; i++:
  - Sets `{ line, end, text }` to the entry for `i` in statements.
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
    - Extracts each item's name from the parents.
    - When `flag?.[1]`:
      - Appends `...flag[1].split(".")` to the scope.
    - Otherwise:
      - When `parents.length`:
        - Updates `parents.at(-1)!.inactive = true`.
      - Otherwise:
        - Updates the module disabled to true.
    - Joins `scope` with "::".
    - Walks through each span in the spans:
      - If the prefix is missing or its name is the prefix or its name starts with prefix + "::", updates `span.inactive = true`.
  - When `/^if\s+(?:False|0|(?:typing\.)?TYPE_CHECKING)\s*:/.test(trimmed)`:
    - While `i + 1` is below the statements' length and `indentation(statements[i + 1]!…`:
      - Increments `i`.
    - Skips to the next iteration.
  - Sets the start line to the decorator start (falling back to the line).
  - Sets the is fixture to the fixture.
  - Updates the fixture to false.
  - Sets the inactive to `disabled || moduleDisabled || parents.some((p) => p.inactive)`.
  - Updates the decorator start to nothing (`undefined`).
  - Updates the disabled to false.
  - Calls `/^class\s+([A-Za-z_]\w*)/.exec(trimmed)`.
  - When the cls exists:
    - Appends an object containing `indent` and `inactive` to the parents.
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
      - Updates `i` to `j`.
    - While the end line is below the lines' length and `indentation(lines[endLine]!) > in…`:
      - Increments the end line.
    - Filters the parts to items `Boolean`.
    - Checks whether every item in the body satisfies `/^(?:pass|\.\.\.|return(?: None)?|assert\s+True(?:\s…`.
    - Joins `[...parents.map((p) => p.name), fn[1]!]` with "::".
    - Looks up the name in the declared.
    - If the previous exists, updates `previous.inactive = true`.
    - Sets the span to an object containing `name`, `endLine`, and `inactive`.
    - Saves the name in the declared.
    - Appends the span to the spans.
- Returns the spans.

*Source: [python-evidence.ts:103–183](../../../../../packages/vibestack/src/testing/python-evidence.ts#L103-L183)*

### `pythonImports(code)`

*Takes `code` (list of text); returns list of `{ line: number; module: string; binding: string; member?: string; }`.*

```mermaid
flowchart TD
    s1(["pythonImports"])
    s2["Set imports"]
    s1 --> s2
    s3["For each { line, text } in pythonStatements(c…"]
    s2 --> s3
    s4(["Return imports"])
    s3 --> s4
```

- Sets the imports to an empty list.
- Walks through each item in `pythonStatements(code)`:
  - Walks through each piece in `text.split(";")`:
    - Calls `/(?:^|:)\s*(?:from\s+([.\w\s]+?)\s+)?import\b\s*(.+)$/.exec(piece)`.
    - When the statement exists:
      - Calls `statement[1]?.replace(/\s+/g, "")`.
      - Walks through each item in `statement[2]!.replace(/[()]/g, "").split(",")`:
        - Splits `item.trim().replace(/\s*\.\s*/g, ".")` on /\s+as\s+/.
        - When the name exists:
          - Sets the module to ``gen.${name}`` when the from is "gen", otherwise the from (falling back to the name).
          - Appends an object containing `line` and `binding` to the imports.
- Returns the imports.

*Source: [python-evidence.ts:185–204](../../../../../packages/vibestack/src/testing/python-evidence.ts#L185-L204)*

### `pytestPlugins(lines, code)`

*Takes `lines` (list of text) and `code` (list of text); returns `{ modules: string[]; dynamic: boolean; }`.*

```mermaid
flowchart TD
    s1(["pytestPlugins"])
    s2["Set modules"]
    s1 --> s2
    s3["Set dynamic"]
    s2 --> s3
    s4{"code.some((s) = s.includes(pytest_plugins))?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return { modules, dynamic }"])
    s4 --> s6
```

- Sets the modules to an empty list.
- Sets the dynamic to false.
- When `code.some((s) => s.includes("pytest_plugins"))`:
  - Walks through each item in `pythonStatements(code)`:
    - When `/\bpytest_plugins\b/.test(text)`:
      - When `!/^\s*pytest_plugins\s*(?::[^=]+)?=\s*[[\](),\s]*$/.test(text)`:
        - Updates the dynamic to true.
        - Skips to the next iteration.
      - Joins `lines.slice(line - 1, end).map((s) => s.split("#", 1)[0]!)` with " ".
      - Calls `raw.slice(raw.indexOf("=") + 1)`.
      - If `/["']\s*["']/.test(expression)`, updates the dynamic to true.
      - Calls `expression.replace(/(["'])([\w.,\s]+)\1/g, (_, _quote, value: string) => { modules.push…`.
      - If `!/^[[\](),\s]*$/.test(literal)`, updates the dynamic to true.
- Returns `modules` and `dynamic`.

*Source: [python-evidence.ts:206–227](../../../../../packages/vibestack/src/testing/python-evidence.ts#L206-L227)*

### `pythonTestReach(code, ignored)`

*Takes `code` (list of text) and `ignored` (set of text); returns function returning yes/no flag.*

```mermaid
flowchart TD
    s1(["pythonTestReach"])
    s2["Set bindings"]
    s1 --> s2
    s3["For each { module, binding } in pythonImports…"]
    s2 --> s3
    s4["Set helpers"]
    s3 --> s4
    s5["For let i = 0; i code.length; i++"]
    s4 --> s5
    s6["Set gen"]
    s5 --> s6
    s7["Set seen"]
    s6 --> s7
    s8["Set ranges"]
    s7 --> s8
    s9["For each [start, end] in ranges"]
    s8 --> s9
    s10(["Return gen"])
    s9 --> s10
```

- Sets the bindings to `new Map<string, "gen" | "app">()`.
- Walks through each item in `pythonImports(code)`:
  - Sets the top to `module.split(".")[0]`.
  - When the top is "gen":
    - Saves the binding in the bindings.
  - Otherwise:
    - If the ignored does not contain the top, saves the binding in the bindings.
- Sets the helpers to `new Map<string, [number, number]>()`.
- For let i = 0; i < code.length; i++:
  - Sets the name to `/^(?:async\s+)?(?:def|class)\s+(\w+)/.exec(code[i]!)?.[1]`.
  - When the name exists or the name starts with "test":
    - Sets `j` to `i + 1`.
    - While `j` is below the code's length and `(!code[j]!.trim() || indentation(code[j]…`:
      - Increments `j`.
    - Saves the name in the helpers.
- Sets the gen to false.
- Sets the seen to `new Set<string>()`.
- Sets the ranges to `[[first, last]]`.
- Walks through each entry (`start` and `end`) in the ranges:
  - Walks through each line in `code.slice(start - 1, end)`:
    - When `!(/^\s*(?:from|import)\b/.test(line))`:
      - Walks through each entry (, and `name`) in `line.matchAll(/(?<![.\w])[A-Za-z_]\w*/g)`:
        - When `!(seen.has(name))`:
          - Adds the name to the seen.
          - Looks up the name in the bindings.
          - Returns false if the binding is "app".
          - If the binding is "gen", updates the gen to true.
          - Looks up the name in the helpers.
          - If the helper exists, appends the helper to the ranges.
- Returns the gen.

*Source: [python-evidence.ts:229–264](../../../../../packages/vibestack/src/testing/python-evidence.ts#L229-L264)*
