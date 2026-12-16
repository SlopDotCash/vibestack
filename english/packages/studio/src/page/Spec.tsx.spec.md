# Module Specification: `Spec.tsx`

- **Source:** `packages/studio/src/page/Spec.tsx` (TypeScript, rev `6649fa6876f2`)
- **Coverage:** 23 explained · 0 partial · 0 opaque (23 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Drop` | "before" \| "after" \| "into" \| null | `Spec.tsx:L19` |

## Behaviors

### `useDrag` (function)

- **Author intent (jsdoc):** Drag a story or rule, and drop one before or after it, or a rule into a story.
- **Inputs:** `uid: string`, `kind: "story" | "rule"`, `accepts: (kind: string) => boolean`
- **Contract (declared/inferred):** Returns `{ drop: any; lifted: any; props: { draggable: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void; onDragOver: (e: DragEvent) => void; onDragLeave: () => any; onDr…`

**Execution sequence:**
1. Stores as `[drop, setDrop]`: Calls `useState<Drop>(null)`.
2. Stores as `[lifted, setLifted]`: Calls `useState(false)`.
3. Stores as `liftRafRef`: Calls `useRef(0)`.
4. Calls `useEffect(() => () => { if (liftRafRef.current) cancelAnimationFrame(liftRafRef.current…`.
5. Returns `{ drop, lifted, props: { draggable: true, onDragStart: (e: DragEvent) => { e.stopPropagat…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L22-L62`, status: explained)</summary>

- Raw return type: `{ drop: any; lifted: any; props: { draggable: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void; onDragOver: (e: DragEvent) => void; onDragLeave: () => any; onDr…`
- Source span: `packages/studio/src/page/Spec.tsx:22-62` (offsets `1686..3367`, hash `bcefdb05066b`)

</details>

### `RuleGlyph` (function)

- **Inputs:** `{ role }: { role: RuleRole | undefined }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `g` to `ROLE_GLYPH_META[role ?? "domain"]`.
2. Returns `<Tooltip label={g.title} align="left"> <span aria-hidden className={cn("w-4 flex-none tex…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L65-L72`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:65-72` (offsets `3550..3866`, hash `fbc1d138ada3`)

</details>

### `keys` (function)

- **Author intent (jsdoc):** The keys on a focused story or rule, beside opening it: move up or down with Alt, delete with Ctrl or ⌘.
- **Inputs:** `e: KeyboardEvent`, `id: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `e.altKey && e.key === "ArrowUp"`:
   1. Calls `e.preventDefault()`.
   2. Calls `nudge(id, -1)`.
   **Otherwise:**
      1. **If** `e.altKey && e.key === "ArrowDown"`:
         1. Calls `e.preventDefault()`.
         2. Calls `nudge(id, 1)`.
         **Otherwise:**
            1. **If** `(e.metaKey || e.ctrlKey) && (e.key === "Delete" || e.key === "Backspace")`:
               1. Calls `e.preventDefault()`.
               2. Calls `removeNode(id)`.

<details>
<summary>Details & Provenance (`Spec.tsx:L75-L79`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/Spec.tsx:75-79` (offsets `3980..4315`, hash `f433b849ea28`)

</details>

### `MoveMenu` (function)

- **Author intent (jsdoc):** "Move to…": every story of every spec for a rule, every other spec for a story. Keyboard users' drag and drop.
- **Inputs:** `{ id, kind }: { id: string; kind: "story" | "rule" }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Calls `useStudioSelector(structureVersion)`.
2. Sets `home` to `find(id)?.spec.file`.
3. Stores as `specs`: Calls `S.specs.filter((s) => !s.deleted)`.
4. Returns `<select title="Move to…" aria-label="Move to" value="" onClick={(e) => e.stopPropagation(…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L82-L96`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:82-96` (offsets `4435..5485`, hash `6abe17d8433c`)

</details>

### `TextBox` (function)

- **Author intent (jsdoc):** A text box that grows with what it holds; in code, Tab indents.
- **Inputs:** `{ value, onChange, code = false…: { value: string; onChange: (v: string) => void;…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Textarea value={value} rows={1} spellCheck={!code} placeholder={placeholder} aria-label=…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L99-L110`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:99-110` (offsets `5558..6318`, hash `872b124b71e1`)

</details>

### `Status` (function)

- **Inputs:** `{ mark, children }: { mark: "review" | "bad"; children: ReactNode }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className={cn("text-xs", mark === "review" ? "text-warn" : "text-destructive")}>{chi…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L112-L114`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:112-114` (offsets `6320..6516`, hash `c0818180f37d`)

</details>

### `Failure` (function)

- **Author intent (jsdoc):** A failing check result: its stage and summary, and what it found, such as a counterexample trace.
- **Inputs:** `{ r }: { r: Result }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex flex-col gap-1"> <Status mark="bad">{r.stage}: {r.summary}</Status> …`.

<details>
<summary>Details & Provenance (`Spec.tsx:L117-L122`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:117-122` (offsets `6623..6836`, hash `b8026b7deb19`)

</details>

### `markOf` (function)

- **Author intent (jsdoc):** The mark a story or rule carries: failing a check, waiting for review, or unpublished.
- **Inputs:** `changed: boolean`, `fails: Result[] | undefined`, `review: string | undefined`
- **Contract (declared/inferred):** Returns `[Mark, string]`

**Execution sequence:**
1. Returns `fails?.length ? ["bad", fails.map((r) => `${r.stage}: ${r.summary}`).join("\n")] : review…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L125-L126`, status: explained)</summary>

- Raw return type: `[Mark, string]`
- Source span: `packages/studio/src/page/Spec.tsx:125-126` (offsets `6932..7210`, hash `70e459147091`)

</details>

### `ModelSummaryStrip` (function)

- **Author intent (jsdoc):** Quiet inline Model & UI Summary Strip beneath the spec title and intro.
- **Inputs:** `{ spec, graph, failingCount }: { spec: Working; graph: SpecModelGraph | undefi…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!graph`:
   1. Returns `null`.
2. Sets `hasContent` to `graph.nodes.length > 0 || graph.roles.length > 0 || graph.components.length > 0 || …`.
3. **If** `!hasContent`:
   1. Returns `null`.
4. Stores as `review`: Calls `reviewCount(spec.file)`.
5. Stores as `totalRules`: Calls `spec.outline.stories.reduce((n, s) => n + s.rules.length, 0)`.
6. Sets `verdict` to `S.snap?.session.verdict`.
7. Returns `<div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-border…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L129-L182`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:129-182` (offsets `7291..10134`, hash `d95be7fc8089`)

</details>

### `StoryTraceStrip` (function)

- **Author intent (jsdoc):** Quiet Story Trace Strip summarizing state path, transitions, rule counts, tests, and review/proof status.
- **Inputs:** `{ spec, meta, review }: { spec: Working; meta: StoryMeta | undefined; r…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!meta`:
   1. Returns `null`.
2. Sets `parts` to `[]`.
3. **If** `meta.counts.invariants`:
   1. Calls `parts.push(`${meta.counts.invariants} invariant${meta.counts.invariants === 1 ? "" : "s…`.
4. **If** `meta.counts.goals`:
   1. Calls `parts.push(`${meta.counts.goals} goal${meta.counts.goals === 1 ? "" : "s"}`)`.
5. **If** `meta.counts.steps`:
   1. Calls `parts.push(`${meta.counts.steps} step${meta.counts.steps === 1 ? "" : "s"}`)`.
6. **If** `meta.counts.liveness`:
   1. Calls `parts.push(`${meta.counts.liveness} liveness`)`.
7. Sets `hasData` to `meta.states.length > 0 || meta.transitions.length > 0 || parts.length > 0 || meta.t…`.
8. **If** `!hasData`:
   1. Returns `null`.
9. Returns `<div className="mx-3 mb-2 ml-9 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-m…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L185-L234`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:185-234` (offsets `10249..12630`, hash `6234f6bf5bce`)

</details>

### `DoneButton` (function)

- **Inputs:** `{ id }: { id: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<Tooltip label="Done" shortcut="Esc" align="right"> <Button variant="outline" size="sm" c…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L236-L242`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:236-242` (offsets `12632..12919`, hash `aa25ed155754`)

</details>

### `focusFirstTextarea` (function)

- **Inputs:** `e: KeyboardEvent<HTMLInputElement>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `e.key === "Enter"`:
   1. Calls `e.preventDefault()`.
   2. Calls `e.currentTarget.closest("[data-edit]")?.querySelector("textarea")?.focus()`.

<details>
<summary>Details & Provenance (`Spec.tsx:L244-L249`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/Spec.tsx:244-249` (offsets `12921..13127`, hash `f8b33db5b821`)

</details>

### `StoryEditor` (function)

- **Author intent (jsdoc):** True in-place story editor (replaces the story heading and narrative without duplicating a header row).
- **Inputs:** `{ id, story, review }: { id: string; story: Story; review: string | un…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[draftBody, setDraftBody]`: Calls `useState(() => stripQuote(story.body))`.
2. Sets `useQuote` to `story.title.startsWith("Story:") || story.body.trim().startsWith(">")`.
3. Returns `<div data-edit className="flex flex-col gap-2 px-3 py-2.5"> <div className="flex items-ce…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L252-L270`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:252-270` (offsets `13240..14611`, hash `db31e6388dbf`)

</details>

### `StoryCard` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `StoryCard`: Calls `memo(function StoryCard({ spec, was: _was, stories, story, s, byKey, graph }: { spec: W…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L272-L336`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:272-336` (offsets `14613..19419`, hash `df449928b17e`)

</details>

### `RuleItem` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `RuleItem`: Calls `memo(function RuleItem({ spec, was: _was, story, rule, r, byKey, ruleMeta }: { spec: Wo…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L338-L429`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:338-429` (offsets `19421..25550`, hash `5ef2a8378ed7`)

</details>

### `RuleEditor` (function)

- **Author intent (jsdoc):** True in-place rule editor inside a single primary-accented card, with integrated Quint micro-toolbar.
- **Inputs:** `{ id, rule, role }: { id: string; rule: Rule; role: RuleRole | unde…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `fallback`: Calls `useMemo<EditableItem[]>(() => { const parsed = itemsOf(rule.body); return parsed.length…`.
2. Sets `items` to `S.items.get(id) ?? fallback`.
3. Sets `set` to `(next: EditableItem[]) => { S.items.set(id, next); editRule(id, rule.title, next); …`.
4. Returns `<div data-edit className="flex flex-col gap-2.5"> <div className="flex items-center gap-2…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L432-L478`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:432-478` (offsets `25661..29346`, hash `622792b79ead`)

</details>

### `ComponentPeek` (function)

- **Author intent (jsdoc):** On-demand right Component Peek Drawer showing live story states, wired guards, and linked rules.
- **Inputs:** `{ component, spec, graph }: { component: Component; spec: Working; graph: S…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `wiredRules` to `graph ? Object.values(graph.rules).filter((rm) => rm.components.some((c) => c.name …`.
2. Returns `<aside aria-label="Component peek" className="flex w-84 flex-none flex-col gap-4 overflow…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L481-L547`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:481-547` (offsets `29452..33045`, hash `4cb8539fe811`)

</details>

### `Conflict` (function)

- **Author intent (jsdoc):** A spec changed on disk while this page edits it: what changed there, so that keeping these edits is a choice.
- **Inputs:** `{ spec }: { spec: Working }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `fresh`: Calls `S.snap!.specs.find((s) => s.file === spec.file)`.
2. Sets `titles` to `(o: Outline) => new Map(nodesOfOutline(spec.file, o).map((n) => [n.key, (n.rule ?? …`.
3. Stores as `was`: Calls `titles(spec.was)`.
4. Sets `now` to `fresh ? titles(fresh.outline) : new Map<string, string>()`.
5. Stores as `there`: Calls `[...now].filter(([k, v]) => was.get(k) !== v).map(([k]) => k).concat([...was.keys()].fi…`.
6. Returns `<Alert variant="warn" className={BANNER}> <span className="flex-1">{fresh && there.length…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L550-L563`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:550-563` (offsets `33164..34093`, hash `83d31a44be55`)

</details>

### `HeadEditor` (function)

- **Inputs:** `{ headId, spec }: { headId: string; spec: Working }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `o` to `spec.outline`.
2. Stores as `[draftBody, setDraftBody]`: Calls `useState(() => o.body.trim())`.
3. Returns `<div data-edit className="flex flex-col gap-2 rounded-lg border border-primary/40 border-…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L567-L582`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:567-582` (offsets `34205..35227`, hash `c0d6306045e9`)

</details>

### `Spec` (exported function)

- **Inputs:** `{ spec }: { spec: Working }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `{ byKey, bySpec }`: Calls `failures()`.
2. Sets `o` to `spec.outline`.
3. Stores as `headId`: Calls `ui(spec.file, "head")`.
4. Stores as `specFails`: Calls `bySpec.get(spec.file)?.filter((r) => !r.rules?.length)`.
5. Sets `allSpecFails` to `bySpec.get(spec.file)?.length ?? 0`.
6. Stores as `graph`: Calls `graphOf(spec.file)`.
7. Sets `peeked` to `S.peekComponent ? S.components?.components.find((c) => c.name === S.peekComponent |…`.
8. Sets `allOpen` to `o.stories.length > 0 && o.stories.every((s) => S.open.has(ui(spec.file, s.id)))`.
9. Stores as `anyOpen`: Calls `o.stories.some((s) => S.open.has(ui(spec.file, s.id)))`.
10. Returns `<div className="flex h-full min-h-0 flex-1 overflow-hidden"> <div className="min-w-0 flex…`.

<details>
<summary>Details & Provenance (`Spec.tsx:L584-L643`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Spec.tsx:584-643` (offsets `35229..38723`, hash `069b12a8052e`)

</details>
