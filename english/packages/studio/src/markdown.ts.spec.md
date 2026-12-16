# markdown.ts

*Source: [packages/studio/src/markdown.ts](../../../../packages/studio/src/markdown.ts) · TypeScript · rev `0be129137d14`*

## Overview

```mermaid
flowchart LR
    nodesOfOutline["nodesOfOutline"]
    storyKey["storyKey"]
    nodeId["nodeId"]
    specOrder["specOrder"]
    orderKey["orderKey"]
    nodesOfOutline --> storyKey
    nodesOfOutline --> nodeId
    specOrder --> orderKey
```

## Data Shapes & Contracts

### `Item` *(Data Shape)* · [markdown.ts:7](../../../../packages/studio/src/markdown.ts#L7)

A run of prose, or the code of one quint block.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **quint** | yes/no flag | required |
| **text** | text | required |

### `OutlineNode` *(Data Shape)* · [markdown.ts:18](../../../../packages/studio/src/markdown.ts#L18)

A story, or a rule with its story's id, of an outline in one spec, with its ledger key and node id.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **key** | text | required |
| **story** | `Story` | required |
| **rule** | `Rule` | optional |
| **parent** | text | optional |

## Behavior

### `storyKey(title)`

The key a story has in the review ledger, `## <title>`, and a rule's, `<story> / <heading>`.

*Takes `title` (text); returns text.*

Returns ``## ${title.trim()}``.

