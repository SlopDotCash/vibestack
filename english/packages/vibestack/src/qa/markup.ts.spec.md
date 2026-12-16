# markup.ts

*Source: [packages/vibestack/src/qa/markup.ts](../../../../../packages/vibestack/src/qa/markup.ts) · TypeScript · rev `d69b7fb4f8f0`*

## Types & Contracts

- **`StoryBinding`** *(interface)* — `file: string`, `line: number`, `id: string`, `quint?: string` · [markup.ts:7–12](../../../../../packages/vibestack/src/qa/markup.ts#L7-L12)
- **`StoryMarkup`** *(interface)* — `bindings: StoryBinding[]`, `errors: string[]`, `hiddenUi?: Set<string>` · [markup.ts:14–18](../../../../../packages/vibestack/src/qa/markup.ts#L14-L18)

## Behavior

### `isPrototype(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `/(?:^|\/)prototype\//.test(file)`.

*Source: [markup.ts:20](../../../../../packages/vibestack/src/qa/markup.ts#L20)*

### `displayNone(style)`

*Takes `style` (`string`); returns `boolean`.*

- Sets `hidden` to `false`.
- Sets `important` to `false`.
- **For each `declaration` in `style.replace(/\/\*[\s\S]*?\*\//g, " ").split(";")`:**
  - Calls `/^\s*display\s*:\s*([^!]+?)(?:\s*(!\s*important))?\s*$/i.exec(declaration)` (as `display`).
  - If `display` is missing or false or `important` and `!display[2]`, skips to the next iteration.
  - Updates `important = !!display[2]`.
  - Updates `hidden = display[1].trim().toLowerCase() === "none"`.
- Returns `hidden`.

*Source: [markup.ts:24–34](../../../../../packages/vibestack/src/qa/markup.ts#L24-L34)*

### `bind(result, mark, hidden)`

*Takes `result` (`StoryMarkup`), `mark` (`StoryBinding`), and `hidden` (`boolean`).*

- **If** `hidden` is missing or false:
  - Appends `mark` to `result.bindings`.
- **Otherwise:**
  - If `!isPrototype(mark.file)`, calls `(result.hiddenUi ??= new Set()).add(mark.id)`.

*Source: [markup.ts:36–39](../../../../../packages/vibestack/src/qa/markup.ts#L36-L39)*

### `htmlBindings(file, text, result)`

*Takes `file` (`string`), `text` (`string`), and `result` (`StoryMarkup`).*

Calls `parse(text, { sourceCodeLocationInfo: true, onParseError: (error) => { if (error.code =…` (as `doc`), sets `visit` to `(node: DefaultTreeAdapterMap["node"], inactive = false) => { if ("attrs" in node &&…`, and calls `visit(doc)`.

*Source: [markup.ts:41–64](../../../../../packages/vibestack/src/qa/markup.ts#L41-L64)*

### `jsxBindings(file, text, result)`

*Takes `file` (`string`), `text` (`string`), and `result` (`StoryMarkup`).*

- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)` (as `source`).
- Sets `unwrap` to `(node: TS.Node | undefined) => { while (node && (ts.isParenthesizedExpression(node)…`.
- Sets `literal` to `(node: TS.Node | undefined): string | boolean | undefined => { const expr = unwrap(…`.
- Sets `props` to `(node: TS.Node | undefined, values: Map<string, TS.Node>) => { const obj = unwrap(n…`.
- Sets `hidden` to `(tag: TS.JsxOpeningLikeElement) => { const name = tag.tagName.getText(source); if (…`.
- Sets `visit` to `(node: TS.Node, inactive = false) => { if (!inactive && (ts.isConditionalExpression…`.
- Calls `visit(source)`.

*Source: [markup.ts:66–150](../../../../../packages/vibestack/src/qa/markup.ts#L66-L150)*

### `readStoryMarkup(root, dirs)`

*Takes `root` (`string`) and `dirs` (`readonly string[]`); returns `StoryMarkup`.*

- Sets `result` to `{ bindings: [], errors: [] }`.
- Sets `seen` to `new Set<string>()`.
- **For each `dir` in `new Set(["", ...dirs])`:**
  - Calls `path.join(root, dir)` (as `base`).
  - If `!fs.existsSync(base)`, skips to the next iteration.
  - Calls `packageFiles(base, (f) => /\.(?:html?|[cm]?[jt]sx|vibex)$/i.test(f) && !isTestFile(f) &…` (as `files`).
  - **For each `rel` in `files`:**
    - Sets `file` to `dir + rel`.
    - If `seen` already contains `file`, skips to the next iteration.
    - Calls `seen.add(file)`.
    - Sets `prototype` to `isPrototype(file) && /\.html?$/i.test(file)`.
    - Calls `fs.readFileSync(path.join(root, file), "utf8")` (as `text`).
    - If `prototype` is missing or false and `!/data-(?:story|quint)/i.test(text)`, skips to the next iteration.
    - Sets `before` to `result.bindings.length`.
    - **If** `/\.html?$/i.test(file)`:
      - Calls `htmlBindings(file, text, result)`.
    - **Otherwise:**
      - Calls `jsxBindings(file, text, result)`.
    - If `prototype` and `result.bindings.length` is `before`, appends `file + ':1 add data-story to a visible element, for example…` to `result.errors`.
- Returns `result`.

*Source: [markup.ts:152–174](../../../../../packages/vibestack/src/qa/markup.ts#L152-L174)*
