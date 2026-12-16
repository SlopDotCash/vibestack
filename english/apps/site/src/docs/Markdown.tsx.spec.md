# Module Specification: `Markdown.tsx`

- **Source:** `apps/site/src/docs/Markdown.tsx` (TypeScript, rev `cb9913e35f29`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `linkClass` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `linkClass`: Calls `cn(focusRing, "rounded-sm text-primary underline underline-offset-4 decoration-primary/…`.

<details>
<summary>Details & Provenance (`Markdown.tsx:L6`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/Markdown.tsx:6-6` (offsets `297..432`, hash `54d275116a01`)

</details>

### `Inlines` (exported function)

- **Inputs:** `{ inlines }: { readonly inlines: readonly Inline[] }`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns result of: Calls `inlines.map((inline, index) => { switch (inline.kind) { case "text": return inline.text…`.

<details>
<summary>Details & Provenance (`Markdown.tsx:L8-L69`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `apps/site/src/docs/Markdown.tsx:8-69` (offsets `434..2096`, hash `3da81174c42a`)

</details>

### `alignClass` (function)

- **Inputs:** `align: Align`
- **Contract (declared/inferred):** Returns `"text-center" | "text-right" | "text-left"`

**Execution sequence:**
1. Returns `align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"`.

<details>
<summary>Details & Provenance (`Markdown.tsx:L71-L72`, status: explained)</summary>

- Raw return type: `"text-center" | "text-right" | "text-left"`
- Source span: `apps/site/src/docs/Markdown.tsx:71-72` (offsets `2098..2221`, hash `e749e057a7bb`)

</details>

### `CodeBlock` (exported function)

- **Inputs:** `{ text }: { readonly text: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<pre className="overflow-x-auto rounded-lg border border-border bg-muted px-4 py-3 font-m…`.

<details>
<summary>Details & Provenance (`Markdown.tsx:L74-L82`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/Markdown.tsx:74-82` (offsets `2223..2495`, hash `5687d57a611a`)

</details>

### `MarkdownBlock` (exported function)

- **Inputs:** `{ block }: { readonly block: Block }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Matches** `block.kind`:
   **When** `"heading"`:
      1. Sets `Tag` to `block.depth <= 3 ? "h2" : "h3"`.
      2. Returns `<Tag id={block.slug} className={cn( "group scroll-mt-6 font-semibold tracking-tight text-…`.
   **When** `"paragraph"`:
      1. Returns `<p className="leading-7 text-foreground"> <Inlines inlines={block.children} /> </p>`.
   **When** `"code"`:
      1. Returns `<CodeBlock text={block.text} />`.
   **When** `"quote"`:
      1. Returns `<blockquote className="flex flex-col gap-4 border-l-2 border-primary pl-4 text-muted-fore…`.
   **When** `"list"`:
      1. Sets `Tag` to `block.ordered ? "ol" : "ul"`.
      2. Returns `<Tag start={block.ordered ? block.start : undefined} className={cn("flex flex-col gap-2 p…`.
   **When** `"table"`:
      1. Returns `<div className="overflow-x-auto rounded-lg border border-border"> <table className="w-ful…`.
   **When** `"rule"`:
      1. Returns `<hr className="border-border" />`.
   **When** `"explainer"`:
      1. Returns `<ExplainerVideo />`.
   **When** `default`:
      1. Sets `_exhaustive` to `block`.
      2. Returns `_exhaustive`.

<details>
<summary>Details & Provenance (`Markdown.tsx:L84-L171`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/Markdown.tsx:84-171` (offsets `2497..5468`, hash `2bf33211c523`)

</details>
