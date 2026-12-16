# Module Specification: `markup.ts`

- **Source:** `packages/vibestack/src/qa/markup.ts` (TypeScript, rev `d69b7fb4f8f0`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `StoryBinding` | `file: string`, `line: number`, `id: string`, `quint?: string` | `markup.ts:L7-L12` |
| export interface | `StoryMarkup` | `bindings: StoryBinding[]`, `errors: string[]`, `hiddenUi?: Set<string>` | `markup.ts:L14-L18` |

## Behaviors

### `isPrototype` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/(?:^|\/)prototype\//.test(file)`.

<details>
<summary>Details & Provenance (`markup.ts:L20`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/markup.ts:20-20` (offsets `425..503`, hash `dd4f550ba9cd`)

</details>

### `displayNone` (function)

- **Inputs:** `style: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `hidden` to `false`.
2. Sets `important` to `false`.
3. **Loops (for-of)** over `const declaration of style.replace(/\/\*[\s\S]*?\*\//g, " ").split(";")`:
   1. Stores as `display`: Calls `/^\s*display\s*:\s*([^!]+?)(?:\s*(!\s*important))?\s*$/i.exec(declaration)`.
   2. **If** `!display || important && !display[2]`:
      1. **[Opaque expression]** `continue;` (`markup.ts:L29`).
   3. Mutates state: important = !!display[2].
   4. Mutates state: hidden = display[1].trim().toLowerCase() === "none".
4. Returns `hidden`.

<details>
<summary>Details & Provenance (`markup.ts:L24-L34`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/markup.ts:24-34` (offsets `594..1022`, hash `5636dd0d129f`)

</details>

### `bind` (function)

- **Inputs:** `result: StoryMarkup`, `mark: StoryBinding`, `hidden: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!hidden`:
   1. Calls `result.bindings.push(mark)`.
   **Otherwise:**
      1. **If** `!isPrototype(mark.file)`:
         1. Calls `(result.hiddenUi ??= new Set()).add(mark.id)`.

<details>
<summary>Details & Provenance (`markup.ts:L36-L39`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/markup.ts:36-39` (offsets `1024..1224`, hash `096d5e17a17e`)

</details>

### `htmlBindings` (exported function)

- **Inputs:** `file: string`, `text: string`, `result: StoryMarkup`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `doc`: Calls `parse(text, { sourceCodeLocationInfo: true, onParseError: (error) => { if (error.code =…`.
2. Sets `visit` to `(node: DefaultTreeAdapterMap["node"], inactive = false) => { if ("attrs" in node &&…`.
3. Calls `visit(doc)`.

<details>
<summary>Details & Provenance (`markup.ts:L41-L64`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/markup.ts:41-64` (offsets `1226..2520`, hash `4c4abd941c1c`)

</details>

### `jsxBindings` (function)

- **Inputs:** `file: string`, `text: string`, `result: StoryMarkup`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`.
2. Stores as `source`: Calls `ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)`.
3. Sets `unwrap` to `(node: TS.Node | undefined) => { while (node && (ts.isParenthesizedExpression(node)…`.
4. Sets `literal` to `(node: TS.Node | undefined): string | boolean | undefined => { const expr = unwrap(…`.
5. Sets `props` to `(node: TS.Node | undefined, values: Map<string, TS.Node>) => { const obj = unwrap(n…`.
6. Sets `hidden` to `(tag: TS.JsxOpeningLikeElement) => { const name = tag.tagName.getText(source); if (…`.
7. Sets `visit` to `(node: TS.Node, inactive = false) => { if (!inactive && (ts.isConditionalExpression…`.
8. Calls `visit(source)`.

<details>
<summary>Details & Provenance (`markup.ts:L66-L150`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/markup.ts:66-150` (offsets `2522..6845`, hash `012cca3b9d6d`)

</details>

### `readStoryMarkup` (exported function)

- **Inputs:** `root: string`, `dirs: readonly string[]`
- **Contract (declared/inferred):** Returns `StoryMarkup`

**Execution sequence:**
1. Sets `result` to `{ bindings: [], errors: [] }`.
2. Sets `seen` to `new Set<string>()`.
3. **Loops (for-of)** over `const dir of new Set(["", ...dirs])`:
   1. Stores as `base`: Calls `path.join(root, dir)`.
   2. **If** `!fs.existsSync(base)`:
      1. **[Opaque expression]** `continue;` (`markup.ts:L157`).
   3. Stores as `files`: Calls `packageFiles(base, (f) => /\.(?:html?|[cm]?[jt]sx|vibex)$/i.test(f) && !isTestFile(f) &…`.
   4. **Loops (for-of)** over `const rel of files`:
      1. Sets `file` to `dir + rel`.
      2. **If** `seen.has(file)`:
         1. **[Opaque expression]** `continue;` (`markup.ts:L162`).
      3. Calls `seen.add(file)`.
      4. Sets `prototype` to `isPrototype(file) && /\.html?$/i.test(file)`.
      5. Stores as `text`: Calls `fs.readFileSync(path.join(root, file), "utf8")`.
      6. **If** `!prototype && !/data-(?:story|quint)/i.test(text)`:
         1. **[Opaque expression]** `continue;` (`markup.ts:L166`).
      7. Sets `before` to `result.bindings.length`.
      8. **If** `/\.html?$/i.test(file)`:
         1. Calls `htmlBindings(file, text, result)`.
         **Otherwise:**
            1. Calls `jsxBindings(file, text, result)`.
      9. **If** `prototype && result.bindings.length === before`:
         1. Calls `result.errors.push(file + ':1 add data-story to a visible element, for example data-sto…`.
4. Returns `result`.

<details>
<summary>Details & Provenance (`markup.ts:L152-L174`, status: explained)</summary>

- Raw return type: `StoryMarkup`
- Source span: `packages/vibestack/src/qa/markup.ts:152-174` (offsets `6847..8039`, hash `13c4d7f89644`)

</details>
