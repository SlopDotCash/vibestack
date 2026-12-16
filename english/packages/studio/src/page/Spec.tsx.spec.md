# Spec.tsx

*Source: [packages/studio/src/page/Spec.tsx](../../../../../packages/studio/src/page/Spec.tsx) · TypeScript · rev `6649fa6876f2`*

## Types & Contracts

- **`Drop`** *(type)* — "before" | "after" | "into" | null · [Spec.tsx:19](../../../../../packages/studio/src/page/Spec.tsx#L19)

## Behavior

### `useDrag(uid, kind, accepts)`

Drag a story or rule, and drop one before or after it, or a rule into a story.

*Takes `uid` (`string`), `kind` (`"story" | "rule"`), and `accepts` (`(kind: string) => boolean`); returns `{ drop: any; lifted: any; props: { draggable: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void; onDragOver: (e: DragEvent) => void; onDragLeave: () => any; onDr…`.*

- Tracks UI state `drop` (initially `null`).
- Tracks UI state `lifted` (initially `false`).
- Calls `useRef(0)` (as `liftRafRef`).
- Calls `useEffect(() => () => { if (liftRafRef.current) cancelAnimationFrame(liftRafRef.current…`.
- Returns `{ drop, lifted, props: { draggable: true, onDragStart: (e: DragEvent) => { e.stopPropagat…`.

*Source: [Spec.tsx:22–62](../../../../../packages/studio/src/page/Spec.tsx#L22-L62)*

### `RuleGlyph(role)`

*Accepts props `role` (`RuleRole | undefined`).*

Sets `g` to `ROLE_GLYPH_META[role ?? "domain"]`, then renders a `<Tooltip>` component.

*Source: [Spec.tsx:65–72](../../../../../packages/studio/src/page/Spec.tsx#L65-L72)*

### `keys(e, id)`

The keys on a focused story or rule, beside opening it: move up or down with Alt, delete with Ctrl or ⌘.

*Takes `e` (`KeyboardEvent`) and `id` (`string`).*

- **If** `e.altKey` and `e.key` is "ArrowUp":
  - Calls `e.preventDefault()`.
  - Calls `nudge(id, -1)`.
- **Otherwise:**
  - **If** `e.altKey` and `e.key` is "ArrowDown":
    - Calls `e.preventDefault()`.
    - Calls `nudge(id, 1)`.
  - **Otherwise:**
    - **If** `e.metaKey` or `e.ctrlKey` and `e.key` is "Delete" or `e.key` is "Backspace":
      - Calls `e.preventDefault()`.
      - Calls `removeNode(id)`.

*Source: [Spec.tsx:75–79](../../../../../packages/studio/src/page/Spec.tsx#L75-L79)*

### `MoveMenu(id, kind)`

"Move to…": every story of every spec for a rule, every other spec for a story. Keyboard users' drag and drop.

*Accepts props `id` (`string`) and `kind` (`"story" | "rule"`).*

Calls `useStudioSelector(structureVersion)`, sets `home` to `find(id)?.spec.file`, calls `S.specs.filter((s) => !s.deleted)` (as `specs`), and renders a "Move to" `<select>` view, iterating over `spec.outline.stories`.

*Source: [Spec.tsx:82–96](../../../../../packages/studio/src/page/Spec.tsx#L82-L96)*

### `TextBox(value, onChange, code?, placeholder?, label, className?)`

A text box that grows with what it holds; in code, Tab indents.

*Accepts props `value` (`string`), `onChange` (`(v: string) => void`), optional `code` (`boolean`), optional `placeholder` (`string`), `label` (`string`), and optional `className` (`string`).*

Renders a `<Textarea>` component.

*Source: [Spec.tsx:99–110](../../../../../packages/studio/src/page/Spec.tsx#L99-L110)*

### `Status(mark, children)`

*Accepts props `mark` (`"review" | "bad"`) and `children` (`ReactNode`).*

Renders a `<div>` view.

*Source: [Spec.tsx:112–114](../../../../../packages/studio/src/page/Spec.tsx#L112-L114)*

### `Failure(r)`

A failing check result: its stage and summary, and what it found, such as a counterexample trace.

*Accepts props `r` (`Result`).*

Renders a `<div>` view, composed of `<Status>`, `<Code>`.

*Source: [Spec.tsx:117–122](../../../../../packages/studio/src/page/Spec.tsx#L117-L122)*

### `markOf(changed, fails, review)`

The mark a story or rule carries: failing a check, waiting for review, or unpublished.

*Takes `changed` (`boolean`), `fails` (`Result[] | undefined`), and `review` (`string | undefined`); returns `[Mark, string]`.*

Returns `fails?.length ? ["bad", fails.map((r) => `${r.stage}: ${r.summary}`).join("\n")] : review…`.

*Source: [Spec.tsx:125–126](../../../../../packages/studio/src/page/Spec.tsx#L125-L126)*

### `ModelSummaryStrip(spec, graph, failingCount)`

Quiet inline Model & UI Summary Strip beneath the spec title and intro.

*Accepts props `spec` (`Working`), `graph` (`SpecModelGraph | undefined`), and `failingCount` (`number`).*

- Returns `null` if `graph` is missing or false.
- Sets `hasContent` to `graph.nodes.length > 0 || graph.roles.length > 0 || graph.components.length > 0 || …`.
- Returns `null` if `hasContent` is missing or false.
- Calls `reviewCount(spec.file)` (as `review`).
- Calls `spec.outline.stories.reduce((n, s) => n + s.rules.length, 0)` (as `totalRules`).
- Sets `verdict` to `S.snap?.session.verdict`.
- Renders a `<div>` view, iterating over `graph.nodes` and `graph.components`.

*Source: [Spec.tsx:129–182](../../../../../packages/studio/src/page/Spec.tsx#L129-L182)*

### `StoryTraceStrip(spec, meta, review)`

Quiet Story Trace Strip summarizing state path, transitions, rule counts, tests, and review/proof status.

*Accepts props `spec` (`Working`), `meta` (`StoryMeta | undefined`), and `review` (`string | undefined`).*

- Returns `null` if `meta` is missing or false.
- Sets `parts` to `[]`.
- If `meta.counts.invariants`, appends ``${meta.counts.invariants} invariant${meta.counts.invariant…` to `parts`.
- If `meta.counts.goals`, appends ``${meta.counts.goals} goal${meta.counts.goals === 1 ? "" : …` to `parts`.
- If `meta.counts.steps`, appends ``${meta.counts.steps} step${meta.counts.steps === 1 ? "" : …` to `parts`.
- If `meta.counts.liveness`, appends ``${meta.counts.liveness} liveness`` to `parts`.
- Sets `hasData` to `meta.states.length > 0 || meta.transitions.length > 0 || parts.length > 0 || meta.t…`.
- Returns `null` if `hasData` is missing or false.
- Renders a `<div>` view, iterating over `meta.transitions`.

*Source: [Spec.tsx:185–234](../../../../../packages/studio/src/page/Spec.tsx#L185-L234)*

### `DoneButton(id)`

*Accepts props `id` (`string`).*

Renders a `<Tooltip>` component, composed of `<Button>`, `<Icon>`.

*Source: [Spec.tsx:236–242](../../../../../packages/studio/src/page/Spec.tsx#L236-L242)*

### `focusFirstTextarea(e)`

*Takes `e` (`KeyboardEvent<HTMLInputElement>`).*

- **If** `e.key` is "Enter":
  - Calls `e.preventDefault()`.
  - Calls `e.currentTarget.closest("[data-edit]")?.querySelector("textarea")?.focus()`.

*Source: [Spec.tsx:244–249](../../../../../packages/studio/src/page/Spec.tsx#L244-L249)*

### `StoryEditor(id, story, review)`

True in-place story editor (replaces the story heading and narrative without duplicating a header row).

*Accepts props `id` (`string`), `story` (`Story`), and `review` (`string | undefined`).*

Tracks UI state `draftBody` (initially `() => stripQuote(story.body)`), sets `useQuote` to `story.title.startsWith("Story:") || story.body.trim().startsWith(">")`, and renders a "Story: As a … I want …" `<div>` view, composed of `<Input>`, `<DoneButton>`, `<TextBox>`, `<Status>`.

*Source: [Spec.tsx:252–270](../../../../../packages/studio/src/page/Spec.tsx#L252-L270)*

### `StoryCard`

Calls `memo(function StoryCard({ spec, was: _was, stories, story, s, byKey, graph }: { spec: W…` (as `StoryCard`).

*Source: [Spec.tsx:272–336](../../../../../packages/studio/src/page/Spec.tsx#L272-L336)*

### `RuleItem`

Calls `memo(function RuleItem({ spec, was: _was, story, rule, r, byKey, ruleMeta }: { spec: Wo…` (as `RuleItem`).

*Source: [Spec.tsx:338–429](../../../../../packages/studio/src/page/Spec.tsx#L338-L429)*

### `RuleEditor(id, rule, role)`

True in-place rule editor inside a single primary-accented card, with integrated Quint micro-toolbar.

*Accepts props `id` (`string`), `rule` (`Rule`), and `role` (`RuleRole | undefined`).*

Calls `useMemo<EditableItem[]>(() => { const parsed = itemsOf(rule.body); return parsed.length…` (as `fallback`), sets `items` to `S.items.get(id) ?? fallback`, sets `set` to `(next: EditableItem[]) => { S.items.set(id, next); editRule(id, rule.title, next); …`, and renders a "One checkable sentence" `<div>` view, composed of `<RuleGlyph>`, `<Input>`, `<DoneButton>`, `<IconButton>`, `<TextBox>`, `<Button>`, iterating over `items`.

*Source: [Spec.tsx:432–478](../../../../../packages/studio/src/page/Spec.tsx#L432-L478)*

### `ComponentPeek(component, spec, graph)`

On-demand right Component Peek Drawer showing live story states, wired guards, and linked rules.

*Accepts props `component` (`Component`), `spec` (`Working`), and `graph` (`SpecModelGraph | undefined`).*

Sets `wiredRules` to `graph ? Object.values(graph.rules).filter((rm) => rm.components.some((c) => c.name …`, then renders a "Component peek" `<aside>` view, composed of `<IconButton>`, `<InlineMarkdown>`, `<RuleGlyph>`, iterating over `component.stories.slice(0, 6)`, `component.uses`, and `wiredRules`.

*Source: [Spec.tsx:481–547](../../../../../packages/studio/src/page/Spec.tsx#L481-L547)*

### `Conflict(spec)`

A spec changed on disk while this page edits it: what changed there, so that keeping these edits is a choice.

*Accepts props `spec` (`Working`).*

- Finds the matching item in `S.snap!.specs` ((s) => s.file === spec.file) (as `fresh`).
- Sets `titles` to `(o: Outline) => new Map(nodesOfOutline(spec.file, o).map((n) => [n.key, (n.rule ?? …`.
- Calls `titles(spec.was)` (as `was`).
- Sets `now` to `titles(fresh.outline)` when `fresh`, otherwise `new Map<string, string>()`.
- Calls `[...now].filter(([k, v]) => was.get(k) !== v).map(([k]) => k).concat([...was.keys()].fi…` (as `there`).
- Renders a `<Alert>` component, composed of `<Button>`.

*Source: [Spec.tsx:550–563](../../../../../packages/studio/src/page/Spec.tsx#L550-L563)*

### `HeadEditor(headId, spec)`

*Accepts props `headId` (`string`) and `spec` (`Working`).*

Sets `o` to `spec.outline`, tracks UI state `draftBody` (initially `() => o.body.trim()`), and renders a "Title" `<div>` view, composed of `<Input>`, `<DoneButton>`, `<TextBox>`.

*Source: [Spec.tsx:567–582](../../../../../packages/studio/src/page/Spec.tsx#L567-L582)*

### `Spec(spec)`

*Accepts props `spec` (`Working`).*

- Calls `failures()` (as `{ byKey, bySpec }`).
- Sets `o` to `spec.outline`.
- Calls `ui(spec.file, "head")` (as `headId`).
- Calls `bySpec.get(spec.file)?.filter((r) => !r.rules?.length)` (as `specFails`).
- Sets `allSpecFails` to `bySpec.get(spec.file)?.length ?? 0`.
- Calls `graphOf(spec.file)` (as `graph`).
- Sets `peeked` to `S.peekComponent ? S.components?.components.find((c) => c.name === S.peekComponent |…`.
- Sets `allOpen` to `o.stories.length > 0 && o.stories.every((s) => S.open.has(ui(spec.file, s.id)))`.
- Calls `o.stories.some((s) => S.open.has(ui(spec.file, s.id)))` (as `anyOpen`).
- Renders a `<div>` view, composed of `<Conflict>`, `<Failure>`, `<Alert>`, `<Button>`, `<HeadEditor>`, `<IconButton>`, iterating over `specFails` and `o.stories`.

*Source: [Spec.tsx:584–643](../../../../../packages/studio/src/page/Spec.tsx#L584-L643)*