*Source: [markdown.ts:10](../../../../packages/studio/src/markdown.ts#L10)*

### `ruleKey(story, title)`

*Takes `story` (text) and `title` (text); returns text.*

Returns ``${story.trim()} / ${title.trim()}``.

*Source: [markdown.ts:11](../../../../packages/studio/src/markdown.ts#L11)*

### `nodeId(file, key)`

Which story or rule of which spec a node is, as the manifest and the page's origins name it.

*Takes `file` (text) and `key` (text); returns text.*

Returns ``${file}\0${key}``.

*Source: [markdown.ts:13](../../../../packages/studio/src/markdown.ts#L13)*

### `SIGN`

The mark of each kind of change in the manifest (./doc.ts), in the prompt and on the page.

| Key | Value |
| :--- | :--- |
| `added` | "+" |
| `deleted` | "-" |
| `changed` | "~" |

*Source: [markdown.ts:15](../../../../packages/studio/src/markdown.ts#L15)*

### `nodesOfOutline(file, o)`

*Takes `file` (text) and `o` (`Outline`); returns list of `OutlineNode`.*

Delegates to `o.stories.flatMap((story) => { const parent = nodeId(file, storyKey(story.title)); retu…`.

*Source: [markdown.ts:19–25](../../../../packages/studio/src/markdown.ts#L19-L25)*

### `edits(a, b)`

How list `a` becomes `b`, by their longest common subsequence: each item kept (" "), removed ("-") or added ("+"), named by where it is in both.

*Takes `a` (list of `T`) and `b` (list of `T`); returns `{ op: " " | "+" | "-"; item: T; at: string; }[]`.*

```mermaid
flowchart TD
    s1(["edits"])
    s2["Set n"]
    s1 --> s2
    s3["Set m"]
    s2 --> s3
    s4["Array.from({ length: n + 1 }, () = new Int32A…"]
    s3 --> s4
    s5["For let i = n - 1; i = 0; i--"]
    s4 --> s5
    s6["Set out"]
    s5 --> s6
    s7["For let i = 0, j = 0; i n // j m;"]
    s6 --> s7
    s8(["Return out"])
    s7 --> s8
```

- Sets `n` to the a's length.
- Sets `m` to the b's length.
- Calls `Array.from({ length: n + 1 }, () => new Int32Array(m + 1))`.
- For let i = n - 1; i >= 0; i--:
  - For let j = m - 1; j >= 0; j--:
    - Updates `t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j],…`.
- Sets the out to an empty list.
- For let i = 0, j = 0; i < n || j < m; :
  - Sets the at to ``${i}:${j}``.
  - When `i` is below `n` and `j` is below `m` and the entry for `i` in a is the entry for `j` in b:
    - Appends `{ op: " ", item: a[i], at }` to the out.
    - Increments `i`.
    - Increments `j`.
  - Otherwise:
    - When `i` is below `n` and `j` is at least `m` or `t[i + 1][j]` is at least `t[i][j + 1]`:
      - Appends `{ op: "-", item: a[i++], at }` to the out.
    - Otherwise:
      - Appends `{ op: "+", item: b[j++], at }` to the out.
- Returns the out.

*Source: [markdown.ts:28–40](../../../../packages/studio/src/markdown.ts#L28-L40)*

### `orderKey(file, specDir?)`

Specs in the order the rail lists them: a directory's index.md before the specs in it.

*Takes `file` (text) and optional `specDir` (text); returns text.*

Sets the root index to ``${specDir}/index.md``, returns "/" if the file is the root index, and delegates to `file.replace(/\/index\.md$/, "/")`.

*Source: [markdown.ts:43–47](../../../../packages/studio/src/markdown.ts#L43-L47)*

### `specOrder(a, b, specDir?)`

*Takes `a` (text), `b` (text), and optional `specDir` (text); returns number.*

Delegates to `orderKey(a, specDir).localeCompare(orderKey(b, specDir))`.

*Source: [markdown.ts:48](../../../../packages/studio/src/markdown.ts#L48)*

### `outlineOf(file, text)`

The outline of a spec's text. Numbers run from 1 in the order of the text, and each story and rule keeps the key it has in `file` as its origin. Rules before the first story become a story with no heading, which cannot be published until it has one.

*Takes `file` (text) and `text` (text); returns `Outline`.*

- Sets `o` to `{ title: "", body: "", stories: [], counter: 1 }`.
- Sets the story to nothing (`undefined`).
- Sets the rule to nothing (`undefined`).
- Calls `scanSpec(text)`.
- Calls `lines.forEach(({ text: line, kind }, i) => { const end = i < lines.length - 1 ? "\n" : …`.
- Returns `o`.

*Source: [markdown.ts:55–78](../../../../packages/studio/src/markdown.ts#L55-L78)*

### `textOf(o, tidy?)`

The text of an outline. `tidy` puts a blank line before every heading and ends the text with one newline, for a spec that was edited: a story or rule moved to the end of another may have had nothing after it.

*Takes `o` (`Outline`) and optional `tidy` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["textOf"])
    s2["Set text"]
    s1 --> s2
    s3["text += o.body"]
    s2 --> s3
    s4["Set heading(line)"]
    s3 --> s4
    s5["For each s in o.stories"]
    s4 --> s5
    s6(["Return tidy ? text.replace(/\n\n+$/, \n) :…"])
    s5 --> s6
```

- Sets the text to ``# ${o.title}\n`` when `o.title`, otherwise "".
- Updates `text += o.body`.
- Helper **`heading(line)`** — If the tidy exists and the text exists and the text does not end with "\n\n", updates `text += text.endsWith("\n") ? "\n" : "\n\n"`, then updates `text += line`.
- Walks through each `s` in the o's stories:
  - Calls `heading(`## ${s.title}\n`)`.
  - Updates `text += s.body`.
  - Walks through each `r` in its rules:
    - Calls `heading(`### ${r.title}\n`)`.
    - Updates `text += r.body`.
- Returns `tidy ? text.replace(/\n\n+$/, "\n") : text`.

*Source: [markdown.ts:84–97](../../../../packages/studio/src/markdown.ts#L84-L97)*

### `itemsOf(body)`

A rule's body as alternating prose and quint code, trimmed, empty runs dropped.

*Takes `body` (text); returns list of `Item`.*

```mermaid
flowchart TD
    s1(["itemsOf"])
    s2["Set items"]
    s1 --> s2
    s3["Set in quint"]
    s2 --> s3
    s4["For each { text, kind } in scanSpec(body)"]
    s3 --> s4
    s5["Filters items.map((i) = ({ quint: i.quint, te…"]
    s4 --> s5
```

- Sets the items to an empty list.
- Sets the in quint to false.
- Walks through each item in `scanSpec(body)`:
  - When the kind is "open quint":
    - Appends `{ quint: (inQuint = true), text: "" }` to the items.
  - Otherwise:
    - When the kind is "close" and the in quint exists:
      - Updates the in quint to false.
      - Appends `{ quint: false, text: "" }` to the items.
    - Otherwise:
      - If the items' length is missing, appends `{ quint: false, text: "" }` to the items.
      - Updates `items[items.length - 1].text += text + "\n"`.
- Filters `items.map((i) => ({ quint: i.quint, text: i.quint ? i.text.replace(/\s+$/, "") : i.text.trim() }))` to items where `i.text`.

*Source: [markdown.ts:100–112](../../../../packages/studio/src/markdown.ts#L100-L112)*

### `fenceFor(code)`

*Takes `code` (text); returns text.*

Delegates to `"`".repeat(Math.max(3, ...(code.match(/`{3,}/g) ?? []).map((m) => m.length + 1)))`.

*Source: [markdown.ts:114](../../../../packages/studio/src/markdown.ts#L114)*

### `bodyOf(items)`

A rule's body from its items: one blank line around each, prose trimmed, empty items dropped.

*Takes `items` (list of `Item`); returns text.*

Returns `items.filter((i) => i.text.trim()).map((i) => { if (!i.quint) return `\n${i.text.trim()}\…`.

*Source: [markdown.ts:116–120](../../../../packages/studio/src/markdown.ts#L116-L120)*

### `textBody(text)`

A story's text, or a spec's introduction, from what was typed.

*Takes `text` (text); returns text.*

Returns text.trim() ? `\n${text.trim()}\n\n` : "\n.

*Source: [markdown.ts:122](../../../../packages/studio/src/markdown.ts#L122)*
