# Spec.tsx

*Source: [packages/studio/src/page/Spec.tsx](../../../../../packages/studio/src/page/Spec.tsx) · TypeScript · rev `6649fa6876f2`*

## Types & Contracts

- **`Drop`** *(type)* — "before" | "after" | "into" | null · [Spec.tsx:19](../../../../../packages/studio/src/page/Spec.tsx#L19)

## Behavior

### `useDrag(uid, kind, accepts)`

Drag a story or rule, and drop one before or after it, or a rule into a story.

*Takes `uid: string`, `kind: "story" | "rule"`, `accepts: (kind: string) => boolean`; returns `{ drop: any; lifted: any; props: { draggable: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void; onDragOver: (e: DragEvent) => void; onDragLeave: () => any; onDr…`.*

- Calls `useState<Drop>(null)` (as `[drop, setDrop]`).
- Calls `useState(false)` (as `[lifted, setLifted]`).
- Calls `useRef(0)` (as `liftRafRef`).
- Calls `useEffect(() => () => { if (liftRafRef.current) cancelAnimationFrame(liftRafRef.current…`.
- Returns `{ drop, lifted, props: { draggable: true, onDragStart: (e: DragEvent) => { e.stopPropagat…`.

*Source: [Spec.tsx:22–62](../../../../../packages/studio/src/page/Spec.tsx#L22-L62)*

### `RuleGlyph({ role })`

*Takes `{ role }: { role: RuleRole | undefined }`.*

Computes `g` as `ROLE_GLYPH_META[role ?? "domain"]`, then returns `<Tooltip label={g.title} align="left"> <span aria-hidden className={cn("w-4 flex-none tex…`.

*Source: [Spec.tsx:65–72](../../../../../packages/studio/src/page/Spec.tsx#L65-L72)*

### `keys(e, id)`

The keys on a focused story or rule, beside opening it: move up or down with Alt, delete with Ctrl or ⌘.

*Takes `e: KeyboardEvent`, `id: string`.*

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

### `MoveMenu({ id, kind })`

"Move to…": every story of every spec for a rule, every other spec for a story. Keyboard users' drag and drop.

*Takes `{ id, kind }: { id: string; kind: "story" | "rule" }`.*

Calls `useStudioSelector(structureVersion)`, computes `home` as `find(id)?.spec.file`, calls `S.specs.filter((s) => !s.deleted)` (as `specs`), and returns `<select title="Move to…" aria-label="Move to" value="" onClick={(e) => e.stopPropagation(…`.

*Source: [Spec.tsx:82–96](../../../../../packages/studio/src/page/Spec.tsx#L82-L96)*

### `TextBox({ value, onChange, code = false…)`

A text box that grows with what it holds; in code, Tab indents.

*Takes `{ value, onChange, code = false…: { value: string; onChange: (v: string) => void;…`.*

Returns `<Textarea value={value} rows={1} spellCheck={!code} placeholder={placeholder} aria-label=…`.

*Source: [Spec.tsx:99–110](../../../../../packages/studio/src/page/Spec.tsx#L99-L110)*

### `Status({ mark, children })`

*Takes `{ mark, children }: { mark: "review" | "bad"; children: ReactNode }`.*

Returns `<div className={cn("text-xs", mark === "review" ? "text-warn" : "text-destructive")}>{chi…`.

*Source: [Spec.tsx:112–114](../../../../../packages/studio/src/page/Spec.tsx#L112-L114)*

### `Failure({ r })`

A failing check result: its stage and summary, and what it found, such as a counterexample trace.

*Takes `{ r }: { r: Result }`.*

Returns `<div className="flex flex-col gap-1"> <Status mark="bad">{r.stage}: {r.summary}</Status> …`.

*Source: [Spec.tsx:117–122](../../../../../packages/studio/src/page/Spec.tsx#L117-L122)*

### `markOf(changed, fails, review)`

The mark a story or rule carries: failing a check, waiting for review, or unpublished.

*Takes `changed: boolean`, `fails: Result[] | undefined`, `review: string | undefined`; returns `[Mark, string]`.*

Returns `fails?.length ? ["bad", fails.map((r) => `${r.stage}: ${r.summary}`).join("\n")] : review…`.

*Source: [Spec.tsx:125–126](../../../../../packages/studio/src/page/Spec.tsx#L125-L126)*

### `ModelSummaryStrip({ spec, graph, failingCount })`

Quiet inline Model & UI Summary Strip beneath the spec title and intro.

*Takes `{ spec, graph, failingCount }: { spec: Working; graph: SpecModelGraph | undefi…`.*

- Returns `null` if `graph` is missing or false.
- Computes `hasContent` as `graph.nodes.length > 0 || graph.roles.length > 0 || graph.components.length > 0 || …`.
- Returns `null` if `hasContent` is missing or false.
- Calls `reviewCount(spec.file)` (as `review`).
- Calls `spec.outline.stories.reduce((n, s) => n + s.rules.length, 0)` (as `totalRules`).
- Computes `verdict` as `S.snap?.session.verdict`.
- Returns `<div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-border…`.

*Source: [Spec.tsx:129–182](../../../../../packages/studio/src/page/Spec.tsx#L129-L182)*

### `StoryTraceStrip({ spec, meta, review })`

Quiet Story Trace Strip summarizing state path, transitions, rule counts, tests, and review/proof status.

*Takes `{ spec, meta, review }: { spec: Working; meta: StoryMeta | undefined; r…`.*

- Returns `null` if `meta` is missing or false.
- Computes `parts` as `[]`.
- If `meta.counts.invariants`, calls `parts.push(`${meta.counts.invariants} invariant${meta.counts.invariants === 1 ? "" : "s…`.
- If `meta.counts.goals`, calls `parts.push(`${meta.counts.goals} goal${meta.counts.goals === 1 ? "" : "s"}`)`.
- If `meta.counts.steps`, calls `parts.push(`${meta.counts.steps} step${meta.counts.steps === 1 ? "" : "s"}`)`.
- If `meta.counts.liveness`, calls `parts.push(`${meta.counts.liveness} liveness`)`.
- Computes `hasData` as `meta.states.length > 0 || meta.transitions.length > 0 || parts.length > 0 || meta.t…`.
- Returns `null` if `hasData` is missing or false.
- Returns `<div className="mx-3 mb-2 ml-9 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-m…`.

*Source: [Spec.tsx:185–234](../../../../../packages/studio/src/page/Spec.tsx#L185-L234)*

### `DoneButton({ id })`

*Takes `{ id }: { id: string }`.*

Returns `<Tooltip label="Done" shortcut="Esc" align="right"> <Button variant="outline" size="sm" c…`.

*Source: [Spec.tsx:236–242](../../../../../packages/studio/src/page/Spec.tsx#L236-L242)*

### `focusFirstTextarea(e)`

*Takes `e: KeyboardEvent<HTMLInputElement>`.*

- **If** `e.key` is "Enter":
  - Calls `e.preventDefault()`.
  - Calls `e.currentTarget.closest("[data-edit]")?.querySelector("textarea")?.focus()`.

*Source: [Spec.tsx:244–249](../../../../../packages/studio/src/page/Spec.tsx#L244-L249)*

### `StoryEditor({ id, story, review })`

True in-place story editor (replaces the story heading and narrative without duplicating a header row).

*Takes `{ id, story, review }: { id: string; story: Story; review: string | un…`.*

Calls `useState(() => stripQuote(story.body))` (as `[draftBody, setDraftBody]`), computes `useQuote` as `story.title.startsWith("Story:") || story.body.trim().startsWith(">")`, and returns `<div data-edit className="flex flex-col gap-2 px-3 py-2.5"> <div className="flex items-ce…`.

*Source: [Spec.tsx:252–270](../../../../../packages/studio/src/page/Spec.tsx#L252-L270)*

### `StoryCard`

Calls `memo(function StoryCard({ spec, was: _was, stories, story, s, byKey, graph }: { spec: W…` (as `StoryCard`).

*Source: [Spec.tsx:272–336](../../../../../packages/studio/src/page/Spec.tsx#L272-L336)*

### `RuleItem`

Calls `memo(function RuleItem({ spec, was: _was, story, rule, r, byKey, ruleMeta }: { spec: Wo…` (as `RuleItem`).

*Source: [Spec.tsx:338–429](../../../../../packages/studio/src/page/Spec.tsx#L338-L429)*

### `RuleEditor({ id, rule, role })`

True in-place rule editor inside a single primary-accented card, with integrated Quint micro-toolbar.

*Takes `{ id, rule, role }: { id: string; rule: Rule; role: RuleRole | unde…`.*

Calls `useMemo<EditableItem[]>(() => { const parsed = itemsOf(rule.body); return parsed.length…` (as `fallback`), computes `items` as `S.items.get(id) ?? fallback`, computes `set` as `(next: EditableItem[]) => { S.items.set(id, next); editRule(id, rule.title, next); …`, and returns `<div data-edit className="flex flex-col gap-2.5"> <div className="flex items-center gap-2…`.

*Source: [Spec.tsx:432–478](../../../../../packages/studio/src/page/Spec.tsx#L432-L478)*

### `ComponentPeek({ component, spec, graph })`

On-demand right Component Peek Drawer showing live story states, wired guards, and linked rules.

*Takes `{ component, spec, graph }: { component: Component; spec: Working; graph: S…`.*

Computes `wiredRules` as `graph ? Object.values(graph.rules).filter((rm) => rm.components.some((c) => c.name …`, then returns `<aside aria-label="Component peek" className="flex w-84 flex-none flex-col gap-4 overflow…`.

*Source: [Spec.tsx:481–547](../../../../../packages/studio/src/page/Spec.tsx#L481-L547)*

### `Conflict({ spec })`

A spec changed on disk while this page edits it: what changed there, so that keeping these edits is a choice.

*Takes `{ spec }: { spec: Working }`.*

- Calls `S.snap!.specs.find((s) => s.file === spec.file)` (as `fresh`).
- Computes `titles` as `(o: Outline) => new Map(nodesOfOutline(spec.file, o).map((n) => [n.key, (n.rule ?? …`.
- Calls `titles(spec.was)` (as `was`).
- Computes `now` as `fresh ? titles(fresh.outline) : new Map<string, string>()`.
- Calls `[...now].filter(([k, v]) => was.get(k) !== v).map(([k]) => k).concat([...was.keys()].fi…` (as `there`).
- Returns `<Alert variant="warn" className={BANNER}> <span className="flex-1">{fresh && there.length…`.

*Source: [Spec.tsx:550–563](../../../../../packages/studio/src/page/Spec.tsx#L550-L563)*

### `HeadEditor({ headId, spec })`

*Takes `{ headId, spec }: { headId: string; spec: Working }`.*

Computes `o` as `spec.outline`, calls `useState(() => o.body.trim())` (as `[draftBody, setDraftBody]`), and returns `<div data-edit className="flex flex-col gap-2 rounded-lg border border-primary/40 border-…`.

*Source: [Spec.tsx:567–582](../../../../../packages/studio/src/page/Spec.tsx#L567-L582)*

### `Spec({ spec })`

*Takes `{ spec }: { spec: Working }`.*

- Calls `failures()` (as `{ byKey, bySpec }`).
- Computes `o` as `spec.outline`.
- Calls `ui(spec.file, "head")` (as `headId`).
- Calls `bySpec.get(spec.file)?.filter((r) => !r.rules?.length)` (as `specFails`).
- Computes `allSpecFails` as `bySpec.get(spec.file)?.length ?? 0`.
- Calls `graphOf(spec.file)` (as `graph`).
- Computes `peeked` as `S.peekComponent ? S.components?.components.find((c) => c.name === S.peekComponent |…`.
- Computes `allOpen` as `o.stories.length > 0 && o.stories.every((s) => S.open.has(ui(spec.file, s.id)))`.
- Calls `o.stories.some((s) => S.open.has(ui(spec.file, s.id)))` (as `anyOpen`).
- Returns `<div className="flex h-full min-h-0 flex-1 overflow-hidden"> <div className="min-w-0 flex…`.

*Source: [Spec.tsx:584–643](../../../../../packages/studio/src/page/Spec.tsx#L584-L643)*
