# Module Specification: `scan.ts`

- **Source:** `packages/vibestack/src/scan.ts` (TypeScript, rev `ef7c611233df`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)
- **Author intent (jsdoc):** What one line of a spec is: a story or rule heading, a fence that opens or closes, a line inside a fence, or prose.

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `LineKind` | "story" \| "rule" \| "open" \| "open quint" \| "close" \| "quint" \| "fenced" \| "prose" — *Intent: What one line of a spec is: a story or rule heading, a fence that opens or closes, a line inside a fence, or prose.* | `scan.ts:L4` |

## Behaviors

### `scanSpec` (exported function)

- **Author intent (jsdoc):** Every line of a spec with what it is. A fence of any kind (``` or ~~~, of any length) closes only with a fence of the same character at least as long and nothing after it; `##` and `###` inside a fence are not headings.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ text: string; kind: LineKind; }[]`

**Execution sequence:**
1. Sets `fence` to `undefined`.
2. Returns result of: Calls `text.split("\n").map((text) => { const marker = text.match(/^\s*(`{3,}|~{3,})(.*)$/); i…`.

<details>
<summary>Details & Provenance (`scan.ts:L10-L25`, status: explained)</summary>

- Raw return type: `{ text: string; kind: LineKind; }[]`
- Source span: `packages/vibestack/src/scan.ts:10-25` (offsets `595..1439`, hash `3f8117074770`)

</details>

### `plainText` (exported function)

- **Author intent (jsdoc):** `text` with `\r\n` read as `\n`, or a refusal naming the file and line if it holds NUL or a line break other than `\n`. Quint, TypeScript, Dafny and these tools do not all agree on where a line ends at `\r`, `\v`, `\f`, U+0085, U+2028 or U+2029, so a reviewer could see lines that differ from what a compiler reads, and prose could end a comment early. No source needs NUL.
- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `plain`: Calls `text.replace(/\r\n/g, "\n")`.
2. Sets `lineOf` to `(at: number) => plain.slice(0, at).split("\n").length`.
3. Stores as `nul`: Calls `plain.indexOf("\0")`.
4. **If** `nul >= 0`:
   1. **Throws** `new Error(`${file}:${lineOf(nul)}: NUL characters are not allowed`)`.
5. Stores as `odd`: Calls `plain.search(/[\r\v\f\u0085\u2028\u2029]/)`.
6. **If** `odd >= 0`:
   1. **Throws** `new Error(`${file}:${lineOf(odd)}: line breaks other than \\n are not allowed; …`.
7. Returns `plain`.

<details>
<summary>Details & Provenance (`scan.ts:L33-L41`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/scan.ts:33-41` (offsets `1835..2359`, hash `479b15f9adcf`)

</details>
