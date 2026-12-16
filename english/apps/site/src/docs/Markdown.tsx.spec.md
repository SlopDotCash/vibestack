# Markdown.tsx

*Source: [apps/site/src/docs/Markdown.tsx](../../../../../apps/site/src/docs/Markdown.tsx) · TypeScript · rev `cb9913e35f29`*

## Behavior

### `linkClass`

Calls `cn(focusRing, "rounded-sm text-primary underline underline-offset-4 decoration-primary/…` (as `linkClass`).

*Source: [Markdown.tsx:6](../../../../../apps/site/src/docs/Markdown.tsx#L6)*

### `Inlines({ inlines })`

*Takes `{ inlines }: { readonly inlines: readonly Inline[] }`; returns `any[]`.*

Returns the result of `inlines.map((inline, index) => { switch (inline.kind) { case "text": return inline.text…`.

*Source: [Markdown.tsx:8–69](../../../../../apps/site/src/docs/Markdown.tsx#L8-L69)*

### `alignClass(align)`

*Takes `align: Align`; returns `"text-center" | "text-right" | "text-left"`.*

Returns `align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"`.

*Source: [Markdown.tsx:71–72](../../../../../apps/site/src/docs/Markdown.tsx#L71-L72)*

### `CodeBlock({ text })`

*Takes `{ text }: { readonly text: string }`.*

Returns `<pre className="overflow-x-auto rounded-lg border border-border bg-muted px-4 py-3 font-m…`.

*Source: [Markdown.tsx:74–82](../../../../../apps/site/src/docs/Markdown.tsx#L74-L82)*

### `MarkdownBlock({ block })`

*Takes `{ block }: { readonly block: Block }`.*

- **Branches on `block.kind`:**
  **When `"heading"`:**
    - Computes `Tag` as `block.depth <= 3 ? "h2" : "h3"`.
    - Returns `<Tag id={block.slug} className={cn( "group scroll-mt-6 font-semibold tracking-tight text-…`.
  **When `"paragraph"`:**
    - Returns `<p className="leading-7 text-foreground"> <Inlines inlines={block.children} /> </p>`.
  **When `"code"`:**
    - Returns `<CodeBlock text={block.text} />`.
  **When `"quote"`:**
    - Returns `<blockquote className="flex flex-col gap-4 border-l-2 border-primary pl-4 text-muted-fore…`.
  **When `"list"`:**
    - Computes `Tag` as `block.ordered ? "ol" : "ul"`.
    - Returns `<Tag start={block.ordered ? block.start : undefined} className={cn("flex flex-col gap-2 p…`.
  **When `"table"`:**
    - Returns `<div className="overflow-x-auto rounded-lg border border-border"> <table className="w-ful…`.
  **When `"rule"`:**
    - Returns `<hr className="border-border" />`.
  **When `"explainer"`:**
    - Returns `<ExplainerVideo />`.
  **Default:**
    - Computes `_exhaustive` as `block`.
    - Returns `_exhaustive`.

*Source: [Markdown.tsx:84–171](../../../../../apps/site/src/docs/Markdown.tsx#L84-L171)*
