# Markdown.tsx

*Source: [apps/site/src/docs/Markdown.tsx](../../../../../apps/site/src/docs/Markdown.tsx) · TypeScript · rev `cb9913e35f29`*

## Overview

```mermaid
flowchart LR
    MarkdownBlock["MarkdownBlock"]
    Inlines["Inlines"]
    CodeBlock["CodeBlock"]
    MarkdownBlock --> Inlines
    MarkdownBlock --> CodeBlock
```

## Behavior

### `linkClass`

Calls `cn(focusRing, "rounded-sm text-primary underline underline-offset-4 decoration-primary/…`.

*Source: [Markdown.tsx:6](../../../../../apps/site/src/docs/Markdown.tsx#L6)*

### `Inlines(inlines)`

*Accepts props `inlines` (list of `Inline`); returns list of any value.*

Transforms each item of the inlines.

*Source: [Markdown.tsx:8–69](../../../../../apps/site/src/docs/Markdown.tsx#L8-L69)*

### `alignClass(align)`

*Takes `align` (`Align`); returns "text-center", "text-right", or "text-left".*

Returns align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left.

*Source: [Markdown.tsx:71–72](../../../../../apps/site/src/docs/Markdown.tsx#L71-L72)*

### `CodeBlock(text)`

*Accepts props `text` (text).*

Renders a layout.

*Source: [Markdown.tsx:74–82](../../../../../apps/site/src/docs/Markdown.tsx#L74-L82)*

### `MarkdownBlock(block)`

*Accepts props `block` (`Block`).*

- Branches on the block's kind:
  When `"heading"`:
    - Sets `Tag` to "h2" when the block's depth is at most 3, otherwise "h3".
    - Renders a `Tag` component, composed of `Inlines`.
  When `"paragraph"`:
    - Renders a layout, composed of `Inlines`.
  When `"code"`:
    - Renders a `CodeBlock` component.
  When `"quote"`:
    - Renders a layout, composed of `MarkdownBlock`, iterating over `block.blocks`.
  When `"list"`:
    - Sets `Tag` to "ol" when `block.ordered`, otherwise "ul".
    - Renders a `Tag` component, composed of `MarkdownBlock`, iterating over `block.items` and `item`.
  When `"table"`:
    - Renders a layout, composed of `Inlines`, iterating over `block.header`, `block.rows`, and `row`.
  When `"rule"`:
    - Renders a layout.
  When `"explainer"`:
    - Renders a `ExplainerVideo` component.
  Default:
    - Sets the exhaustive to the block.
    - Returns the exhaustive.

*Source: [Markdown.tsx:84–171](../../../../../apps/site/src/docs/Markdown.tsx#L84-L171)*
