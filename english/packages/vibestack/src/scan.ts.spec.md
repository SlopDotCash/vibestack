# scan.ts

What one line of a spec is: a story or rule heading, a fence that opens or closes, a line inside a fence, or prose.

*Source: [packages/vibestack/src/scan.ts](../../../../packages/vibestack/src/scan.ts) · TypeScript · rev `ef7c611233df`*

## Types & Contracts

- **`LineKind`** *(type)* — What one line of a spec is: a story or rule heading, a fence that opens or closes, a line inside a fence, or prose. ("story" | "rule" | "open" | "open quint" | "close" | "quint" | "fenced" | "prose") · [scan.ts:4](../../../../packages/vibestack/src/scan.ts#L4)

## Behavior

### `scanSpec(text)`

Every line of a spec with what it is. A fence of any kind (``` or ~~~, of any length) closes only with a fence of the same character at least as long and nothing after it; `##` and `###` inside a fence are not headings.

*Takes `text` (`string`); returns `{ text: string; kind: LineKind; }[]`.*

Sets the fence to nothing (`undefined`), then delegates to `text.split("\n").map((text) => { const marker = text.match(/^\s*(`{3,}|~{3,})(.*)$/); i…`.

*Source: [scan.ts:10–25](../../../../packages/vibestack/src/scan.ts#L10-L25)*

### `plainText(file, text)`

`text` with `\r\n` read as `\n`, or a refusal naming the file and line if it holds NUL or a line break other than `\n`. Quint, TypeScript, Dafny and these tools do not all agree on where a line ends at `\r`, `\v`, `\f`, U+0085, U+2028 or U+2029, so a reviewer could see lines that differ from what a compiler reads, and prose could end a comment early. No source needs NUL.

*Takes `file` (`string`) and `text` (`string`); returns `string`.*

- Calls `text.replace(/\r\n/g, "\n")`.
- Sets the line of to `(at: number) => plain.slice(0, at).split("\n").length`.
- Calls `plain.indexOf("\0")`.
- Throws an error (`${file}:${lineOf(nul)}: NUL characters are not allowed`) if the nul is at least 0.
- Calls `plain.search(/[\r\v\f\u0085\u2028\u2029]/)`.
- Throws an error if the odd is at least 0.
- Returns the plain.

*Source: [scan.ts:33–41](../../../../packages/vibestack/src/scan.ts#L33-L41)*
