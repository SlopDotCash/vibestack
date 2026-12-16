# Module Specification: `Components.tsx`

- **Source:** `packages/studio/src/page/Components.tsx` (TypeScript, rev `375871153c1b`)
- **Coverage:** 22 explained · 0 partial · 0 opaque (22 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `ViewerProps` | `component: Component`, `story: Story \| undefined`, `hierarchy: Hierarchy`, `preview: PreviewInfo`, `canChooseStory: (at: number) => boolean`, `edits: Record<string, Arg>`, `onChooseStory: (at: number) => void`, `onEdit: (name: string, value: Arg) => void`, `onSelectComponent: (name: string) => void` | `Components.tsx:L698-L708` |

## Behaviors

### `argsParam` (function)

- **Inputs:** `args: Record<string, Arg>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `safe` to `(s: string) => /^[\w .-]*$/.test(s)`.
2. Returns result of: Calls `Object.entries(args) .filter(([, v]) => typeof v !== "string" || safe(v)) .map(([k, v])…`.

<details>
<summary>Details & Provenance (`Components.tsx:L24-L30`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/Components.tsx:24-30` (offsets `1399..1708`, hash `07b11b0a713b`)

</details>

### `previewUrl` (function)

- **Inputs:** `storybook: string`, `story: string`, `args: Record<string, Arg>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `extra`: Calls `argsParam(args)`.
2. Returns ``${storybook.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(story)}&viewMode=sto…`.

<details>
<summary>Details & Provenance (`Components.tsx:L32-L35`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/Components.tsx:32-35` (offsets `1710..1975`, hash `9c267ebf5262`)

</details>

### `typeOf` (function)

- **Inputs:** `p: Prop`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `p.options ? p.options.map((o) => JSON.stringify(o)).join(" | ") : p.kind`.

<details>
<summary>Details & Provenance (`Components.tsx:L37`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/Components.tsx:37-37` (offsets `1977..2080`, hash `fd9f1816780b`)

</details>

### `isArg` (function)

- **Inputs:** `v: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof v === "string" || typeof v === "number" || typeof v === "boolean"`.

<details>
<summary>Details & Provenance (`Components.tsx:L38`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/Components.tsx:38-38` (offsets `2081..2194`, hash `96ee062f071a`)

</details>

### `stateEntries` (function)

- **Inputs:** `state: unknown`
- **Contract (declared/inferred):** Returns `{ key: string; value: unknown; text: string; }[]`

**Execution sequence:**
1. **If** `!state || typeof state !== "object" || Array.isArray(state)`:
   1. Returns `[]`.
2. Returns result of: Calls `Object.entries(state as Record<string, unknown>).map(([key, value]) => ({ key, value, t…`.

<details>
<summary>Details & Provenance (`Components.tsx:L40-L47`, status: explained)</summary>

- Raw return type: `{ key: string; value: unknown; text: string; }[]`
- Source span: `packages/studio/src/page/Components.tsx:40-47` (offsets `2196..2509`, hash `a221ef38e612`)

</details>

### `matchGuard` (function)

- **Inputs:** `symbol: string`, `sim: SimResult | undefined`
- **Contract (declared/inferred):** Returns `{ kind: "guard" | "helper"; allowed?: boolean; eventName?: string; }`

**Execution sequence:**
1. Stores as `target`: Calls `transitionNameFromGuard(symbol)`.
2. Stores as `found`: Calls `sim?.enabledEvents?.find((ev) => ev.name === target || ev.name === symbol)`.
3. **If** `found`:
   1. Returns `{ kind: "guard", allowed: found.allowed, eventName: found.name }`.
4. **If** `symbol.startsWith("can") && symbol.length > 3 && /^[A-Z]/.test(symbol[3])`:
   1. Returns `{ kind: "guard", eventName: target }`.
5. Returns `{ kind: "helper" }`.

<details>
<summary>Details & Provenance (`Components.tsx:L49-L57`, status: explained)</summary>

- Raw return type: `{ kind: "guard" | "helper"; allowed?: boolean; eventName?: string; }`
- Source span: `packages/studio/src/page/Components.tsx:49-57` (offsets `2511..3040`, hash `2600131085c7`)

</details>

### `linkedRulesFor` (function)

- **Inputs:** `component: Component`, `graph: SpecModelGraph | undefined`
- **Contract (declared/inferred):** Returns `RuleMeta[]`

**Execution sequence:**
1. **If** `!graph`:
   1. Returns `[]`.
2. Sets `seen` to `new Set<string>()`.
3. Sets `out` to `[]`.
4. **Loops (for-of)** over `const rule of Object.values(graph.rules)`:
   1. Stores as `byComp`: Calls `rule.components.some((rc) => rc.id === component.id || rc.name === component.name)`.
   2. Stores as `byCit`: Calls `component.citations?.some((cit) => cit.spec === graph.file && (cit.heading === rule.hea…`.
   3. Stores as `bySym`: Calls `component.uses?.some((sym) => rule.defs.includes(sym))`.
   4. **If** `(byComp || byCit || bySym) && !seen.has(rule.key)`:
      1. Calls `seen.add(rule.key)`.
      2. Calls `out.push(rule)`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`Components.tsx:L59-L73`, status: explained)</summary>

- Raw return type: `RuleMeta[]`
- Source span: `packages/studio/src/page/Components.tsx:59-73` (offsets `3042..3731`, hash `4ee5cd8c6626`)

</details>

### `FileLink` (function)

- **Inputs:** `{ path }: { path: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `S.specs.some((s) => s.file === path) ? <Button variant="ghost" size="sm" className="h-aut…`.

<details>
<summary>Details & Provenance (`Components.tsx:L75-L79`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:75-79` (offsets `3733..4177`, hash `e31c2024847e`)

</details>

### `StructuredFallback` (function)

- **Inputs:** `{ target, inspected, hierarchy,…: { target: Component; inspected: Component; hier…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `descendants`: Calls `descendantsOf(target, hierarchy)`.
2. Stores as `argEntries`: Calls `Object.entries(args).filter(([, v]) => v !== undefined)`.
3. Returns `<div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"> <div cl…`.

<details>
<summary>Details & Provenance (`Components.tsx:L81-L156`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:81-156` (offsets `4179..7250`, hash `451983ff1710`)

</details>

### `CompositionStrip` (exported function)

- **Inputs:** `{ root, inspected, hierarchy, o…: { root: Component; inspected: Component; hierar…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `descendants`: Calls `descendantsOf(root, hierarchy)`.
2. **If** `!descendants.length`:
   1. Returns `null`.
3. Returns `<div role="group" aria-label="Layout elements" className="flex flex-wrap items-center gap…`.

<details>
<summary>Details & Provenance (`Components.tsx:L158-L204`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:158-204` (offsets `7252..8845`, hash `314a256bf7a8`)

</details>

### `LivePreviewStage` (exported function)

- **Inputs:** `{ target, inspected, hierarchy,…: { target: Component; inspected: Component; hier…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `iframeRef`: Calls `useRef<HTMLIFrameElement>(null)`.
2. Stores as `readyRef`: Calls `useRef(false)`.
3. Stores as `[useStorybook, setUseStorybook]`: Calls `useState(false)`.
4. Sets `theme` to `isDarkTheme() ? "dark" : "light"`.
5. Stores as `allChildren`: Calls `useMemo( () => [target.name, ...descendantsOf(target, hierarchy).map((c) => c.name)], […`.
6. Stores as `propNames`: Calls `useMemo(() => target.props.map((p) => p.name), [target.props])`.
7. Stores as `previewOrigin`: Calls `useMemo(() => { if (preview.mode !== "embedded" || !preview.url) return undefined; try …`.
8. Stores as `embeddedSrc`: Calls `useMemo(() => { if (preview.mode !== "embedded" || !preview.url) return undefined; try …`.
9. Stores as `payloadRef`: Calls `useRef({ file: target.source.file, name: target.name, args, props: propNames, children:…`.
10. Calls `useEffect(() => { payloadRef.current = { file: target.source.file, name: target.name, a…`.
11. Stores as `selectComponent`: Calls `useEffectEvent((name: string) => onSelectComponent?.(name))`.
12. Stores as `sendAction`: Calls `useEffectEvent((prop: string, actionArgs: unknown[]) => onAction?.(prop, actionArgs))`.
13. Calls `useEffect(() => { if (preview.mode !== "embedded" || !previewOrigin) return; const onMs…`.
14. Stores as `frameClass`: Calls `cn( "w-full rounded-lg border border-border bg-card transition-all duration-fast", comp…`.
15. **If** `preview.mode === "embedded" && embeddedSrc`:
   1. Returns `<div className={cn("w-full", viewport === "mobile" && "mx-auto max-w-sm")}> <iframe ref={…`.
16. **If** `(preview.mode === "storybook" && preview.url && story) || (useStorybook && stor…`:
   1. Sets `base` to `preview.mode === "storybook" && preview.url ? preview.url : STORYBOOK`.
   2. Returns `<div className={cn("w-full", viewport === "mobile" && "mx-auto max-w-sm")}> <iframe title…`.
17. Returns `<div className={cn("w-full", viewport === "mobile" && "mx-auto max-w-sm")}> <StructuredFa…`.

<details>
<summary>Details & Provenance (`Components.tsx:L206-L353`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:206-353` (offsets `8847..13744`, hash `8cf48edabc4f`)

</details>

### `SimStateBar` (exported function)

- **Inputs:** `{ label, sim, busy, highlightSy…: { label: string; sim: SimResult | undefined; bu…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `entries`: Calls `stateEntries(sim?.state).slice(0, 5)`.
2. Stores as `allowedEvents`: Calls `(sim?.enabledEvents ?? []).filter((e) => e.allowed)`.
3. Sets `highlighted` to `new Set((highlightSymbols ?? []).map(transitionNameFromGuard))`.
4. Stores as `sortedEvents`: Calls `[...allowedEvents].sort((a, b) => Number(highlighted.has(b.name)) - Number(highlighted.…`.
5. Returns `<div className="flex flex-none flex-wrap items-center justify-between gap-2 border-t bord…`.

<details>
<summary>Details & Provenance (`Components.tsx:L355-L420`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:355-420` (offsets `13746..16373`, hash `8204f93d8344`)

</details>

### `hasInteractiveControl` (function)

- **Inputs:** `prop: Prop`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `prop.kind === "boolean" || prop.kind === "number" || prop.kind === "string" || Boolean(pr…`.

<details>
<summary>Details & Provenance (`Components.tsx:L422-L424`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/Components.tsx:422-424` (offsets `16375..16555`, hash `8ac8908b2cd2`)

</details>

### `PropControl` (function)

- **Inputs:** `{ componentId, prop, story, cur…: { componentId: string; prop: Prop; story: Story…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `prop.kind === "boolean"`:
   1. Returns `<label className="inline-flex items-center gap-2 text-xs text-foreground"> <Checkbox chec…`.
2. **If** `prop.options?.every(isArg)`:
   1. Returns `<div role="group" aria-label={prop.name} className="flex flex-wrap items-center gap-1"> {…`.
3. **If** `prop.kind === "number" || prop.kind === "string"`:
   1. Returns `<Input key={`${componentId} ${story?.id ?? ""} ${prop.name}`} className={cn("h-8 font-mon…`.
4. Returns `<span className="font-mono text-xs text-muted-foreground">—</span>`.

<details>
<summary>Details & Provenance (`Components.tsx:L426-L480`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:426-480` (offsets `16557..18282`, hash `40d19726a9f3`)

</details>

### `PropsTable` (function)

- **Inputs:** `{ component, story, edits, onEd…: { component: Component; story: Story | undefine…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!component.props.length`:
   1. Returns `<p className="text-xs text-muted-foreground">No props declared.</p>`.
2. **If** `compact`:
   1. Returns `<div className="flex flex-col divide-y divide-border rounded-md border border-border bg-b…`.
3. Returns `<div className="overflow-x-auto rounded-lg border border-border bg-card"> <table aria-lab…`.

<details>
<summary>Details & Provenance (`Components.tsx:L482-L559`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:482-559` (offsets `18284..21715`, hash `ecb54dad7947`)

</details>

### `ElementInspector` (function)

- **Inputs:** `{ component, story, hierarchy, …: { component: Component; story: Story | undefine…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `crumb`: Calls `breadcrumbOf(component, hierarchy)`.
2. Stores as `rules`: Calls `linkedRulesFor(component, graph)`.
3. Stores as `fields`: Calls `stateEntries(sim?.state)`.
4. Sets `uses` to `component.uses ?? []`.
5. Sets `fileLinks` to `[ ...(component.model ? [component.model.spec] : []), ...(component.design ?? []), …`.
6. Returns `<aside aria-label="Element inspector" className="flex min-h-0 flex-col gap-4 overflow-aut…`.

<details>
<summary>Details & Provenance (`Components.tsx:L561-L696`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:561-696` (offsets `21717..27945`, hash `be95462f8fcf`)

</details>

### `StoryButtons` (function)

- **Inputs:** `{ stories, activeStory, canChoo…: { stories: Story[]; activeStory: Story | undefi…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div role="group" aria-label="Stories" className={cn("flex flex-wrap items-center gap-1",…`.

<details>
<summary>Details & Provenance (`Components.tsx:L710-L745`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:710-745` (offsets `28277..29322`, hash `353dc4412958`)

</details>

### `LayoutViewer` (function)

- **Inputs:** `{ component, story, hierarchy, …: ViewerProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[inspect, setInspect]`: Calls `useState(true)`.
2. Stores as `[viewport, setViewport]`: Calls `useState<"desktop" | "mobile">("desktop")`.
3. Stores as `[isolate, setIsolate]`: Calls `useState(false)`.
4. Stores as `[inspectorOpen, setInspectorOpen]`: Calls `useState(true)`.
5. Stores as `[lastAction, setLastAction]`: Calls `useState<string>()`.
6. Stores as `crumb`: Calls `breadcrumbOf(component, hierarchy)`.
7. Sets `root` to `crumb[0]`.
8. Sets `stageTarget` to `isolate ? component : root`.
9. Sets `model` to `component.model ?? stageTarget.model`.
10. Sets `graph` to `model ? graphOf(model.spec) : undefined`.
11. Stores as `{ sim, busy, step, reset }`: Calls `useModelSim(model?.module)`.
12. Sets `stageStory` to `stageTarget === component ? story : (stageTarget.stories.find((s) => s.name === sto…`.
13. Stores as `stageArgs`: Calls `useMemo( () => buildStageArgs(stageTarget, stageStory, sim?.state, stageTarget === comp…`.
14. Sets `handleAction` to `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
15. Returns `<div className={cn("grid min-h-0 flex-1 max-xl:grid-cols-1", inspectorOpen ? "grid-cols-[…`.

<details>
<summary>Details & Provenance (`Components.tsx:L747-L850`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:747-850` (offsets `29324..33126`, hash `e320dd153fbb`)

</details>

### `PrimitiveViewer` (function)

- **Inputs:** `{ component, story, hierarchy, …: ViewerProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[viewport, setViewport]`: Calls `useState<"desktop" | "mobile">("desktop")`.
2. Stores as `stageArgs`: Calls `useMemo(() => buildStageArgs(component, story, undefined, edits), [component, story, ed…`.
3. Sets `parts` to `hierarchy.partsOf.get(component.name) ?? []`.
4. Sets `fileLinks` to `[...(component.design ?? []), `${component.source.file}:${component.source.line}`]`.
5. Returns `<div className="min-h-0 flex-1 overflow-auto"> <div className="mx-auto flex w-full max-w-…`.

<details>
<summary>Details & Provenance (`Components.tsx:L852-L936`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:852-936` (offsets `33128..36363`, hash `6d34532cf814`)

</details>

### `Components` (exported function)

- **Author intent (jsdoc):** The generated catalog's selected preview. @model spec/components.md
- **Inputs:** `{ index }: { index: ComponentIndex }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `railCollapsed`: Calls `useStudioSelector(() => S.railCollapsed)`.
2. Stores as `selectedId`: Calls `useStudioSelector(() => S.selectedComponentId)`.
3. Calls `useStudioSelector(() => S.theme)`.
4. Stores as `[query, setQuery]`: Calls `useState("")`.
5. Stores as `catalog`: Calls `useMemo(() => getCatalog(), [])`.
6. Stores as `{ state: selection = initial, can, send…`: Calls `useMachine(catalog)`.
7. Stores as `preview`: Calls `usePreviewHost()`.
8. Stores as `hierarchy`: Calls `useMemo(() => buildHierarchy(index), [index])`.
9. Sets `component` to `index.components[selection.component]`.
10. Sets `story` to `component?.stories[selection.story]`.
11. Sets `shown` to ``${selection.key} ${selection.component} ${selection.story}``.
12. Stores as `[edited, setEdited]`: Calls `useState<{ shown: string; args: Record<string, Arg> }>({ shown, args: {} })`.
13. Sets `edits` to `edited.shown === shown ? edited.args : {}`.
14. Sets `choose` to `(event: Event) => { setEdited({ shown: "", args: {} }); if (event.type === "chooseC…`.
15. Stores as `catalogLoad`: Calls `useMemo(() => { const counts = index.components.map((c) => c.stories.length); const key…`.
16. Sets `{ key, counts }` to `catalogLoad`.
17. Calls `useEffect(() => { void catalog.runPromiseExit(Effect.flatMap(Effect.service(Machine), (…`.
18. Calls `useEffect(() => { if (!selectedId || selection.key !== key) return; const at = index.co…`.
19. Sets `selectByName` to `(name: string) => { const at = index.components.findIndex((c) => c.name === name ||…`.
20. Stores as `words`: Calls `query.toLowerCase().split(/\s+/).filter(Boolean)`.
21. Stores as `topComponents`: Calls `index.components.filter((c) => { if (words.length) { const text = [c.package, c.name, c…`.
22. Sets `handleEdit` to `(name: string, value: Arg) => setEdited({ shown, args: { ...edits, [name]: value } …`.
23. Sets `viewerProps` to `component ? { component, story, hierarchy, preview, canChooseStory: (at: number) =>…`.
24. Returns `<div className="flex h-full min-h-0 flex-col overflow-hidden"> {railCollapsed && ( <nav a…`.

<details>
<summary>Details & Provenance (`Components.tsx:L939-L1067`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/Components.tsx:939-1067` (offsets `36440..42101`, hash `ae3013ff2755`)

</details>
