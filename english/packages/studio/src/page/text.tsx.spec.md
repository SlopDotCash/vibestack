# Module Specification: `text.tsx`

- **Source:** `packages/studio/src/page/text.tsx` (TypeScript, rev `f57a8a98d1ff`)
- **Coverage:** 22 explained · 0 partial · 0 opaque (22 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `IconName` | keyof typeof ICONS | `text.tsx:L43` |
| export type | `StoryBinding` | { "data-story"?: string; "data-quint"?: string } | `text.tsx:L99` |
| export type | `Mark` | "bad" \| "review" \| "dirty" \| "ok" \| "" — *Intent: Where a spec, story or rule stands: failing a check, waiting for review, unpublished, or in step (no dot).* | `text.tsx:L148` |

## Behaviors

### `Icon` (exported function)

- **Inputs:** `{ name, className }: { name: IconName; className?: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 flex-none", className)}> <path…`.

<details>
<summary>Details & Provenance (`text.tsx:L45-L49`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:45-49` (offsets `2288..2598`, hash `6e85d61f3a80`)

</details>

### `Tooltip` (exported function)

- **Author intent (jsdoc):** Instant token-styled tooltip mounted on hover or keyboard focus.
- **Inputs:** `{ label, shortcut, side = "bott…: { label: string; shortcut?: string; side?: "top…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[shown, setShown]`: Calls `useState(false)`.
2. Stores as `tipId`: Calls `useId()`.
3. Returns `<span className="relative inline-flex" onMouseEnter={() => setShown(true)} onMouseLeave={…`.

<details>
<summary>Details & Provenance (`text.tsx:L55-L97`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:55-97` (offsets `2859..4095`, hash `bf5483f02dc7`)

</details>

### `IconButton` (exported function)

- **Author intent (jsdoc):** A small button that is only an icon, named by `label` with an instant tooltip.
- **Inputs:** `{ name, label, shortcut, onClic…: StoryBinding & { name: IconName; label: string;…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Tooltip label={label} shortcut={shortcut} side={side} align={align}> <Button {...binding…`.

<details>
<summary>Details & Provenance (`text.tsx:L102-L145`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:102-145` (offsets `4261..5299`, hash `edce5fcee739`)

</details>

### `Dot` (exported function)

- **Inputs:** `{ mark, label }: { mark: Mark; label: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<span role="img" aria-label={label || "in step"} title={label} className={cn("size-2 flex…`.

<details>
<summary>Details & Provenance (`text.tsx:L150-L152`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:150-152` (offsets `5596..5798`, hash `f61b42ba5538`)

</details>

### `inline` (function)

- **Author intent (jsdoc):** Inline Markdown: code, links (to another spec, or out), strong and emphasis.
- **Inputs:** `s: string`, `file: string`
- **Contract (declared/inferred):** Returns `ReactNode[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `end` to `0`.
3. **Loops (for-of)** over `const m of s.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\…`:
   1. Calls `out.push(s.slice(end, m.index))`.
   2. Sets `k` to `m.index`.
   3. **If** `m[1]`:
      1. Calls `out.push(<code key={k} className="rounded-sm bg-muted px-1 font-mono">{m[1]}</code>)`.
      **Otherwise:**
         1. **If** `m[2]`:
            1. Sets `link` to `undefined`.
            2. **Runs protected scope** with failure handling:
               1. Mutates state: link = new URL(m[3], new URL(file, "https://spec.invalid/")).
               **On failure** (`any exception`):
                  1. Mutates state: link = undefined.
            3. Sets `local` to `link?.origin === "https://spec.invalid"`.
            4. Sets `name` to `local ? decodeURIComponent(link!.pathname).slice(1).replace(/\/$/, "") : ""`.
            5. Sets `target` to `local && S.specs.find((spec) => !spec.deleted && [name, `${name}.md`, `${name}/inde…`.
            6. Calls `out.push(target ? <a key={k} href={`#${encodeURIComponent(target.file)}`} className="te…`.
            **Otherwise:**
               1. **If** `m[4]`:
                  1. Calls `out.push(<strong key={k}>{m[4]}</strong>)`.
                  **Otherwise:**
                     1. Calls `out.push(<em key={k}>{m[5]}</em>)`.
   4. Mutates state: end = m.index + m[0].length.
4. Returns `[...out, s.slice(end)]`.

<details>
<summary>Details & Provenance (`text.tsx:L155-L175`, status: explained)</summary>

- Raw return type: `ReactNode[]`
- Source span: `packages/studio/src/page/text.tsx:155-175` (offsets `5884..7217`, hash `e161d13ed08a`)

</details>

### `InlineMarkdown` (exported function)

- **Author intent (jsdoc):** Inline Markdown rendered as a span, for descriptions and labels outside full Markdown blocks.
- **Inputs:** `{ text, file = "", className }: { text: string; file?: string; className?: stri…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Calls `useStudioSelector(structureVersion)`.
2. Returns `<span className={className}>{inline(text, file)}</span>`.

<details>
<summary>Details & Provenance (`text.tsx:L178-L181`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:178-181` (offsets `7320..7544`, hash `66f1711b4e80`)

</details>

### `splitMarkdownBlocks` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ at: number; block: string; }[]`

**Execution sequence:**
1. Stores as `lines`: Calls `text.trim().split("\n")`.
2. Sets `blocks` to `[]`.
3. Sets `current` to `[]`.
4. Sets `startLine` to `0`.
5. Sets `fenceChar` to `""`.
6. Sets `fenceLen` to `0`.
7. Sets `flush` to `() => { if (!current.length) return; blocks.push({ at: startLine, block: current.jo…`.
8. **Loops (for)** over `let i = 0; i < lines.length; i++`:
   1. Sets `line` to `lines[i]`.
   2. **If** `fenceChar`:
      1. Calls `current.push(line)`.
      2. Sets `close` to `new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`)`.
      3. **If** `close.test(line)`:
         1. Mutates state: fenceChar = "".
         2. Mutates state: fenceLen = 0.
      4. **[Opaque expression]** `continue;` (`text.tsx:L206`).
   3. **If** `!line.trim()`:
      1. Calls `flush()`.
      2. **[Opaque expression]** `continue;` (`text.tsx:L210`).
   4. Stores as `open`: Calls `/^\s*(`{3,}|~{3,})/.exec(line)`.
   5. **If** `open`:
      1. **If** `current.length`:
         1. Calls `flush()`.
      2. Mutates state: startLine = i.
      3. Mutates state: fenceChar = open[1][0].
      4. Mutates state: fenceLen = open[1].length.
      5. Calls `current.push(line)`.
      6. **[Opaque expression]** `continue;` (`text.tsx:L219`).
   6. **If** `!current.length`:
      1. Mutates state: startLine = i.
   7. Calls `current.push(line)`.
9. Calls `flush()`.
10. Returns `blocks`.

<details>
<summary>Details & Provenance (`text.tsx:L183-L226`, status: explained)</summary>

- Raw return type: `{ at: number; block: string; }[]`
- Source span: `packages/studio/src/page/text.tsx:183-226` (offsets `7546..8642`, hash `6679d17b8651`)

</details>

### `Markdown` (exported value)

- **Author intent (jsdoc):** Markdown, as far as specs use it: paragraphs, quotes, lists, code and tables kept as written.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `Markdown`: Calls `memo(function Markdown({ text, file, className }: { text: string; file: string; classNa…`.

<details>
<summary>Details & Provenance (`text.tsx:L229-L241`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:229-241` (offsets `8745..9699`, hash `718d483c9707`)

</details>

### `Quint` (exported value)

- **Author intent (jsdoc):** Quint, marked: keywords, the names a block defines, strings, numbers and comments.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `Quint`: Calls `memo(function Quint({ code }: { code: string }) { const out: ReactNode[] = []; let end …`.

<details>
<summary>Details & Provenance (`text.tsx:L246-L258`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:246-258` (offsets `10073..10767`, hash `08d146f5395e`)

</details>

### `Code` (exported function)

- **Inputs:** `{ children, className }: { children: ReactNode; className?: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<pre className={cn("m-0 overflow-x-auto rounded-md border border-border bg-muted px-3 py-…`.

<details>
<summary>Details & Provenance (`text.tsx:L260-L262`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:260-262` (offsets `10769..11057`, hash `fca257057491`)

</details>

### `CollapsibleSection` (exported function)

- **Author intent (jsdoc):** Collapsible inspector section with chevron, title, optional count/meta, and persistent toggle state.
- **Inputs:** `{ label, meta, defaultOpen = tr…: { label: ReactNode; meta?: ReactNode; defaultOp…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[open, setOpen]`: Calls `useState(defaultOpen)`.
2. Returns `<section className={cn("flex flex-col", gap)}> <button type="button" aria-expanded={open}…`.

<details>
<summary>Details & Provenance (`text.tsx:L265-L296`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:265-296` (offsets `11167..12158`, hash `7723666299f1`)

</details>

### `ViewportToggle` (exported function)

- **Inputs:** `{ viewport, onChange, }: { viewport: "desktop" | "mobile"; onChange: (vp…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div role="group" aria-label="Viewport" className="flex items-center rounded-md border bo…`.

<details>
<summary>Details & Provenance (`text.tsx:L298-L326`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:298-326` (offsets `12160..13213`, hash `4188811044ae`)

</details>

### `InspectorToggle` (exported function)

- **Inputs:** `{ open, onToggle, label, count,…: { open: boolean; onToggle: () => void; label?: …`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `tip` to `label ?? (open ? "Hide inspector" : "Show inspector")`.
2. **If** `count !== undefined && count > 0`:
   1. Returns `<Tooltip label={tip} align="right"> <Button variant={open ? "secondary" : "ghost"} size="…`.
3. Returns `<IconButton name="panelRight" label={tip} active={open} align="right" onClick={onToggle} …`.

<details>
<summary>Details & Provenance (`text.tsx:L328-L358`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/text.tsx:328-358` (offsets `13215..14120`, hash `86d7d167bd54`)

</details>
