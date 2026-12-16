# Module Specification: `markdown.ts`

- **Source:** `packages/studio/src/markdown.ts` (TypeScript, rev `0be129137d14`)
- **Coverage:** 16 explained · 0 partial · 0 opaque (16 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Item` | `quint: boolean`, `text: string` — *Intent: A run of prose, or the code of one quint block.* | `markdown.ts:L7` |
| export interface | `OutlineNode` | `id: string`, `key: string`, `story: Story`, `rule?: Rule`, `parent?: string` — *Intent: A story, or a rule with its story's id, of an outline in one spec, with its ledger key and node id.* | `markdown.ts:L18` |

## Behaviors

### `storyKey` (exported function)

- **Author intent (jsdoc):** The key a story has in the review ledger, `## <title>`, and a rule's, `<story> / <heading>`.
- **Inputs:** `title: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``## ${title.trim()}``.

<details>
<summary>Details & Provenance (`markdown.ts:L10`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:10-10` (offsets `559..623`, hash `55aff4aa9a19`)

</details>

### `ruleKey` (exported function)

- **Inputs:** `story: string`, `title: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${story.trim()} / ${title.trim()}``.

<details>
<summary>Details & Provenance (`markdown.ts:L11`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:11-11` (offsets `624..717`, hash `f64e79f47bf7`)

</details>

### `nodeId` (exported function)

- **Author intent (jsdoc):** Which story or rule of which spec a node is, as the manifest and the page's origins name it.
- **Inputs:** `file: string`, `key: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${file}\0${key}``.

<details>
<summary>Details & Provenance (`markdown.ts:L13`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:13-13` (offsets `818..889`, hash `ca373862e290`)

</details>

### `SIGN` (exported value)

- **Author intent (jsdoc):** The mark of each kind of change in the manifest (./doc.ts), in the prompt and on the page.
- **Contract (declared/inferred):** Returns `{ readonly added: "+"; readonly deleted: "-"; readonly changed: "~"; }`

**Execution sequence:**
1. Sets `SIGN` to `{ added: "+", deleted: "-", changed: "~" }`.

<details>
<summary>Details & Provenance (`markdown.ts:L15`, status: explained)</summary>

- Raw return type: `{ readonly added: "+"; readonly deleted: "-"; readonly changed: "~"; }`
- Source span: `packages/studio/src/markdown.ts:15-15` (offsets `988..1060`, hash `ddc4a0ae3083`)

</details>

### `nodesOfOutline` (exported function)

- **Inputs:** `file: string`, `o: Outline`
- **Contract (declared/inferred):** Returns `OutlineNode[]`

**Execution sequence:**
1. Returns result of: Calls `o.stories.flatMap((story) => { const parent = nodeId(file, storyKey(story.title)); retu…`.

<details>
<summary>Details & Provenance (`markdown.ts:L19-L25`, status: explained)</summary>

- Raw return type: `OutlineNode[]`
- Source span: `packages/studio/src/markdown.ts:19-25` (offsets `1270..1646`, hash `5236e7f9b235`)

</details>

### `edits` (exported function)

- **Author intent (jsdoc):** How list `a` becomes `b`, by their longest common subsequence: each item kept (" "), removed ("-") or added ("+"), named by where it is in both.
- **Inputs:** `a: T[]`, `b: T[]`
- **Contract (declared/inferred):** Returns `{ op: " " | "+" | "-"; item: T; at: string; }[]`

**Execution sequence:**
1. Sets `n` to `a.length`.
2. Sets `m` to `b.length`.
3. Stores as `t`: Calls `Array.from({ length: n + 1 }, () => new Int32Array(m + 1))`.
4. **Loops (for)** over `let i = n - 1; i >= 0; i--`:
   1. **Loops (for)** over `let j = m - 1; j >= 0; j--`:
      1. Mutates state: t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j],….
5. Sets `out` to `[]`.
6. **Loops (for)** over `let i = 0, j = 0; i < n || j < m; `:
   1. Sets `at` to ``${i}:${j}``.
   2. **If** `i < n && j < m && a[i] === b[j]`:
      1. Calls `out.push({ op: " ", item: a[i], at })`.
      2. Mutates state: Increments `i`.
      3. Mutates state: Increments `j`.
      **Otherwise:**
         1. **If** `i < n && (j >= m || t[i + 1][j] >= t[i][j + 1])`:
            1. Calls `out.push({ op: "-", item: a[i++], at })`.
            **Otherwise:**
               1. Calls `out.push({ op: "+", item: b[j++], at })`.
7. Returns `out`.

<details>
<summary>Details & Provenance (`markdown.ts:L28-L40`, status: explained)</summary>

- Raw return type: `{ op: " " | "+" | "-"; item: T; at: string; }[]`
- Source span: `packages/studio/src/markdown.ts:28-40` (offsets `1800..2537`, hash `ba70e63d9749`)

</details>

### `orderKey` (function)

- **Author intent (jsdoc):** Specs in the order the rail lists them: a directory's index.md before the specs in it.
- **Inputs:** `file: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `rootIndex` to ``${specDir}/index.md``.
2. **If** `file === rootIndex`:
   1. Returns `"/"`.
3. Returns result of: Calls `file.replace(/\/index\.md$/, "/")`.

<details>
<summary>Details & Provenance (`markdown.ts:L43-L47`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:43-47` (offsets `2633..2815`, hash `735fe52b1aff`)

