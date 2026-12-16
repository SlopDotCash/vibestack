# text.tsx

*Source: [packages/studio/src/page/text.tsx](../../../../../packages/studio/src/page/text.tsx) · TypeScript · rev `f57a8a98d1ff`*

## Overview

```mermaid
flowchart LR
    IconButton["IconButton"]
    Icon["Icon"]
    Tooltip["Tooltip"]
    CollapsibleSection["CollapsibleSection"]
    ViewportToggle["ViewportToggle"]
    InspectorToggle["InspectorToggle"]
    IconButton --> Icon
    IconButton --> Tooltip
    CollapsibleSection --> Icon
    ViewportToggle --> Icon
    ViewportToggle --> Tooltip
    InspectorToggle --> Icon
    InspectorToggle --> Tooltip
    InspectorToggle --> IconButton
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`IconName`** | type | `keyof typeof ICONS` | [text.tsx:43](../../../../../packages/studio/src/page/text.tsx#L43) |
| **`StoryBinding`** | type | `{ "data-story"?: string; "data-quint"?: string }` | [text.tsx:99](../../../../../packages/studio/src/page/text.tsx#L99) |
| **`Mark`** | type | Where a spec, story or rule stands: failing a check, waiting for review, unpublished, or in step (no dot). (`"bad" \| "review" \| "dirty" \| "ok" \| ""`) | [text.tsx:148](../../../../../packages/studio/src/page/text.tsx#L148) |

## Behavior

### `Icon(name, className?)`

*Accepts props `name` (`IconName`) and optional `className` (text).*

Renders a layout.

*Source: [text.tsx:45–49](../../../../../packages/studio/src/page/text.tsx#L45-L49)*

### `TIP_SIDE`

| Key | Value |
| :--- | :--- |
| `top` | "bottom-full mb-1.5" |
| `bottom` | "top-full mt-1.5" |

*Source: [text.tsx:51](../../../../../packages/studio/src/page/text.tsx#L51)*

### `TIP_ALIGN`

| Key | Value |
| :--- | :--- |
| `left` | "left-0" |
| `center` | "left-1/2 -translate-x-1/2" |
| `right` | "right-0" |

*Source: [text.tsx:52](../../../../../packages/studio/src/page/text.tsx#L52)*

### `Tooltip(label, shortcut?, side?, align?, children)`

Instant token-styled tooltip mounted on hover or keyboard focus.

*Accepts props `label` (text), optional `shortcut` (text), optional `side` ("top" or "bottom"), optional `align` ("left", "center", or "right"), and `children` (`ReactNode`).*

Tracks UI state `shown` (initially `false`), calls `useId()`, and renders a layout, with conditional content.

*Source: [text.tsx:55–97](../../../../../packages/studio/src/page/text.tsx#L55-L97)*

### `IconButton(name, label, shortcut, onClick, danger?, active?, disabled?, side?, align?, className, binding)`

A small button that is only an icon, named by `label` with an instant tooltip.

*Accepts props `name`, `label`, `shortcut`, `onClick`, optional `danger`, optional `active`, optional `disabled`, optional `side`, optional `align`, `className`, and `binding`.*

Renders a `Tooltip` component, composed of `Button`, `Icon`.

*Source: [text.tsx:102–145](../../../../../packages/studio/src/page/text.tsx#L102-L145)*

### `DOT`

| Key | Value |
| :--- | :--- |
| `bad` | "bg-destructive" |
| `review` | "bg-warn" |
| `dirty` | "bg-primary" |
| `ok` | "bg-ok" |
| `` | "" |

*Source: [text.tsx:149](../../../../../packages/studio/src/page/text.tsx#L149)*

### `Dot(mark, label)`

*Accepts props `mark` (`Mark`) and `label` (text).*

Renders a layout.

*Source: [text.tsx:150–152](../../../../../packages/studio/src/page/text.tsx#L150-L152)*

### `inline(s, file)`

Inline Markdown: code, links (to another spec, or out), strong and emphasis.

*Takes `s` (text) and `file` (text); returns list of `ReactNode`.*

```mermaid
flowchart TD
    s1(["inline"])
    s2["Set out"]
    s1 --> s2
    s3["Set end"]
    s2 --> s3
    s4["For each m in s.matchAll(/([^]+)/\[([^\]]+)\]…"]
    s3 --> s4
    s5(["Return [...out, s.slice(end)]"])
    s4 --> s5
