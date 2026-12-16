# Spec.tsx

*Source: [packages/studio/src/page/Spec.tsx](../../../../../packages/studio/src/page/Spec.tsx) · TypeScript · rev `6649fa6876f2`*

## Overview

```mermaid
flowchart LR
    Failure["Failure"]
    Status["Status"]
    StoryEditor["StoryEditor"]
    TextBox["TextBox"]
    DoneButton["DoneButton"]
    RuleEditor["RuleEditor"]
    RuleGlyph["RuleGlyph"]
    ComponentPeek["ComponentPeek"]
    Conflict["Conflict"]
    keys["keys"]
    HeadEditor["HeadEditor"]
    Spec["Spec"]
    Failure --> Status
    StoryEditor --> TextBox
    StoryEditor --> Status
    StoryEditor --> DoneButton
    RuleEditor --> RuleGlyph
    RuleEditor --> TextBox
    RuleEditor --> DoneButton
    ComponentPeek --> RuleGlyph
    Conflict --> keys
    HeadEditor --> TextBox
    HeadEditor --> DoneButton
    Spec --> Failure
    Spec --> Conflict
    Spec --> HeadEditor
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Drop`** | type | "before", "after", or "into" | [Spec.tsx:19](../../../../../packages/studio/src/page/Spec.tsx#L19) |

## Behavior

### `useDrag(uid, kind, accepts)`

Drag a story or rule, and drop one before or after it, or a rule into a story.

*Takes `uid` (text), `kind` ("story" or "rule"), and `accepts` (function returning yes/no flag); returns `{ drop: any; lifted: any; props: { draggable: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void; onDragOver: (e: DragEvent) => void; onDragLeave: () => any; onDr…`.*

- Tracks UI state `drop` (initially `null`).
- Tracks UI state `lifted` (initially `false`).
- Keeps a mutable reference `liftRafRef` across renders (starting at `0`).
- Within a managed resource scope (on mount/change of []):
- Returns an object containing `drop`, `props`, `draggable`, and `onDragStart`.

*Source: [Spec.tsx:22–62](../../../../../packages/studio/src/page/Spec.tsx#L22-L62)*

### `DROP`

| Key | Value |
| :--- | :--- |
| `before` | "border-t-2 border-t-primary" |
| `after` | "border-b-2 border-b-primary" |
| `into` | "outline-2 outline-dashed outline-primary" |

*Source: [Spec.tsx:63](../../../../../packages/studio/src/page/Spec.tsx#L63)*

### `RuleGlyph(role)`

*Accepts props `role` (optional `RuleRole`).*

Sets `g` to `ROLE_GLYPH_META[role ?? "domain"]`, then renders a `Tooltip` component.

*Source: [Spec.tsx:65–72](../../../../../packages/studio/src/page/Spec.tsx#L65-L72)*

### `keys(e, id)`

The keys on a focused story or rule, beside opening it: move up or down with Alt, delete with Ctrl or ⌘.

*Takes `e` (`KeyboardEvent`) and `id` (text).*

- When `e.altKey` and the e's key is "ArrowUp":
  - Calls `e.preventDefault()`.
  - Calls `nudge(id, -1)`.
- Otherwise:
  - When `e.altKey` and the e's key is "ArrowDown":
    - Calls `e.preventDefault()`.
    - Calls `nudge(id, 1)`.
  - Otherwise:
    - When `e.metaKey` or `e.ctrlKey` and the e's key is "Delete" or the e's key is "Backspace":
      - Calls `e.preventDefault()`.
      - Calls `removeNode(id)`.

*Source: [Spec.tsx:75–79](../../../../../packages/studio/src/page/Spec.tsx#L75-L79)*

### `MoveMenu(id, kind)`

"Move to…": every story of every spec for a rule, every other spec for a story. Keyboard users' drag and drop.

*Accepts props `id` (text) and `kind` ("story" or "rule").*

Calls `useStudioSelector(structureVersion)`, sets the home to `find(id)?.spec.file`, filters the s' specs to items where its deleted is missing, and renders a "Move to" layout, iterating over `spec.outline.stories`.

*Source: [Spec.tsx:82–96](../../../../../packages/studio/src/page/Spec.tsx#L82-L96)*

### `TextBox(value, onChange, code?, placeholder?, label, className?)`

A text box that grows with what it holds; in code, Tab indents.

*Accepts props `value` (text), `onChange` (function returning nothing), optional `code` (yes/no flag), optional `placeholder` (text), `label` (text), and optional `className` (text).*

Renders a `Textarea` component.

*Source: [Spec.tsx:99–110](../../../../../packages/studio/src/page/Spec.tsx#L99-L110)*

### `Status(mark, children)`

*Accepts props `mark` ("review" or "bad") and `children` (`ReactNode`).*

Renders a layout.

*Source: [Spec.tsx:112–114](../../../../../packages/studio/src/page/Spec.tsx#L112-L114)*

### `Failure(r)`

A failing check result: its stage and summary, and what it found, such as a counterexample trace.

*Accepts props `r` (`Result`).*

Renders a layout, composed of `Status`, `Code`.

*Source: [Spec.tsx:117–122](../../../../../packages/studio/src/page/Spec.tsx#L117-L122)*

### `markOf(changed, fails, review)`

The mark a story or rule carries: failing a check, waiting for review, or unpublished.

*Takes `changed` (yes/no flag), `fails` (optional list of `Result`), and `review` (optional text); returns `[Mark, string]`.*

Returns `fails?.length ? ["bad", fails.map((r) => `${r.stage}: ${r.summary}`).join("\n")] : review…`.

*Source: [Spec.tsx:125–126](../../../../../packages/studio/src/page/Spec.tsx#L125-L126)*

### `ModelSummaryStrip(spec, graph, failingCount)`

Quiet inline Model & UI Summary Strip beneath the spec title and intro.

*Accepts props `spec` (`Working`), `graph` (optional `SpecModelGraph`), and `failingCount` (number).*

- Returns nothing (`null`) if the graph is missing.
- Sets the has content to whether the graph's nodes is non-empty or the graph's roles is non-empty or the graph's components is non-empty or `…`.
- Returns nothing (`null`) if the has content is missing.
- Calls `reviewCount(spec.file)`.
- Calls `spec.outline.stories.reduce((n, s) => n + s.rules.length, 0)`.
- Sets the verdict to `S.snap?.session.verdict`.
- Renders a layout, iterating over `graph.nodes` and `graph.components`.

*Source: [Spec.tsx:129–182](../../../../../packages/studio/src/page/Spec.tsx#L129-L182)*

### `StoryTraceStrip(spec, meta, review)`

Quiet Story Trace Strip summarizing state path, transitions, rule counts, tests, and review/proof status.

*Accepts props `spec` (`Working`), `meta` (optional `StoryMeta`), and `review` (optional text).*

```mermaid
flowchart TD
    s1(["StoryTraceStrip"])
    s2{"the metadata is missing?"}
    s1 --> s2
    s3["Return null"]
    s2 -- "Yes" --> s3
    s4["Set parts"]
    s2 --> s4
    s5{"meta.counts.invariants?"}
    s4 --> s5
    s6["Appends ${meta.counts.invariants} invariant…"]
    s5 -- "Yes" --> s6
    s7{"meta.counts.goals?"}
    s5 --> s7
    s8["Appends ${meta.counts.goals} goal${meta.cou…"]
    s7 -- "Yes" --> s8
    s9{"meta.counts.steps?"}
    s7 --> s9
    s10["Appends ${meta.counts.steps} step${meta.cou…"]
    s9 -- "Yes" --> s10
    s11{"meta.counts.liveness?"}
    s9 --> s11
    s12["Appends ${meta.counts.liveness} liveness to…"]
    s11 -- "Yes" --> s12
    s13["Set has data"]
    s11 --> s13
    s14{"the has data is missing?"}
    s13 --> s14
    s15["Return null"]
    s14 -- "Yes" --> s15
    s16["renders a layout, iterating over meta.transit…"]
    s14 --> s16
```

- Returns nothing (`null`) if the metadata is missing.
- Sets the parts to an empty list.
- If `meta.counts.invariants`, appends ``${meta.counts.invariants} invariant${meta.counts.invariant…` to the parts.
- If `meta.counts.goals`, appends whether ``${meta.counts.goals} goal${meta.counts.goals` is `1 ? "" : …` to the parts.
- If `meta.counts.steps`, appends whether ``${meta.counts.steps} step${meta.counts.steps` is `1 ? "" : …` to the parts.
- If `meta.counts.liveness`, appends ``${meta.counts.liveness} liveness`` to the parts.
- Sets the has data to whether the metadata's states is non-empty or the metadata's transitions is non-empty or the parts is non-empty or `meta.t…`.
- Returns nothing (`null`) if the has data is missing.
- Renders a layout, iterating over `meta.transitions`.

*Source: [Spec.tsx:185–234](../../../../../packages/studio/src/page/Spec.tsx#L185-L234)*

### `DoneButton(id)`

*Accepts props `id` (text).*

Renders a `Tooltip` component, composed of `Button`, `Icon`.

*Source: [Spec.tsx:236–242](../../../../../packages/studio/src/page/Spec.tsx#L236-L242)*

### `focusFirstTextarea(e)`

*Takes `e` (`KeyboardEvent<HTMLInputElement>`).*

- When the e's key is "Enter":
  - Calls `e.preventDefault()`.
  - Calls `e.currentTarget.closest("[data-edit]")?.querySelector("textarea")?.focus()`.

*Source: [Spec.tsx:244–249](../../../../../packages/studio/src/page/Spec.tsx#L244-L249)*

### `StoryEditor(id, story, review)`

True in-place story editor (replaces the story heading and narrative without duplicating a header row).

*Accepts props `id` (text), `story` (`Story`), and `review` (optional text).*

Tracks UI state `draftBody` (initially `() => stripQuote(story.body)`), sets the use quote to whether the story's title starts with "Story:" or `story.body.trim().startsWith("` exceeds `")`, and renders a "Story: As a … I want …" layout, composed of `Input`, `DoneButton`, `TextBox`, `Status`.

*Source: [Spec.tsx:252–270](../../../../../packages/studio/src/page/Spec.tsx#L252-L270)*

### `StoryCard`

Calls `memo(function StoryCard({ spec, was: _was, stories, story, s, byKey, graph }: { spec: W…`.

*Source: [Spec.tsx:272–336](../../../../../packages/studio/src/page/Spec.tsx#L272-L336)*

### `RuleItem`

Calls `memo(function RuleItem({ spec, was: _was, story, rule, r, byKey, ruleMeta }: { spec: Wo…`.

*Source: [Spec.tsx:338–429](../../../../../packages/studio/src/page/Spec.tsx#L338-L429)*

### `RuleEditor(id, rule, role)`

True in-place rule editor inside a single primary-accented card, with integrated Quint micro-toolbar.

*Accepts props `id` (text), `rule` (`Rule`), and `role` (optional `RuleRole`).*

- Helper **`fallback (memoized on [rule.body])`** — Calls `itemsOf(rule.body)`, then returns `parsed.length ? parsed.map((item) => makeEditableItem(item.quint, item.text)) : [makeEdit…`.
- Sets the items to `S.items.get(id)` (falling back to the fallback).
- Helper **`set(next)`:**
  - Saves the ID in the s' items.
  - Calls `editRule(id, rule.title, next)`.
  - Calls `redraw()`.
- Renders a "One checkable sentence" layout, composed of `RuleGlyph`, `Input`, `DoneButton`, `IconButton`, `TextBox`, `Button`, iterating over `items`.

*Source: [Spec.tsx:432–478](../../../../../packages/studio/src/page/Spec.tsx#L432-L478)*

### `ComponentPeek(component, spec, graph)`

On-demand right Component Peek Drawer showing live story states, wired guards, and linked rules.

*Accepts props `component` (`Component`), `spec` (`Working`), and `graph` (optional `SpecModelGraph`).*

Sets the wired rules to `graph ? Object.values(graph.rules).filter((rm) => rm.components.some((c) => c.name …`, then renders a "Component peek" layout, composed of `IconButton`, `InlineMarkdown`, `RuleGlyph`, iterating over `component.stories.slice(0, 6)`, `component.uses`, and `wiredRules`.

*Source: [Spec.tsx:481–547](../../../../../packages/studio/src/page/Spec.tsx#L481-L547)*

### `Conflict(spec)`

A spec changed on disk while this page edits it: what changed there, so that keeping these edits is a choice.

*Accepts props `spec` (`Working`).*

- Finds the entry in `S.snap!.specs` whose file matches the spec's file.
- Helper **`titles(o)`** — Returns `new Map(nodesOfOutline(spec.file, o).map((n) => [n.key, (n.rule ?? n.story).body]))`.
- Calls `titles(spec.was)`.
- Sets the now to `titles(fresh.outline)` when the fresh exists, otherwise `new Map<string, string>()`.
- Calls `[...now].filter(([k, v]) => was.get(k) !== v).map(([k]) => k).concat([...was.keys()].fi…`.
- Renders a `Alert` component, composed of `Button`.

*Source: [Spec.tsx:550–563](../../../../../packages/studio/src/page/Spec.tsx#L550-L563)*

### `HeadEditor(headId, spec)`

*Accepts props `headId` (text) and `spec` (`Working`).*

Sets `o` to the spec's outline, tracks UI state `draftBody` (initially `() => o.body.trim()`), and renders a "Title" layout, composed of `Input`, `DoneButton`, `TextBox`.

*Source: [Spec.tsx:567–582](../../../../../packages/studio/src/page/Spec.tsx#L567-L582)*

### `Spec(spec)`

*Accepts props `spec` (`Working`).*

- Calls `failures()`.
- Sets `o` to the spec's outline.
- Calls `ui(spec.file, "head")`.
- Filters `bySpec.get(spec.file)` to items where `!r.rules?.length`.
- Sets the all spec fails to `bySpec.get(spec.file)?.length` (falling back to 0).
- Calls `graphOf(spec.file)`.
- Sets the peeked to `S.peekComponent ? S.components?.components.find((c) => c.name === S.peekComponent |…`.
- Sets the all open to `o.stories.length > 0 && o.stories.every((s) => S.open.has(ui(spec.file, s.id)))`.
- Checks whether any item in the o's stories satisfies `S.open.has(ui(spec.file, s.id))`.
- Renders a layout, composed of `Conflict`, `Failure`, `Alert`, `Button`, `HeadEditor`, `IconButton`, iterating over `specFails` and `o.stories`.

*Source: [Spec.tsx:584–643](../../../../../packages/studio/src/page/Spec.tsx#L584-L643)*
