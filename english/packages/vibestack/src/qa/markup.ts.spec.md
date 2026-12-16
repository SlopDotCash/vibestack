# markup.ts

*Source: [packages/vibestack/src/qa/markup.ts](../../../../../packages/vibestack/src/qa/markup.ts) · TypeScript · rev `d69b7fb4f8f0`*

## Overview

```mermaid
flowchart LR
    htmlBindings["htmlBindings"]
    bind["bind"]
    jsxBindings["jsxBindings"]
    readStoryMarkup["readStoryMarkup"]
    htmlBindings --> bind
    jsxBindings --> bind
    readStoryMarkup --> htmlBindings
    readStoryMarkup --> jsxBindings
```

## Data Shapes & Contracts

### `StoryBinding` *(Data Shape)* · [markup.ts:7–12](../../../../../packages/vibestack/src/qa/markup.ts#L7-L12)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **line** | number | required |
| **id** | text | required |
| **quint** | text | optional |

### `StoryMarkup` *(Data Shape)* · [markup.ts:14–18](../../../../../packages/vibestack/src/qa/markup.ts#L14-L18)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **bindings** | list of `StoryBinding` | required |
| **errors** | list of text | required |
| **hiddenUi** | set of text | optional |

## Behavior

### `isPrototype(file)`

*Takes `file` (text); returns yes/no flag.*

Delegates to `/(?:^|\/)prototype\//.test(file)`.

