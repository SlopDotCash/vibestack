# text.tsx

*Source: [packages/studio/src/page/text.tsx](../../../../../packages/studio/src/page/text.tsx) · TypeScript · rev `f57a8a98d1ff`*

## Types & Contracts

- **`IconName`** *(type)* — keyof typeof ICONS · [text.tsx:43](../../../../../packages/studio/src/page/text.tsx#L43)
- **`StoryBinding`** *(type)* — { "data-story"?: string; "data-quint"?: string } · [text.tsx:99](../../../../../packages/studio/src/page/text.tsx#L99)
- **`Mark`** *(type)* — Where a spec, story or rule stands: failing a check, waiting for review, unpublished, or in step (no dot). ("bad" | "review" | "dirty" | "ok" | "") · [text.tsx:148](../../../../../packages/studio/src/page/text.tsx#L148)

## Behavior

### `Icon(name, className?)`

*Accepts props `name` (`IconName`) and optional `className` (`string`).*

Renders a `<svg>` view.

*Source: [text.tsx:45–49](../../../../../packages/studio/src/page/text.tsx#L45-L49)*

### `Tooltip(label, shortcut?, side?, align?, children)`

Instant token-styled tooltip mounted on hover or keyboard focus.

*Accepts props `label` (`string`), optional `shortcut` (`string`), optional `side` (`"top" | "bottom"`), optional `align` (`"left" | "center" | "right"`), and `children` (`ReactNode`).*

Tracks UI state `shown` (initially `false`), calls `useId()` (as `tipId`), and renders a `<span>` view, with conditional content.

*Source: [text.tsx:55–97](../../../../../packages/studio/src/page/text.tsx#L55-L97)*

### `IconButton(name, label, shortcut, onClick, danger?, active?, disabled?, side?, align?, className, binding)`

A small button that is only an icon, named by `label` with an instant tooltip.

*Accepts props `name`, `label`, `shortcut`, `onClick`, optional `danger`, optional `active`, optional `disabled`, optional `side`, optional `align`, `className`, and `binding`.*

Renders a `<Tooltip>` component, composed of `<Button>`, `<Icon>`.

*Source: [text.tsx:102–145](../../../../../packages/studio/src/page/text.tsx#L102-L145)*

### `Dot(mark, label)`

*Accepts props `mark` (`Mark`) and `label` (`string`).*

Renders a `<span>` view.

*Source: [text.tsx:150–152](../../../../../packages/studio/src/page/text.tsx#L150-L152)*

### `inline(s, file)`

Inline Markdown: code, links (to another spec, or out), strong and emphasis.

*Takes `s` (`string`) and `file` (`string`); returns `ReactNode[]`.*

- Sets `out` to `[]`.
- Sets `end` to `0`.
- **For each `m` in `s.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*…`:**
  - Appends `s.slice(end, m.index)` to `out`.
  - Sets `k` to `m.index`.
  - **If** `m[1]`:
    - Appends `<code key={k} className="rounded-sm bg-muted px-1 font-mono…` to `out`.
  - **Otherwise:**
    - **If** `m[2]`:
      - Sets `link` to `undefined`.
      - Tries to updates `link = new URL(m[3], new URL(file, "https://spec.invalid/"))`; if that fails, updates `link = undefined`.
      - Sets `local` to `link?.origin === "https://spec.invalid"`.
      - Sets `name` to `decodeURIComponent(link!.pathname).slice(1).replace(/\/$/, "")` when `local`, otherwise `""`.
      - Sets `target` to `local && S.specs.find((spec) => !spec.deleted && [name, `${name}.md`, `${name}/inde…`.
      - Appends `target ? <a key={k} href={`#${encodeURIComponent(target.fil…` to `out`.
    - **Otherwise:**
      - **If** `m[4]`:
        - Appends `<strong key={k}>{m[4]}</strong>` to `out`.
      - **Otherwise:**
        - Appends `<em key={k}>{m[5]}</em>` to `out`.
  - Updates `end = m.index + m[0].length`.
- Returns `[...out, s.slice(end)]`.

*Source: [text.tsx:155–175](../../../../../packages/studio/src/page/text.tsx#L155-L175)*

### `InlineMarkdown(text, file?, className?)`

Inline Markdown rendered as a span, for descriptions and labels outside full Markdown blocks.

*Accepts props `text` (`string`), optional `file` (`string`), and optional `className` (`string`).*

Calls `useStudioSelector(structureVersion)`, then renders a `<span>` view.

*Source: [text.tsx:178–181](../../../../../packages/studio/src/page/text.tsx#L178-L181)*

### `splitMarkdownBlocks(text)`

*Takes `text` (`string`); returns `{ at: number; block: string; }[]`.*

- Calls `text.trim().split("\n")` (as `lines`).
- Sets `blocks` to `[]`.
- Sets `current` to `[]`.
- Sets `startLine` to `0`.
- Sets `fenceChar` to `""`.
- Sets `fenceLen` to `0`.
- Sets `flush` to `() => { if (!current.length) return; blocks.push({ at: startLine, block: current.jo…`.
- **For let i = 0; i < lines.length; i++:**
  - Sets `line` to `lines[i]`.
  - **If** `fenceChar`:
    - Appends `line` to `current`.
    - Sets `close` to `new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`)`.
    - **If** `close.test(line)`:
      - Updates `fenceChar = ""`.
      - Updates `fenceLen = 0`.
    - Skips to the next iteration.
  - **If** `!line.trim()`:
    - Calls `flush()`.
    - Skips to the next iteration.
  - Calls `/^\s*(`{3,}|~{3,})/.exec(line)` (as `open`).
  - **If** `open`:
    - If `current.length`, calls `flush()`.
    - Updates `startLine = i`.
    - Updates `fenceChar = open[1][0]`.
    - Updates `fenceLen = open[1].length`.
    - Appends `line` to `current`.
    - Skips to the next iteration.
  - If `current.length` is missing or false, updates `startLine = i`.
  - Appends `line` to `current`.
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

### `Code(children, className?)`

*Accepts props `children` (`ReactNode`) and optional `className` (`string`).*

Renders a `<pre>` view.

*Source: [text.tsx:260–262](../../../../../packages/studio/src/page/text.tsx#L260-L262)*

### `CollapsibleSection(label, meta?, defaultOpen?, gap?, children)`

Collapsible inspector section with chevron, title, optional count/meta, and persistent toggle state.

*Accepts props `label` (`ReactNode`), optional `meta` (`ReactNode`), optional `defaultOpen` (`boolean`), optional `gap` (`string`), and `children` (`ReactNode`).*

Tracks UI state `open` (initially `defaultOpen`), then renders a `<section>` view, composed of `<Icon>`.

*Source: [text.tsx:265–296](../../../../../packages/studio/src/page/text.tsx#L265-L296)*

### `ViewportToggle(viewport, onChange)`

*Accepts props `viewport` (`"desktop" | "mobile"`) and `onChange` (`(vp: "desktop" | "mobile") => void`).*

Renders a "Viewport" `<div>` view, composed of `<Tooltip>`, `<Icon>`, iterating over `(["desktop", "mobile"] as const)`.

*Source: [text.tsx:298–326](../../../../../packages/studio/src/page/text.tsx#L298-L326)*

### `InspectorToggle(open, onToggle, label?, count?)`

*Accepts props `open` (`boolean`), `onToggle` (`() => void`), optional `label` (`string`), and optional `count` (`number`).*

Sets `tip` to `label ?? (open ? "Hide inspector" : "Show inspector")`, if `count` is present and `count` exceeds `0`, renders a `<Tooltip>` component, composed of `<Button>`, `<Icon>`, and renders a `<IconButton>` component.

*Source: [text.tsx:328–358](../../../../../packages/studio/src/page/text.tsx#L328-L358)*
