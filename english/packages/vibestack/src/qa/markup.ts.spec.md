# markup.ts

*Source: [packages/vibestack/src/qa/markup.ts](../../../../../packages/vibestack/src/qa/markup.ts) · TypeScript · rev `d69b7fb4f8f0`*

## Types & Contracts

- **`StoryBinding`** *(interface)* — `file: string`, `line: number`, `id: string`, `quint?: string` · [markup.ts:7–12](../../../../../packages/vibestack/src/qa/markup.ts#L7-L12)
- **`StoryMarkup`** *(interface)* — `bindings: StoryBinding[]`, `errors: string[]`, `hiddenUi?: Set<string>` · [markup.ts:14–18](../../../../../packages/vibestack/src/qa/markup.ts#L14-L18)

## Behavior

### `isPrototype(file)`

*Takes `file` (`string`); returns `boolean`.*

Delegates to `/(?:^|\/)prototype\//.test(file)`.

*Source: [markup.ts:20](../../../../../packages/vibestack/src/qa/markup.ts#L20)*

### `displayNone(style)`

*Takes `style` (`string`); returns `boolean`.*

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

*Takes `result` (`StoryMarkup`), `mark` (`StoryBinding`), and `hidden` (`boolean`).*

- When the hidden is missing:
  - Appends the mark to the result's bindings.
- Otherwise:
  - If `!isPrototype(mark.file)`, calls `(result.hiddenUi ??= new Set()).add(mark.id)`.

*Source: [markup.ts:36–39](../../../../../packages/vibestack/src/qa/markup.ts#L36-L39)*

### `htmlBindings(file, text, result)`

*Takes `file` (`string`), `text` (`string`), and `result` (`StoryMarkup`).*

Calls `parse(text, { sourceCodeLocationInfo: true, onParseError: (error) => { if (error.code =…`, sets the visit to `(node: DefaultTreeAdapterMap["node"], inactive = false) => { if ("attrs" in node &&…`, and calls `visit(doc)`.

*Source: [markup.ts:41–64](../../../../../packages/vibestack/src/qa/markup.ts#L41-L64)*

### `jsxBindings(file, text, result)`

*Takes `file` (`string`), `text` (`string`), and `result` (`StoryMarkup`).*

- Calls `tsApi()`.
- Calls `ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)`.
- Sets the unwrap to `(node: TS.Node | undefined) => { while (node && (ts.isParenthesizedExpression(node)…`.
- Sets the literal to `(node: TS.Node | undefined): string | boolean | undefined => { const expr = unwrap(…`.
- Sets the props to `(node: TS.Node | undefined, values: Map<string, TS.Node>) => { const obj = unwrap(n…`.
- Sets the hidden to `(tag: TS.JsxOpeningLikeElement) => { const name = tag.tagName.getText(source); if (…`.
- Sets the visit to `(node: TS.Node, inactive = false) => { if (!inactive && (ts.isConditionalExpression…`.
- Calls `visit(source)`.

*Source: [markup.ts:66–150](../../../../../packages/vibestack/src/qa/markup.ts#L66-L150)*

### `readStoryMarkup(root, dirs)`

*Takes `root` (`string`) and `dirs` (`readonly string[]`); returns `StoryMarkup`.*

- Sets the result to `{ bindings: [], errors: [] }`.
- Sets the seen to whether `new Set<string>()`.
- Walks through each directory in `new Set(["", ...dirs])`:
  - Calls `path.join(root, dir)`.
  - When `fs.existsSync(base)`:
    - Calls `packageFiles(base, (f) => /\.(?:html?|[cm]?[jt]sx|vibex)$/i.test(f) && !isTestFile(f) &…`.
    - Walks through each direction in the files:
      - Sets the file to `dir + rel`.
      - When `!(seen.has(file))`:
        - Adds the file to the seen.
        - Sets the prototype to whether `isPrototype(file)` and `/\.html?$/i.test(file)`.
        - Calls `fs.readFileSync(path.join(root, file), "utf8")`.
        - When the prototype exists and `!/data-(?:story|quint)/i.test(text)`:
          - Sets the before to the result's bindings length.
          - When `/\.html?$/i.test(file)`:
            - Calls `htmlBindings(file, text, result)`.
          - Otherwise:
            - Calls `jsxBindings(file, text, result)`.
          - If the prototype exists and the result's bindings length is the before, appends `file + ':1 add data-story to a visible element, for example…` to the result's errors.
- Returns the result.

*Source: [markup.ts:152–174](../../../../../packages/vibestack/src/qa/markup.ts#L152-L174)*