</details>

### `specOrder` (exported function)

- **Inputs:** `a: string`, `b: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `orderKey(a, specDir).localeCompare(orderKey(b, specDir))`.

<details>
<summary>Details & Provenance (`markdown.ts:L48`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/studio/src/markdown.ts:48-48` (offsets `2816..2942`, hash `056bdeb823de`)

</details>

### `outlineOf` (exported function)

- **Author intent (jsdoc):** The outline of a spec's text. Numbers run from 1 in the order of the text, and each story and rule keeps the key it has in `file` as its origin. Rules before the first story become a story with no heading, which cannot be published until it has one.
- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `Outline`

**Execution sequence:**
1. Sets `o` to `{ title: "", body: "", stories: [], counter: 1 }`.
2. Sets `story` to `undefined`.
3. Sets `rule` to `undefined`.
4. Stores as `lines`: Calls `scanSpec(text)`.
5. Calls `lines.forEach(({ text: line, kind }, i) => { const end = i < lines.length - 1 ? "\n" : …`.
6. Returns `o`.

<details>
<summary>Details & Provenance (`markdown.ts:L55-L78`, status: explained)</summary>

- Raw return type: `Outline`
- Source span: `packages/studio/src/markdown.ts:55-78` (offsets `3211..4275`, hash `f6b0fe0b009c`)

</details>

### `textOf` (exported function)

- **Author intent (jsdoc):** The text of an outline. `tidy` puts a blank line before every heading and ends the text with one newline, for a spec that was edited: a story or rule moved to the end of another may have had nothing after it.
- **Inputs:** `o: Outline`, `tidy: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `text` to `o.title ? `# ${o.title}\n` : ""`.
2. Mutates state: text += o.body.
3. Sets `heading` to `(line: string) => { if (tidy && text && !text.endsWith("\n\n")) text += text.endsWi…`.
4. **Loops (for-of)** over `const s of o.stories`:
   1. Calls `heading(`## ${s.title}\n`)`.
   2. Mutates state: text += s.body.
   3. **Loops (for-of)** over `const r of s.rules`:
      1. Calls `heading(`### ${r.title}\n`)`.
      2. Mutates state: text += r.body.
5. Returns `tidy ? text.replace(/\n\n+$/, "\n") : text`.

<details>
<summary>Details & Provenance (`markdown.ts:L84-L97`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:84-97` (offsets `4500..4996`, hash `6c22ffaa413d`)

</details>

### `itemsOf` (exported function)

- **Author intent (jsdoc):** A rule's body as alternating prose and quint code, trimmed, empty runs dropped.
- **Inputs:** `body: string`
- **Contract (declared/inferred):** Returns `Item[]`

**Execution sequence:**
1. Sets `items` to `[]`.
2. Sets `inQuint` to `false`.
3. **Loops (for-of)** over `const { text, kind } of scanSpec(body)`:
   1. **If** `kind === "open quint"`:
      1. Calls `items.push({ quint: (inQuint = true), text: "" })`.
      **Otherwise:**
         1. **If** `kind === "close" && inQuint`:
            1. Mutates state: inQuint = false.
            2. Calls `items.push({ quint: false, text: "" })`.
            **Otherwise:**
               1. **If** `!items.length`:
                  1. Calls `items.push({ quint: false, text: "" })`.
               2. Mutates state: items[items.length - 1].text += text + "\n".
4. Returns result of: Calls `items.map((i) => ({ quint: i.quint, text: i.quint ? i.text.replace(/\s+$/, "") : i.text…`.

<details>
<summary>Details & Provenance (`markdown.ts:L100-L112`, status: explained)</summary>

- Raw return type: `Item[]`
- Source span: `packages/studio/src/markdown.ts:100-112` (offsets `5085..5687`, hash `62328d526afb`)

</details>

### `fenceFor` (function)

- **Inputs:** `code: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `"`".repeat(Math.max(3, ...(code.match(/`{3,}/g) ?? []).map((m) => m.length + 1)))`.

<details>
<summary>Details & Provenance (`markdown.ts:L114`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:114-114` (offsets `5689..5806`, hash `2bfb1a5c6d74`)

</details>

### `bodyOf` (exported function)

- **Author intent (jsdoc):** A rule's body from its items: one blank line around each, prose trimmed, empty items dropped.
- **Inputs:** `items: Item[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `items.filter((i) => i.text.trim()).map((i) => { if (!i.quint) return `\n${i.text.trim()}\…`.

<details>
<summary>Details & Provenance (`markdown.ts:L116-L120`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:116-120` (offsets `5908..6156`, hash `40b4ef43f380`)

</details>

### `textBody` (exported function)

- **Author intent (jsdoc):** A story's text, or a spec's introduction, from what was typed.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `text.trim() ? `\n${text.trim()}\n\n` : "\n"`.

<details>
<summary>Details & Provenance (`markdown.ts:L122`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/markdown.ts:122-122` (offsets `6227..6315`, hash `a7d2d0499d0a`)

</details>