```

- Sets the out to an empty list.
- Sets the end to 0.
- For each `m` in `s.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*…`:
  - Appends `s.slice(end, m.index)` to the out.
  - Sets `k` to the m's index.
  - When `m[1]`:
    - Appends `<code key={k} className="rounded-sm bg-muted px-1 font-mono…` to the out.
  - Otherwise:
    - When `m[2]`:
      - Sets the link to nothing (`undefined`).
      - Tries to updates the link to `new URL(m[3], new URL(file, "https://spec.invalid/"))`; if that fails, updates the link to nothing (`undefined`).
      - Sets the local to link?.origin === "https://spec.invalid.
      - Sets the name to `decodeURIComponent(link!.pathname).slice(1).replace(/\/$/, "")` when the local exists, otherwise "".
      - Sets the target to `local && S.specs.find((spec) => !spec.deleted && [name, `${name}.md`, `${name}/inde…`.
      - Appends `target ? <a key={k} href={`#${encodeURIComponent(target.fil…` to the out.
    - Otherwise:
      - When `m[4]`:
        - Appends `<strong key={k}>{m[4]}</strong>` to the out.
      - Otherwise:
        - Appends `<em key={k}>{m[5]}</em>` to the out.
  - Updates the end to `m.index + m[0].length`.
- Returns `[...out, s.slice(end)]`.

*Source: [text.tsx:155–175](../../../../../packages/studio/src/page/text.tsx#L155-L175)*

### `InlineMarkdown(text, file?, className?)`

Inline Markdown rendered as a span, for descriptions and labels outside full Markdown blocks.

*Accepts props `text` (text), optional `file` (text), and optional `className` (text).*

Calls `useStudioSelector(structureVersion)`, then renders a layout.

*Source: [text.tsx:178–181](../../../../../packages/studio/src/page/text.tsx#L178-L181)*

### `splitMarkdownBlocks(text)`

*Takes `text` (text); returns list of `{ at: number; block: string; }`.*

```mermaid
flowchart TD
    s1(["splitMarkdownBlocks"])
    s2["Splits text.trim() on \n"]
    s1 --> s2
    s3["Set blocks"]
    s2 --> s3
    s4["Set current"]
    s3 --> s4
    s5["Set start line"]
    s4 --> s5
    s6["Set fence char"]
    s5 --> s6
    s7["Set fence length"]
    s6 --> s7
    s8["Set flush()"]
    s7 --> s8
    s9["For let i = 0; i lines.length; i++"]
    s8 --> s9
    s10["flush()"]
    s9 --> s10
    s11(["Return blocks"])
    s10 --> s11
```

- Splits `text.trim()` on "\n".
- Sets the blocks to an empty list.
- Sets the current to an empty list.
- Sets the start line to 0.
- Sets the fence char to "".
- Sets the fence length to 0.
- Helper **`flush()`:**
  - Returns if the current's length is missing.
  - Appends `{ at: startLine, block: current.join("\n") }` to the blocks.
  - Updates the current to an empty list.
- For let i = 0; i < lines.length; i++:
  - Sets the line to the entry for `i` in lines.
  - When the fence char exists:
    - Appends the line to the current.
    - Sets the close to `new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`)`.
    - When `close.test(line)`:
      - Updates the fence char to "".
      - Updates the fence length to 0.
    - Skips to the next iteration.
  - When `!line.trim()`:
    - Calls `flush()`.
    - Skips to the next iteration.
  - Calls `/^\s*(`{3,}|~{3,})/.exec(line)`.
  - When the open exists:
    - If `current.length`, calls `flush()`.
    - Updates the start line to `i`.
    - Updates the fence char to `open[1][0]`.
    - Updates the fence length to `open[1].length`.
    - Appends the line to the current.
    - Skips to the next iteration.
  - If the current's length is missing, updates the start line to `i`.
  - Appends the line to the current.
- Calls `flush()`.
- Returns the blocks.

*Source: [text.tsx:183–226](../../../../../packages/studio/src/page/text.tsx#L183-L226)*

### `Markdown`

Markdown, as far as specs use it: paragraphs, quotes, lists, code and tables kept as written.

Calls `memo(function Markdown({ text, file, className }: { text: string; file: string; classNa…`.

*Source: [text.tsx:229–241](../../../../../packages/studio/src/page/text.tsx#L229-L241)*

### `KIND`

| Key | Value |
| :--- | :--- |
| `com` | "text-muted-foreground italic" |
| `str` | "text-ok" |
| `num` | "text-warn" |
| `kw` | "text-primary" |
| `def` | "font-semibold" |

*Source: [text.tsx:244](../../../../../packages/studio/src/page/text.tsx#L244)*

### `Quint`

Quint, marked: keywords, the names a block defines, strings, numbers and comments.

Calls `memo(function Quint({ code }: { code: string }) { const out: ReactNode[] = []; let end …`.

*Source: [text.tsx:246–258](../../../../../packages/studio/src/page/text.tsx#L246-L258)*

### `Code(children, className?)`

*Accepts props `children` (`ReactNode`) and optional `className` (text).*

Renders a layout.

*Source: [text.tsx:260–262](../../../../../packages/studio/src/page/text.tsx#L260-L262)*

### `CollapsibleSection(label, meta?, defaultOpen?, gap?, children)`

Collapsible inspector section with chevron, title, optional count/meta, and persistent toggle state.

*Accepts props `label` (`ReactNode`), optional `meta` (`ReactNode`), optional `defaultOpen` (yes/no flag), optional `gap` (text), and `children` (`ReactNode`).*

Tracks UI state `open` (initially `defaultOpen`), then renders a layout, composed of `Icon`.

*Source: [text.tsx:265–296](../../../../../packages/studio/src/page/text.tsx#L265-L296)*

### `ViewportToggle(viewport, onChange)`

*Accepts props `viewport` ("desktop" or "mobile") and `onChange` (function returning nothing).*

Renders a "Viewport" layout, composed of `Tooltip`, `Icon`, iterating over `(["desktop", "mobile"] as const)`.

*Source: [text.tsx:298–326](../../../../../packages/studio/src/page/text.tsx#L298-L326)*

### `InspectorToggle(open, onToggle, label?, count?)`

*Accepts props `open` (yes/no flag), `onToggle` (function returning nothing), optional `label` (text), and optional `count` (number).*

Sets the tip to the label (falling back to `(open ? "Hide inspector" : "Show inspector")`), if the count is set and the count exceeds 0, renders a `Tooltip` component, composed of `Button`, `Icon`, and renders a `IconButton` component.

*Source: [text.tsx:328–358](../../../../../packages/studio/src/page/text.tsx#L328-L358)*
