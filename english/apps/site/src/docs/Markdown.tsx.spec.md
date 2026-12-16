# Markdown.tsx

*Source: [apps/site/src/docs/Markdown.tsx](../../../../../apps/site/src/docs/Markdown.tsx) · TypeScript · rev `cb9913e35f29`*

## Behavior

### `linkClass`

Calls `cn(focusRing, "rounded-sm text-primary underline underline-offset-4 decoration-primary/…` (as `linkClass`).

*Source: [Markdown.tsx:6](../../../../../apps/site/src/docs/Markdown.tsx#L6)*

### `Inlines(inlines)`

*Accepts props `inlines` (`readonly Inline[]`); returns `any[]`.*

Returns the result of `inlines.map((inline, index) => { switch (inline.kind) { case "text": return inline.text…`.

*Source: [Markdown.tsx:8–69](../../../../../apps/site/src/docs/Markdown.tsx#L8-L69)*

### `alignClass(align)`

*Takes `align` (`Align`); returns `"text-center" | "text-right" | "text-left"`.*

Returns `align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"`.

*Source: [Markdown.tsx:71–72](../../../../../apps/site/src/docs/Markdown.tsx#L71-L72)*

### `CodeBlock(text)`

*Accepts props `text` (`string`).*

Renders a `<pre>` view.

*Source: [Markdown.tsx:74–82](../../../../../apps/site/src/docs/Markdown.tsx#L74-L82)*

### `MarkdownBlock(block)`

*Accepts props `block` (`Block`).*

- **Branches on `block.kind`:**
  **When `"heading"`:**
    - Sets `Tag` to `"h2"` when `block.depth` is at most `3`, otherwise `"h3"`.
    - Renders a `<Tag>` component, composed of `<Inlines>`.
  **When `"paragraph"`:**
    - Renders a `<p>` view, composed of `<Inlines>`.
  **When `"code"`:**
    - Renders a `<CodeBlock>` component.
  **When `"quote"`:**
    - Renders a `<blockquote>` view, composed of `<MarkdownBlock>`, iterating over `block.blocks`.
  **When `"list"`:**
    - Sets `Tag` to `"ol"` when `block.ordered`, otherwise `"ul"`.
    - Renders a `<Tag>` component, composed of `<MarkdownBlock>`, iterating over `block.items` and `item`.
  **When `"table"`:**
    - Renders a `<div>` view, composed of `<Inlines>`, iterating over `block.header`, `block.rows`, and `row`.
  **When `"rule"`:**
    - Renders a `<hr>` view.
  **When `"explainer"`:**
    - Renders a `<ExplainerVideo>` component.
  **Default:**
    - Sets `_exhaustive` to `block`.
    - Returns `_exhaustive`.

*Source: [Markdown.tsx:84–171](../../../../../apps/site/src/docs/Markdown.tsx#L84-L171)*
