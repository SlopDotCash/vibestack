# markdown.ts

*Source: [packages/studio/src/markdown.ts](../../../../packages/studio/src/markdown.ts) · TypeScript · rev `0be129137d14`*

## Types & Contracts

- **`Item`** *(interface)* — A run of prose, or the code of one quint block. (`quint: boolean`, `text: string`) · [markdown.ts:7](../../../../packages/studio/src/markdown.ts#L7)
- **`OutlineNode`** *(interface)* — A story, or a rule with its story's id, of an outline in one spec, with its ledger key and node id. (`id: string`, `key: string`, `story: Story`, `rule?: Rule`, `parent?: string`) · [markdown.ts:18](../../../../packages/studio/src/markdown.ts#L18)

## Behavior

### `storyKey(title)`

The key a story has in the review ledger, `## <title>`, and a rule's, `<story> / <heading>`.

*Takes `title` (`string`); returns `string`.*

Returns ``## ${title.trim()}``.

*Source: [markdown.ts:10](../../../../packages/studio/src/markdown.ts#L10)*

### `ruleKey(story, title)`

*Takes `story` (`string`) and `title` (`string`); returns `string`.*

Returns ``${story.trim()} / ${title.trim()}``.

*Source: [markdown.ts:11](../../../../packages/studio/src/markdown.ts#L11)*

### `nodeId(file, key)`

Which story or rule of which spec a node is, as the manifest and the page's origins name it.

*Takes `file` (`string`) and `key` (`string`); returns `string`.*

Returns ``${file}\0${key}``.

*Source: [markdown.ts:13](../../../../packages/studio/src/markdown.ts#L13)*

### `SIGN`

The mark of each kind of change in the manifest (./doc.ts), in the prompt and on the page.

*Returns `{ readonly added: "+"; readonly deleted: "-"; readonly changed: "~"; }`.*

Sets `SIGN` to `{ added: "+", deleted: "-", changed: "~" }`.

*Source: [markdown.ts:15](../../../../packages/studio/src/markdown.ts#L15)*

### `nodesOfOutline(file, o)`

*Takes `file` (`string`) and `o` (`Outline`); returns `OutlineNode[]`.*

Returns the result of `o.stories.flatMap((story) => { const parent = nodeId(file, storyKey(story.title)); retu…`.

*Source: [markdown.ts:19–25](../../../../packages/studio/src/markdown.ts#L19-L25)*

### `edits(a, b)`

How list `a` becomes `b`, by their longest common subsequence: each item kept (" "), removed ("-") or added ("+"), named by where it is in both.

*Takes `a` (`T[]`) and `b` (`T[]`); returns `{ op: " " | "+" | "-"; item: T; at: string; }[]`.*

- Sets `n` to `a.length`.
- Sets `m` to `b.length`.
- Calls `Array.from({ length: n + 1 }, () => new Int32Array(m + 1))` (as `t`).
- **For let i = n - 1; i >= 0; i--:**
  - **For let j = m - 1; j >= 0; j--:**
    - Updates `t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j],…`.
- Sets `out` to `[]`.
- **For let i = 0, j = 0; i < n || j < m; :**
  - Sets `at` to ``${i}:${j}``.
  - **If** `i` is below `n` and `j` is below `m` and `a[i]` is `b[j]`:
    - Appends `{ op: " ", item: a[i], at }` to `out`.
    - Increments `i`.
    - Increments `j`.
  - **Otherwise:**
    - **If** `i` is below `n` and `j` is at least `m` or `t[i + 1][j]` is at least `t[i][j + 1]`:
      - Appends `{ op: "-", item: a[i++], at }` to `out`.
    - **Otherwise:**
      - Appends `{ op: "+", item: b[j++], at }` to `out`.
- Returns `out`.

*Source: [markdown.ts:28–40](../../../../packages/studio/src/markdown.ts#L28-L40)*

### `orderKey(file, specDir?)`

Specs in the order the rail lists them: a directory's index.md before the specs in it.

*Takes `file` (`string`) and optional `specDir` (`string`); returns `string`.*

Sets `rootIndex` to ``${specDir}/index.md``, returns `"/"` if `file` is `rootIndex`, and returns the result of `file.replace(/\/index\.md$/, "/")`.

*Source: [markdown.ts:43–47](../../../../packages/studio/src/markdown.ts#L43-L47)*

### `specOrder(a, b, specDir?)`

*Takes `a` (`string`), `b` (`string`), and optional `specDir` (`string`); returns `number`.*

Returns the result of `orderKey(a, specDir).localeCompare(orderKey(b, specDir))`.

*Source: [markdown.ts:48](../../../../packages/studio/src/markdown.ts#L48)*

### `outlineOf(file, text)`

The outline of a spec's text. Numbers run from 1 in the order of the text, and each story and rule keeps the key it has in `file` as its origin. Rules before the first story become a story with no heading, which cannot be published until it has one.

*Takes `file` (`string`) and `text` (`string`); returns `Outline`.*

- Sets `o` to `{ title: "", body: "", stories: [], counter: 1 }`.
- Sets `story` to `undefined`.
- Sets `rule` to `undefined`.
- Calls `scanSpec(text)` (as `lines`).
- Calls `lines.forEach(({ text: line, kind }, i) => { const end = i < lines.length - 1 ? "\n" : …`.
- Returns `o`.

*Source: [markdown.ts:55–78](../../../../packages/studio/src/markdown.ts#L55-L78)*

### `textOf(o, tidy?)`

The text of an outline. `tidy` puts a blank line before every heading and ends the text with one newline, for a spec that was edited: a story or rule moved to the end of another may have had nothing after it.

*Takes `o` (`Outline`) and optional `tidy` (`boolean`); returns `string`.*

- Sets `text` to ``# ${o.title}\n`` when `o.title`, otherwise `""`.
- Updates `text += o.body`.
- Sets `heading` to `(line: string) => { if (tidy && text && !text.endsWith("\n\n")) text += text.endsWi…`.
- **For each `s` in `o.stories`:**
  - Calls `heading(`## ${s.title}\n`)`.
  - Updates `text += s.body`.
  - **For each `r` in `s.rules`:**
    - Calls `heading(`### ${r.title}\n`)`.
    - Updates `text += r.body`.
- Returns `tidy ? text.replace(/\n\n+$/, "\n") : text`.

*Source: [markdown.ts:84–97](../../../../packages/studio/src/markdown.ts#L84-L97)*

### `itemsOf(body)`

A rule's body as alternating prose and quint code, trimmed, empty runs dropped.

*Takes `body` (`string`); returns `Item[]`.*

- Sets `items` to `[]`.
- Sets `inQuint` to `false`.
- **For each `{ text, kind }` in `scanSpec(body)`:**
  - **If** `kind` is "open quint":
    - Appends `{ quint: (inQuint = true), text: "" }` to `items`.
  - **Otherwise:**
    - **If** `kind` is "close" and `inQuint`:
      - Updates `inQuint = false`.
      - Appends `{ quint: false, text: "" }` to `items`.
    - **Otherwise:**
      - If `items.length` is missing or false, appends `{ quint: false, text: "" }` to `items`.
      - Updates `items[items.length - 1].text += text + "\n"`.
- Returns the result of `items.map((i) => ({ quint: i.quint, text: i.quint ? i.text.replace(/\s+$/, "") : i.text…`.

*Source: [markdown.ts:100–112](../../../../packages/studio/src/markdown.ts#L100-L112)*

### `fenceFor(code)`

*Takes `code` (`string`); returns `string`.*

Returns the result of `"`".repeat(Math.max(3, ...(code.match(/`{3,}/g) ?? []).map((m) => m.length + 1)))`.

*Source: [markdown.ts:114](../../../../packages/studio/src/markdown.ts#L114)*

### `bodyOf(items)`

A rule's body from its items: one blank line around each, prose trimmed, empty items dropped.

*Takes `items` (`Item[]`); returns `string`.*

Returns `items.filter((i) => i.text.trim()).map((i) => { if (!i.quint) return `\n${i.text.trim()}\…`.

*Source: [markdown.ts:116–120](../../../../packages/studio/src/markdown.ts#L116-L120)*

### `textBody(text)`

A story's text, or a spec's introduction, from what was typed.

*Takes `text` (`string`); returns `string`.*

Returns `text.trim() ? `\n${text.trim()}\n\n` : "\n"`.

*Source: [markdown.ts:122](../../../../packages/studio/src/markdown.ts#L122)*
