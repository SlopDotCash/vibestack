# text.tsx

*Source: [packages/studio/src/page/text.tsx](../../../../../packages/studio/src/page/text.tsx) · TypeScript · rev `f57a8a98d1ff`*

## Types & Contracts

- **`IconName`** *(type)* — keyof typeof ICONS · [text.tsx:43](../../../../../packages/studio/src/page/text.tsx#L43)
- **`StoryBinding`** *(type)* — { "data-story"?: string; "data-quint"?: string } · [text.tsx:99](../../../../../packages/studio/src/page/text.tsx#L99)
- **`Mark`** *(type)* — Where a spec, story or rule stands: failing a check, waiting for review, unpublished, or in step (no dot). ("bad" | "review" | "dirty" | "ok" | "") · [text.tsx:148](../../../../../packages/studio/src/page/text.tsx#L148)

## Behavior

### `Icon({ name, className })`

*Takes `{ name, className }: { name: IconName; className?: string }`.*

Returns `<svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 flex-none", className)}> <path…`.

*Source: [text.tsx:45–49](../../../../../packages/studio/src/page/text.tsx#L45-L49)*

### `Tooltip({ label, shortcut, side = "bott…)`

Instant token-styled tooltip mounted on hover or keyboard focus.

*Takes `{ label, shortcut, side = "bott…: { label: string; shortcut?: string; side?: "top…`.*

Calls `useState(false)` (as `[shown, setShown]`), calls `useId()` (as `tipId`), and returns `<span className="relative inline-flex" onMouseEnter={() => setShown(true)} onMouseLeave={…`.

*Source: [text.tsx:55–97](../../../../../packages/studio/src/page/text.tsx#L55-L97)*

### `IconButton({ name, label, shortcut, onClic…)`

A small button that is only an icon, named by `label` with an instant tooltip.

*Takes `{ name, label, shortcut, onClic…: StoryBinding & { name: IconName; label: string;…`.*

Returns `<Tooltip label={label} shortcut={shortcut} side={side} align={align}> <Button {...binding…`.

*Source: [text.tsx:102–145](../../../../../packages/studio/src/page/text.tsx#L102-L145)*

### `Dot({ mark, label })`

*Takes `{ mark, label }: { mark: Mark; label: string }`.*

Returns `<span role="img" aria-label={label || "in step"} title={label} className={cn("size-2 flex…`.

*Source: [text.tsx:150–152](../../../../../packages/studio/src/page/text.tsx#L150-L152)*

### `inline(s, file)`

Inline Markdown: code, links (to another spec, or out), strong and emphasis.

*Takes `s: string`, `file: string`; returns `ReactNode[]`.*

- Computes `out` as `[]`.
- Computes `end` as `0`.
- **For const m of s.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\…:**
  - Calls `out.push(s.slice(end, m.index))`.
  - Computes `k` as `m.index`.
  - **If** `m[1]`:
    - Calls `out.push(<code key={k} className="rounded-sm bg-muted px-1 font-mono">{m[1]}</code>)`.
  - **Otherwise:**
    - **If** `m[2]`:
      - Computes `link` as `undefined`.
      - Tries to updates `link = new URL(m[3], new URL(file, "https://spec.invalid/"))`; if that fails, updates `link = undefined`.
      - Computes `local` as `link?.origin === "https://spec.invalid"`.
      - Computes `name` as `local ? decodeURIComponent(link!.pathname).slice(1).replace(/\/$/, "") : ""`.
      - Computes `target` as `local && S.specs.find((spec) => !spec.deleted && [name, `${name}.md`, `${name}/inde…`.
      - Calls `out.push(target ? <a key={k} href={`#${encodeURIComponent(target.file)}`} className="te…`.
    - **Otherwise:**
      - **If** `m[4]`:
        - Calls `out.push(<strong key={k}>{m[4]}</strong>)`.
      - **Otherwise:**
        - Calls `out.push(<em key={k}>{m[5]}</em>)`.
  - Updates `end = m.index + m[0].length`.
- Returns `[...out, s.slice(end)]`.

*Source: [text.tsx:155–175](../../../../../packages/studio/src/page/text.tsx#L155-L175)*

### `InlineMarkdown({ text, file = "", className })`

Inline Markdown rendered as a span, for descriptions and labels outside full Markdown blocks.

*Takes `{ text, file = "", className }: { text: string; file?: string; className?: stri…`.*

Calls `useStudioSelector(structureVersion)`, then returns `<span className={className}>{inline(text, file)}</span>`.

*Source: [text.tsx:178–181](../../../../../packages/studio/src/page/text.tsx#L178-L181)*

### `splitMarkdownBlocks(text)`

*Takes `text: string`; returns `{ at: number; block: string; }[]`.*

- Calls `text.trim().split("\n")` (as `lines`).
- Computes `blocks` as `[]`.
- Computes `current` as `[]`.
- Computes `startLine` as `0`.
- Computes `fenceChar` as `""`.
- Computes `fenceLen` as `0`.
- Computes `flush` as `() => { if (!current.length) return; blocks.push({ at: startLine, block: current.jo…`.
- **For let i = 0; i < lines.length; i++:**
  - Computes `line` as `lines[i]`.
  - **If** `fenceChar`:
    - Calls `current.push(line)`.
    - Computes `close` as `new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`)`.
    - **If** `close.test(line)`:
      - Updates `fenceChar = ""`.
      - Updates `fenceLen = 0`.
    - Reads `continue;`.
  - **If** `!line.trim()`:
    - Calls `flush()`.
    - Reads `continue;`.
  - Calls `/^\s*(`{3,}|~{3,})/.exec(line)` (as `open`).
  - **If** `open`:
    - If `current.length`, calls `flush()`.
    - Updates `startLine = i`.
    - Updates `fenceChar = open[1][0]`.
    - Updates `fenceLen = open[1].length`.
    - Calls `current.push(line)`.
    - Reads `continue;`.
  - If `current.length` is missing or false, updates `startLine = i`.
  - Calls `current.push(line)`.
- Calls `flush()`.
- Returns `blocks`.

*Source: [text.tsx:183–226](../../../../../packages/studio/src/page/text.tsx#L183-L226)*

### `Markdown`

Markdown, as far as specs use it: paragraphs, quotes, lists, code and tables kept as written.

Calls `memo(function Markdown({ text, file, className }: { text: string; file: string; classNa…` (as `Markdown`).

*Source: [text.tsx:229–241](../../../../../packages/studio/src/page/text.tsx#L229-L241)*

### `Quint`

Quint, marked: keywords, the names a block defines, strings, numbers and comments.

Calls `memo(function Quint({ code }: { code: string }) { const out: ReactNode[] = []; let end …` (as `Quint`).

*Source: [text.tsx:246–258](../../../../../packages/studio/src/page/text.tsx#L246-L258)*

### `Code({ children, className })`

*Takes `{ children, className }: { children: ReactNode; className?: string }`.*

Returns `<pre className={cn("m-0 overflow-x-auto rounded-md border border-border bg-muted px-3 py-…`.

*Source: [text.tsx:260–262](../../../../../packages/studio/src/page/text.tsx#L260-L262)*

### `CollapsibleSection({ label, meta, defaultOpen = tr…)`

Collapsible inspector section with chevron, title, optional count/meta, and persistent toggle state.

*Takes `{ label, meta, defaultOpen = tr…: { label: ReactNode; meta?: ReactNode; defaultOp…`.*

Calls `useState(defaultOpen)` (as `[open, setOpen]`), then returns `<section className={cn("flex flex-col", gap)}> <button type="button" aria-expanded={open}…`.

*Source: [text.tsx:265–296](../../../../../packages/studio/src/page/text.tsx#L265-L296)*

### `ViewportToggle({ viewport, onChange, })`

*Takes `{ viewport, onChange, }: { viewport: "desktop" | "mobile"; onChange: (vp…`.*

Returns `<div role="group" aria-label="Viewport" className="flex items-center rounded-md border bo…`.

*Source: [text.tsx:298–326](../../../../../packages/studio/src/page/text.tsx#L298-L326)*

### `InspectorToggle({ open, onToggle, label, count,…)`

*Takes `{ open, onToggle, label, count,…: { open: boolean; onToggle: () => void; label?: …`.*

Computes `tip` as `label ?? (open ? "Hide inspector" : "Show inspector")`, returns `<Tooltip label={tip} align="right"> <Button variant={open ? "secondary" : "ghost"} size="…` if `count` is present and `count` exceeds `0`, and returns `<IconButton name="panelRight" label={tip} active={open} align="right" onClick={onToggle} …`.

*Source: [text.tsx:328–358](../../../../../packages/studio/src/page/text.tsx#L328-L358)*
