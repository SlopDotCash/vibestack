# Rail.tsx

*Source: [packages/studio/src/page/Rail.tsx](../../../../../packages/studio/src/page/Rail.tsx) · TypeScript · rev `42bc2f0463c1`*

## Overview

```mermaid
flowchart LR
    ComponentTree["ComponentTree"]
    TreeHeader["TreeHeader"]
    PrototypeTree["PrototypeTree"]
    Rail["Rail"]
    StoryToc["StoryToc"]
    StateToc["StateToc"]
    ComponentTree --> TreeHeader
    PrototypeTree --> TreeHeader
    Rail --> StoryToc
    Rail --> StateToc
```

## Behavior

### `StoryToc(spec)`

*Accepts props `spec` (`Working`).*

- Returns nothing (`null`) if the spec's outline stories length is missing.
- Helper **`jump(storyId)`:**
  - Calls `ui(spec.file, storyId)`.
  - Calls `S.open.add(id)`.
  - Calls `redraw()`.
  - Calls `requestAnimationFrame(() => document.querySelector(`[data-uid="${cssEscape(id)}"]`)?.sc…`.
- Renders a layout, iterating over `spec.outline.stories`.

*Source: [Rail.tsx:14–39](../../../../../packages/studio/src/page/Rail.tsx#L14-L39)*

### `StateToc(spec)`

*Accepts props `spec` (`Working`).*

- Tracks UI state `statesOpen` (initially `true`).
- Tracks UI state `edgesOpen` (initially `true`).
- Calls `graphOf(spec.file)`.
- Returns nothing (`null`) if the graph is missing or the graph's nodes length is missing.
- Sets the seen to `new Set<string>()`.
- Filters the graph's edges to items where `{ if (seen.has(e.name)) return false; seen.add(e.nam…`.
- Renders a layout, composed of `Icon`, `Dot`.

*Source: [Rail.tsx:41–88](../../../../../packages/studio/src/page/Rail.tsx#L41-L88)*

### `TreeHeader(title, open, onToggle, current, onOpen, count, children?)`

*Accepts props `title` (text), `open` (yes/no flag), `onToggle` (function returning nothing), `current` (yes/no flag), `onOpen` (function returning nothing), `count` (`ReactNode`), and optional `children` (`ReactNode`).*

Renders a layout, composed of `Icon`.

*Source: [Rail.tsx:90–107](../../../../../packages/studio/src/page/Rail.tsx#L90-L107)*

### `ComponentTree(index)`

*Accepts props `index` (`ComponentIndex`).*

- Tracks UI state `open` (initially `true`).
- Tracks UI state `searching` (initially `false`).
- Tracks UI state `filter` (initially `""`).
- Memoizes `{ layouts, primitives }` when [index] changes.
- Sets the in components to S.view === "components" || S.view === "split.
- Filters `filter.trim().toLowerCase().split(/\s+/)` to items `Boolean`.
- Helper **`matches(c)`** — Returns `!words.length || words.every((w) => `${c.name} ${c.package} ${c.model?.spec ?? ""}`.toLow…`.
- Filters the layouts to items `({ component }) => matches(component)`.
- Filters the primitives to items `({ component }) => matches(component)`.
- Helper **`renderSection(title, children)`** — Renders a layout.
- Renders a "Filter components" layout, composed of `TreeHeader`, `IconButton`, `Input`.

*Source: [Rail.tsx:109–176](../../../../../packages/studio/src/page/Rail.tsx#L109-L176)*

### `PrototypeTree()`

Tracks UI state `open` (initially `true`), sets the files to `S.prototypes?.files` (falling back to an empty list), sets the total notes to `S.prototypes?.notes.length` (falling back to 0), and renders a layout, composed of `TreeHeader`, iterating over `files`.

*Source: [Rail.tsx:178–224](../../../../../packages/studio/src/page/Rail.tsx#L178-L224)*

### `Rail()`

- Sets the fails to `failures().bySpec`.
- Tracks UI state `specsOpen` (initially `true`).
- Tracks UI state `name` (initially `""`).
- Tracks UI state `adding` (initially `false`).
- Tracks UI state `over` (initially `""`).
- Helper **`create()`:**
  - Returns if `!name.trim()`.
  - Calls `newSpec(name.trim())`.
  - Calls `setName("")`.
  - Calls `setAdding(false)`.
- Sets the show new spec to whether the adding exists or `!!S.snap` and the s' specs is empty.
- Sets the verdict to `S.snap?.session.verdict`.
- Renders a "Specs" layout, composed of `Icon`, `IconButton`, `Skeleton`, `Dot`, `StoryToc`, `StateToc`, iterating over `S.specs`.

*Source: [Rail.tsx:226–322](../../../../../packages/studio/src/page/Rail.tsx#L226-L322)*
