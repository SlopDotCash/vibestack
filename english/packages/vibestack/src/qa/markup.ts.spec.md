# markup.ts

*Source: [packages/vibestack/src/qa/markup.ts](../../../../../packages/vibestack/src/qa/markup.ts) · TypeScript · rev `d69b7fb4f8f0`*

## Types & Contracts

- **`StoryBinding`** *(interface)* — `file: string`, `line: number`, `id: string`, `quint?: string` · [markup.ts:7–12](../../../../../packages/vibestack/src/qa/markup.ts#L7-L12)
- **`StoryMarkup`** *(interface)* — `bindings: StoryBinding[]`, `errors: string[]`, `hiddenUi?: Set<string>` · [markup.ts:14–18](../../../../../packages/vibestack/src/qa/markup.ts#L14-L18)

## Behavior

### `isPrototype(file)`

*Takes `file: string`; returns `boolean`.*

Returns the result of `/(?:^|\/)prototype\//.test(file)`.

*Source: [markup.ts:20](../../../../../packages/vibestack/src/qa/markup.ts#L20)*

### `displayNone(style)`

*Takes `style: string`; returns `boolean`.*

- Computes `hidden` as `false`.
- Computes `important` as `false`.
- **For const declaration of style.replace(/\/\*[\s\S]*?\*\//g, " ").split(";"):**
  - Calls `/^\s*display\s*:\s*([^!]+?)(?:\s*(!\s*important))?\s*$/i.exec(declaration)` (as `display`).
  - If `display` is missing or false or `important` and `!display[2]`, reads `continue;`.
  - Updates `important = !!display[2]`.
  - Updates `hidden = display[1].trim().toLowerCase() === "none"`.
- Returns `hidden`.

*Source: [markup.ts:24–34](../../../../../packages/vibestack/src/qa/markup.ts#L24-L34)*

### `bind(result, mark, hidden)`

*Takes `result: StoryMarkup`, `mark: StoryBinding`, `hidden: boolean`.*

- **If** `hidden` is missing or false:
  - Calls `result.bindings.push(mark)`.
- **Otherwise:**
  - If `!isPrototype(mark.file)`, calls `(result.hiddenUi ??= new Set()).add(mark.id)`.

*Source: [markup.ts:36–39](../../../../../packages/vibestack/src/qa/markup.ts#L36-L39)*

### `htmlBindings(file, text, result)`

*Takes `file: string`, `text: string`, `result: StoryMarkup`.*

Calls `parse(text, { sourceCodeLocationInfo: true, onParseError: (error) => { if (error.code =…` (as `doc`), computes `visit` as `(node: DefaultTreeAdapterMap["node"], inactive = false) => { if ("attrs" in node &&…`, and calls `visit(doc)`.

*Source: [markup.ts:41–64](../../../../../packages/vibestack/src/qa/markup.ts#L41-L64)*

### `jsxBindings(file, text, result)`

*Takes `file: string`, `text: string`, `result: StoryMarkup`.*

- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)` (as `source`).
- Computes `unwrap` as `(node: TS.Node | undefined) => { while (node && (ts.isParenthesizedExpression(node)…`.
- Computes `literal` as `(node: TS.Node | undefined): string | boolean | undefined => { const expr = unwrap(…`.
- Computes `props` as `(node: TS.Node | undefined, values: Map<string, TS.Node>) => { const obj = unwrap(n…`.
- Computes `hidden` as `(tag: TS.JsxOpeningLikeElement) => { const name = tag.tagName.getText(source); if (…`.
- Computes `visit` as `(node: TS.Node, inactive = false) => { if (!inactive && (ts.isConditionalExpression…`.
- Calls `visit(source)`.

*Source: [markup.ts:66–150](../../../../../packages/vibestack/src/qa/markup.ts#L66-L150)*

### `readStoryMarkup(root, dirs)`

*Takes `root: string`, `dirs: readonly string[]`; returns `StoryMarkup`.*

- Computes `result` as `{ bindings: [], errors: [] }`.
- Computes `seen` as `new Set<string>()`.
- **For const dir of new Set(["", ...dirs]):**
  - Calls `path.join(root, dir)` (as `base`).
  - If `!fs.existsSync(base)`, reads `continue;`.
  - Calls `packageFiles(base, (f) => /\.(?:html?|[cm]?[jt]sx|vibex)$/i.test(f) && !isTestFile(f) &…` (as `files`).
  - **For const rel of files:**
    - Computes `file` as `dir + rel`.
    - If `seen` already contains `file`, reads `continue;`.
    - Calls `seen.add(file)`.
    - Computes `prototype` as `isPrototype(file) && /\.html?$/i.test(file)`.
    - Calls `fs.readFileSync(path.join(root, file), "utf8")` (as `text`).
    - If `prototype` is missing or false and `!/data-(?:story|quint)/i.test(text)`, reads `continue;`.
    - Computes `before` as `result.bindings.length`.
    - **If** `/\.html?$/i.test(file)`:
      - Calls `htmlBindings(file, text, result)`.
    - **Otherwise:**
      - Calls `jsxBindings(file, text, result)`.
    - If `prototype` and `result.bindings.length` is `before`, calls `result.errors.push(file + ':1 add data-story to a visible element, for example data-sto…`.
- Returns `result`.

*Source: [markup.ts:152–174](../../../../../packages/vibestack/src/qa/markup.ts#L152-L174)*