*Source: [markup.ts:20](../../../../../packages/vibestack/src/qa/markup.ts#L20)*

### `displayNone(style)`

*Takes `style` (text); returns yes/no flag.*

- Sets the hidden to false.
- Sets the important to false.
- Walks through each declaration in `style.replace(/\/\*[\s\S]*?\*\//g, " ").split(";")`:
  - Calls `/^\s*display\s*:\s*([^!]+?)(?:\s*(!\s*important))?\s*$/i.exec(declaration)`.
  - When the display exists or the important exists and `!display[2]`:
    - Updates the important to `!!display[2]`.
    - Updates the hidden to display[1].trim().toLowerCase() === "none.
- Returns the hidden.

*Source: [markup.ts:24–34](../../../../../packages/vibestack/src/qa/markup.ts#L24-L34)*

### `bind(result, mark, hidden)`

*Takes `result` (`StoryMarkup`), `mark` (`StoryBinding`), and `hidden` (yes/no flag).*

- When the hidden is missing:
  - Appends the mark to the result's bindings.
- Otherwise:
  - If the mark's file is not a prototype, calls `(result.hiddenUi ??= new Set()).add(mark.id)`.

*Source: [markup.ts:36–39](../../../../../packages/vibestack/src/qa/markup.ts#L36-L39)*

### `htmlBindings(file, text, result)`

*Takes `file` (text), `text` (text), and `result` (`StoryMarkup`).*

```mermaid
flowchart TD
    s1(["htmlBindings"])
    s2["parse(text, { sourceCodeLocationInfo: true, o…"]
    s1 --> s2
    s3["Set visit(node, inactive)"]
    s2 --> s3
    s4["visit(doc)"]
    s3 --> s4
```

- Calls `parse(text, { sourceCodeLocationInfo: true, onParseError: (error) => { if (error.code =…`.
- Helper **`visit(node, inactive)`:**
  - Returns if `"attrs" in node` and `inertElement.test(node.tagName)`.
  - Sets the hidden to `inactive || "attrs" in node && node.attrs.some((a) => a.name === "hidden" || a.name…`.
  - When `"attrs" in node` and `node.sourceCodeLocation`:
    - Sets the attrs to `new Map(node.attrs.map((attr) => [attr.name, attr.value]))`.
    - Sets the loc to the node's source code location attrs.
    - Sets the mark to `loc?.["data-story"]` (falling back to `loc?.["data-quint"]`).
    - If the mark exists, calls `bind(result, { file, line: mark.startLine, id: attrs.get("data-story") ?? "", quint: at…`.
  - When `"childNodes" in node`:
    - Walks through each child in the node's child nodes:
      - Calls `visit(child, hidden)`.
- Calls `visit(doc)`.

*Source: [markup.ts:41–64](../../../../../packages/vibestack/src/qa/markup.ts#L41-L64)*

### `jsxBindings(file, text, result)`

*Takes `file` (text), `text` (text), and `result` (`StoryMarkup`).*

- Calls `tsApi()`.
- Calls `ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)`.
- Helper **`unwrap(node)`:**
  - While the node exists and `(ts.isParenthesizedExpression(node) || ts.isJsxExpr…`:
    - Updates the node to the node's expression.
  - Returns the node.
- Helper **`literal(node)`:**
  - Calls `unwrap(node)`.
  - Returns nothing (`undefined`) if the expr is missing.
  - Returns the expr's text if the expr is string literal like.
  - Returns true if the expr's kind is the ts's syntax kind true keyword.
  - Returns false if the expr's kind is the ts's syntax kind false keyword or the expr's kind is the ts's syntax kind null keyword.
  - Returns whether `Number(expr.text)` is not 0 if the expr is numeric literal.
  - When the expr is a prefix unary expression and the expr's operator is the ts's syntax kind exclamation token:
    - Calls `literal(expr.operand)`.
    - Returns `!value` if the value is present.
  - Returns nothing (`undefined`).
- Helper **`props(node, values)`:**
  - Calls `unwrap(node)`.
  - When the object is missing or `!(ts.isObjectLiteralExpression(obj) || ts.isJsxAttributes(obj))`:
    - Calls `values.clear()`.
    - Returns.
  - Walks through each attribute in the object's properties:
    - When the attribute is a spread assignment or the attribute is a jsx spread attribute:
      - Calls `props(attr.expression, values)`.
    - Otherwise:
      - When the attribute is a jsx attribute:
        - Saves `attr.name.getText(source)` in the values.
      - Otherwise:
        - When its name is an identifier or its name is string literal:
          - When the attribute is a property assignment:
            - Saves its name text in the values.
          - Otherwise:
            - Removes its name text from the values.
- Helper **`hidden(tag)`:**
  - Calls `tag.tagName.getText(source)`.
  - Returns true if `inertElement.test(name)`.
  - Sets the attrs to `new Map<string, TS.Node>()`.
  - Calls `props(tag.attributes, attrs)`.
  - Looks up "hidden" in the attrs.
  - Returns true if the flag exists and the flag is a jsx attribute or `literal(flag)`.
  - Calls `literal(attrs.get("type"))`.
  - Returns true if the name is "input" and the type is a string and `type.toLowerCase()` is "hidden".
  - Sets the style to `new Map<string, TS.Node>()`.
  - Calls `props(attrs.get("style"), style)`.
  - Calls `literal(style.get("display"))`.
  - Returns typeof display === "string" && display.trim().toLowerCase() === "none.
- Helper **`visit(node, inactive)`:**
  - When the inactive is missing and the node is conditional expression or the node is an if statement:
    - Calls `literal(ts.isIfStatement(node) ? node.expression : node.condition)`.
    - When the condition is present:
      - Sets the yes to the node's then statement when the node is an if statement, otherwise the node's when true.
      - Sets the no to the node's else statement when the node is an if statement, otherwise the node's when false.
      - Calls `visit(yes, !condition)`.
      - If the no exists, calls `visit(no, !!condition)`.
      - Returns.
  - When the node is a binary expression:
    - Calls `literal(node.left)`.
    - If the left is set and `(node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && !left || node.operatorToken.kind === ts.SyntaxK…`, updates the inactive to true.
  - If the node is a jsx element and `hidden(node.openingElement)` or the node is a jsx self closing element and `hidden(node)`, updates the inactive to true.
  - When the node is a jsx attributes:
    - Sets the attrs to `new Map<string, string>()`.
    - Sets the line to 0.
    - Walks through each attribute in the node's properties:
      - When the attribute is a jsx attribute:
        - Calls `attr.name.getText(source)`.
        - When `!(name !== "data-story" && name !== "data-quint")`:
          - Updates the line to `source.getLineAndCharacterOfPosition(attr.getStart(source))…`.
          - Calls `literal(attr.initializer)`.
          - If the attrs already contains the name, appends `file + ":" + line + " duplicate " + name` to the result's errors.
          - Saves the name in the attrs.
    - If the line exists, calls `bind(result, { file, line, id: attrs.get("data-story") ?? "", quint: attrs.get("data-qu…`.
  - Calls `ts.forEachChild(node, (child) => visit(child, inactive))`.
- Calls `visit(source)`.

*Source: [markup.ts:66–150](../../../../../packages/vibestack/src/qa/markup.ts#L66-L150)*

### `readStoryMarkup(root, dirs)`

*Takes `root` (text) and `dirs` (list of text); returns `StoryMarkup`.*

```mermaid
flowchart TD
    s1(["readStoryMarkup"])
    s2["Set result"]
    s1 --> s2
    s3["Set seen"]
    s2 --> s3
    s4["For each dir in new Set([, ...dirs])"]
    s3 --> s4
    s5(["Return result"])
    s4 --> s5
```

- Sets the result to `{ bindings: [], errors: [] }`.
- Sets the seen to `new Set<string>()`.
- Walks through each directory in `new Set(["", ...dirs])`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(base)`:
    - Calls `packageFiles(base, (f) => /\.(?:html?|[cm]?[jt]sx|vibex)$/i.test(f) && !isTestFile(f) &…`.
    - Walks through each direction in the files:
      - Sets the file to `dir + rel`.
      - When `!(seen.has(file))`:
        - Adds the file to the seen.
        - Sets the prototype to whether the file is a prototype and `/\.html?$/i.test(file)`.
        - Reads file `path.join(root, file)`.
        - When the prototype exists and `!/data-(?:story|quint)/i.test(text)`:
          - Sets the before to the result's bindings length.
          - When `/\.html?$/i.test(file)`:
            - Calls `htmlBindings(file, text, result)`.
          - Otherwise:
            - Calls `jsxBindings(file, text, result)`.
          - If the prototype exists and the result's bindings length is the before, appends `file + ':1 add data-story to a visible element, for example…` to the result's errors.
- Returns the result.

*Source: [markup.ts:152–174](../../../../../packages/vibestack/src/qa/markup.ts#L152-L174)*
