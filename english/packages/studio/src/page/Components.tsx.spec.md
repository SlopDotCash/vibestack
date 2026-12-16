# Components.tsx

*Source: [packages/studio/src/page/Components.tsx](../../../../../packages/studio/src/page/Components.tsx) · TypeScript · rev `375871153c1b`*

## Types & Contracts

- **`ViewerProps`** *(interface)* — `component: Component`, `story: Story | undefined`, `hierarchy: Hierarchy`, `preview: PreviewInfo`, `canChooseStory: (at: number) => boolean`, `edits: Record<string, Arg>`, `onChooseStory: (at: number) => void`, `onEdit: (name: string, value: Arg) => void`, `onSelectComponent: (name: string) => void` · [Components.tsx:698–708](../../../../../packages/studio/src/page/Components.tsx#L698-L708)

## Behavior

### `argsParam(args)`

*Takes `args: Record<string, Arg>`; returns `string`.*

Computes `safe` as `(s: string) => /^[\w .-]*$/.test(s)`, then returns the result of `Object.entries(args) .filter(([, v]) => typeof v !== "string" || safe(v)) .map(([k, v])…`.

*Source: [Components.tsx:24–30](../../../../../packages/studio/src/page/Components.tsx#L24-L30)*

### `previewUrl(storybook, story, args)`

*Takes `storybook: string`, `story: string`, `args: Record<string, Arg>`; returns `string`.*

Calls `argsParam(args)` (as `extra`), then returns ``${storybook.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(story)}&viewMode=sto…`.

*Source: [Components.tsx:32–35](../../../../../packages/studio/src/page/Components.tsx#L32-L35)*

### `typeOf(p)`

*Takes `p: Prop`; returns `string`.*

Returns `p.options ? p.options.map((o) => JSON.stringify(o)).join(" | ") : p.kind`.

*Source: [Components.tsx:37](../../../../../packages/studio/src/page/Components.tsx#L37)*

### `isArg(v)`

*Returns `boolean`.*

Returns `typeof v === "string" || typeof v === "number" || typeof v === "boolean"`.

*Source: [Components.tsx:38](../../../../../packages/studio/src/page/Components.tsx#L38)*

### `stateEntries(state)`

*Returns `{ key: string; value: unknown; text: string; }[]`.*

Returns `[]` if `state` is missing or false or `state` is not an object or `Array.isArray(state)`, then returns the result of `Object.entries(state as Record<string, unknown>).map(([key, value]) => ({ key, value, t…`.

*Source: [Components.tsx:40–47](../../../../../packages/studio/src/page/Components.tsx#L40-L47)*

### `matchGuard(symbol, sim)`

*Takes `symbol: string`, `sim: SimResult | undefined`; returns `{ kind: "guard" | "helper"; allowed?: boolean; eventName?: string; }`.*

- Calls `transitionNameFromGuard(symbol)` (as `target`).
- Calls `sim?.enabledEvents?.find((ev) => ev.name === target || ev.name === symbol)` (as `found`).
- Returns `{ kind: "guard", allowed: found.allowed, eventName: found.name }` if `found`.
- Returns `{ kind: "guard", eventName: target }` if `symbol.startsWith("can")` and `symbol.length` exceeds `3` and `/^[A-Z]/.test(symbol[3])`.
- Returns `{ kind: "helper" }`.

*Source: [Components.tsx:49–57](../../../../../packages/studio/src/page/Components.tsx#L49-L57)*

### `linkedRulesFor(component, graph)`

*Takes `component: Component`, `graph: SpecModelGraph | undefined`; returns `RuleMeta[]`.*

- Returns `[]` if `graph` is missing or false.
- Computes `seen` as `new Set<string>()`.
- Computes `out` as `[]`.
- **For const rule of Object.values(graph.rules):**
  - Calls `rule.components.some((rc) => rc.id === component.id || rc.name === component.name)` (as `byComp`).
  - Calls `component.citations?.some((cit) => cit.spec === graph.file && (cit.heading === rule.hea…` (as `byCit`).
  - Calls `component.uses?.some((sym) => rule.defs.includes(sym))` (as `bySym`).
  - **If** `byComp` or `byCit` or `bySym` and `seen` does not contain `rule.key`:
    - Calls `seen.add(rule.key)`.
    - Calls `out.push(rule)`.
- Returns `out`.

*Source: [Components.tsx:59–73](../../../../../packages/studio/src/page/Components.tsx#L59-L73)*

### `FileLink({ path })`

*Takes `{ path }: { path: string }`.*

Returns `S.specs.some((s) => s.file === path) ? <Button variant="ghost" size="sm" className="h-aut…`.

*Source: [Components.tsx:75–79](../../../../../packages/studio/src/page/Components.tsx#L75-L79)*

### `StructuredFallback({ target, inspected, hierarchy,…)`

*Takes `{ target, inspected, hierarchy,…: { target: Component; inspected: Component; hier…`.*

Calls `descendantsOf(target, hierarchy)` (as `descendants`), calls `Object.entries(args).filter(([, v]) => v !== undefined)` (as `argEntries`), and returns `<div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"> <div cl…`.

*Source: [Components.tsx:81–156](../../../../../packages/studio/src/page/Components.tsx#L81-L156)*

### `CompositionStrip({ root, inspected, hierarchy, o…)`

*Takes `{ root, inspected, hierarchy, o…: { root: Component; inspected: Component; hierar…`.*

Calls `descendantsOf(root, hierarchy)` (as `descendants`), returns `null` if `descendants.length` is missing or false, and returns `<div role="group" aria-label="Layout elements" className="flex flex-wrap items-center gap…`.

*Source: [Components.tsx:158–204](../../../../../packages/studio/src/page/Components.tsx#L158-L204)*

### `LivePreviewStage({ target, inspected, hierarchy,…)`

*Takes `{ target, inspected, hierarchy,…: { target: Component; inspected: Component; hier…`.*

- Calls `useRef<HTMLIFrameElement>(null)` (as `iframeRef`).
- Calls `useRef(false)` (as `readyRef`).
- Calls `useState(false)` (as `[useStorybook, setUseStorybook]`).
- Computes `theme` as `isDarkTheme() ? "dark" : "light"`.
- Calls `useMemo( () => [target.name, ...descendantsOf(target, hierarchy).map((c) => c.name)], […` (as `allChildren`).
- Calls `useMemo(() => target.props.map((p) => p.name), [target.props])` (as `propNames`).
- Calls `useMemo(() => { if (preview.mode !== "embedded" || !preview.url) return undefined; try …` (as `previewOrigin`).
- Calls `useMemo(() => { if (preview.mode !== "embedded" || !preview.url) return undefined; try …` (as `embeddedSrc`).
- Calls `useRef({ file: target.source.file, name: target.name, args, props: propNames, children:…` (as `payloadRef`).
- Calls `useEffect(() => { payloadRef.current = { file: target.source.file, name: target.name, a…`.
- Calls `useEffectEvent((name: string) => onSelectComponent?.(name))` (as `selectComponent`).
- Calls `useEffectEvent((prop: string, actionArgs: unknown[]) => onAction?.(prop, actionArgs))` (as `sendAction`).
- Calls `useEffect(() => { if (preview.mode !== "embedded" || !previewOrigin) return; const onMs…`.
- Calls `cn( "w-full rounded-lg border border-border bg-card transition-all duration-fast", comp…` (as `frameClass`).
- Returns `<div className={cn("w-full", viewport === "mobile" && "mx-auto max-w-sm")}> <iframe ref={…` if `preview.mode` is "embedded" and `embeddedSrc`.
- **If** `preview.mode` is "storybook" and `preview.url` and `story` or `useStorybook` and `story`:
  - Computes `base` as `preview.mode === "storybook" && preview.url ? preview.url : STORYBOOK`.
  - Returns `<div className={cn("w-full", viewport === "mobile" && "mx-auto max-w-sm")}> <iframe title…`.
- Returns `<div className={cn("w-full", viewport === "mobile" && "mx-auto max-w-sm")}> <StructuredFa…`.

*Source: [Components.tsx:206–353](../../../../../packages/studio/src/page/Components.tsx#L206-L353)*

### `SimStateBar({ label, sim, busy, highlightSy…)`

*Takes `{ label, sim, busy, highlightSy…: { label: string; sim: SimResult | undefined; bu…`.*

- Calls `stateEntries(sim?.state).slice(0, 5)` (as `entries`).
- Calls `(sim?.enabledEvents ?? []).filter((e) => e.allowed)` (as `allowedEvents`).
- Computes `highlighted` as `new Set((highlightSymbols ?? []).map(transitionNameFromGuard))`.
- Calls `[...allowedEvents].sort((a, b) => Number(highlighted.has(b.name)) - Number(highlighted.…` (as `sortedEvents`).
- Returns `<div className="flex flex-none flex-wrap items-center justify-between gap-2 border-t bord…`.

*Source: [Components.tsx:355–420](../../../../../packages/studio/src/page/Components.tsx#L355-L420)*

### `hasInteractiveControl(prop)`

*Takes `prop: Prop`; returns `boolean`.*

Returns `prop.kind === "boolean" || prop.kind === "number" || prop.kind === "string" || Boolean(pr…`.

*Source: [Components.tsx:422–424](../../../../../packages/studio/src/page/Components.tsx#L422-L424)*

### `PropControl({ componentId, prop, story, cur…)`

*Takes `{ componentId, prop, story, cur…: { componentId: string; prop: Prop; story: Story…`.*

Returns `<label className="inline-flex items-center gap-2 text-xs text-foreground"> <Checkbox chec…` if `prop.kind` is "boolean", returns `<div role="group" aria-label={prop.name} className="flex flex-wrap items-center gap-1"> {…` if `prop.options?.every(isArg)`, returns `<Input key={`${componentId} ${story?.id ?? ""} ${prop.name}`} className={cn("h-8 font-mon…` if `prop.kind` is "number" or `prop.kind` is "string", and returns `<span className="font-mono text-xs text-muted-foreground">—</span>`.

*Source: [Components.tsx:426–480](../../../../../packages/studio/src/page/Components.tsx#L426-L480)*

### `PropsTable({ component, story, edits, onEd…)`

*Takes `{ component, story, edits, onEd…: { component: Component; story: Story | undefine…`.*

Returns `<p className="text-xs text-muted-foreground">No props declared.</p>` if `component.props.length` is missing or false, returns `<div className="flex flex-col divide-y divide-border rounded-md border border-border bg-b…` if `compact`, and returns `<div className="overflow-x-auto rounded-lg border border-border bg-card"> <table aria-lab…`.

*Source: [Components.tsx:482–559](../../../../../packages/studio/src/page/Components.tsx#L482-L559)*

### `ElementInspector({ component, story, hierarchy, …)`

*Takes `{ component, story, hierarchy, …: { component: Component; story: Story | undefine…`.*

- Calls `breadcrumbOf(component, hierarchy)` (as `crumb`).
- Calls `linkedRulesFor(component, graph)` (as `rules`).
- Calls `stateEntries(sim?.state)` (as `fields`).
- Computes `uses` as `component.uses ?? []`.
- Computes `fileLinks` as `[ ...(component.model ? [component.model.spec] : []), ...(component.design ?? []), …`.
- Returns `<aside aria-label="Element inspector" className="flex min-h-0 flex-col gap-4 overflow-aut…`.

*Source: [Components.tsx:561–696](../../../../../packages/studio/src/page/Components.tsx#L561-L696)*

### `StoryButtons({ stories, activeStory, canChoo…)`

*Takes `{ stories, activeStory, canChoo…: { stories: Story[]; activeStory: Story | undefi…`.*

Returns `<div role="group" aria-label="Stories" className={cn("flex flex-wrap items-center gap-1",…`.

*Source: [Components.tsx:710–745](../../../../../packages/studio/src/page/Components.tsx#L710-L745)*

### `LayoutViewer({ component, story, hierarchy, …)`

*Takes `{ component, story, hierarchy, …: ViewerProps`.*

- Calls `useState(true)` (as `[inspect, setInspect]`).
- Calls `useState<"desktop" | "mobile">("desktop")` (as `[viewport, setViewport]`).
- Calls `useState(false)` (as `[isolate, setIsolate]`).
- Calls `useState(true)` (as `[inspectorOpen, setInspectorOpen]`).
- Calls `useState<string>()` (as `[lastAction, setLastAction]`).
- Calls `breadcrumbOf(component, hierarchy)` (as `crumb`).
- Computes `root` as `crumb[0]`.
- Computes `stageTarget` as `isolate ? component : root`.
- Computes `model` as `component.model ?? stageTarget.model`.
- Computes `graph` as `model ? graphOf(model.spec) : undefined`.
- Calls `useModelSim(model?.module)` (as `{ sim, busy, step, reset }`).
- Computes `stageStory` as `stageTarget === component ? story : (stageTarget.stories.find((s) => s.name === sto…`.
- Calls `useMemo( () => buildStageArgs(stageTarget, stageStory, sim?.state, stageTarget === comp…` (as `stageArgs`).
- Computes `handleAction` as `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
- Returns `<div className={cn("grid min-h-0 flex-1 max-xl:grid-cols-1", inspectorOpen ? "grid-cols-[…`.

*Source: [Components.tsx:747–850](../../../../../packages/studio/src/page/Components.tsx#L747-L850)*

### `PrimitiveViewer({ component, story, hierarchy, …)`

*Takes `{ component, story, hierarchy, …: ViewerProps`.*

- Calls `useState<"desktop" | "mobile">("desktop")` (as `[viewport, setViewport]`).
- Calls `useMemo(() => buildStageArgs(component, story, undefined, edits), [component, story, ed…` (as `stageArgs`).
- Computes `parts` as `hierarchy.partsOf.get(component.name) ?? []`.
- Computes `fileLinks` as `[...(component.design ?? []), `${component.source.file}:${component.source.line}`]`.
- Returns `<div className="min-h-0 flex-1 overflow-auto"> <div className="mx-auto flex w-full max-w-…`.

*Source: [Components.tsx:852–936](../../../../../packages/studio/src/page/Components.tsx#L852-L936)*

### `Components({ index })`

The generated catalog's selected preview. @model spec/components.md

*Takes `{ index }: { index: ComponentIndex }`.*

- Calls `useStudioSelector(() => S.railCollapsed)` (as `railCollapsed`).
- Calls `useStudioSelector(() => S.selectedComponentId)` (as `selectedId`).
- Calls `useStudioSelector(() => S.theme)`.
- Calls `useState("")` (as `[query, setQuery]`).
- Calls `useMemo(() => getCatalog(), [])` (as `catalog`).
- Calls `useMachine(catalog)` (as `{ state: selection = initial, can, send…`).
- Calls `usePreviewHost()` (as `preview`).
- Calls `useMemo(() => buildHierarchy(index), [index])` (as `hierarchy`).
- Computes `component` as `index.components[selection.component]`.
- Computes `story` as `component?.stories[selection.story]`.
- Computes `shown` as ``${selection.key} ${selection.component} ${selection.story}``.
- Calls `useState<{ shown: string; args: Record<string, Arg> }>({ shown, args: {} })` (as `[edited, setEdited]`).
- Computes `edits` as `edited.shown === shown ? edited.args : {}`.
- Computes `choose` as `(event: Event) => { setEdited({ shown: "", args: {} }); if (event.type === "chooseC…`.
- Calls `useMemo(() => { const counts = index.components.map((c) => c.stories.length); const key…` (as `catalogLoad`).
- Computes `{ key, counts }` as `catalogLoad`.
- Calls `useEffect(() => { void catalog.runPromiseExit(Effect.flatMap(Effect.service(Machine), (…`.
- Calls `useEffect(() => { if (!selectedId || selection.key !== key) return; const at = index.co…`.
- Computes `selectByName` as `(name: string) => { const at = index.components.findIndex((c) => c.name === name ||…`.
- Calls `query.toLowerCase().split(/\s+/).filter(Boolean)` (as `words`).
- Calls `index.components.filter((c) => { if (words.length) { const text = [c.package, c.name, c…` (as `topComponents`).
- Computes `handleEdit` as `(name: string, value: Arg) => setEdited({ shown, args: { ...edits, [name]: value } …`.
- Computes `viewerProps` as `component ? { component, story, hierarchy, preview, canChooseStory: (at: number) =>…`.
- Returns `<div className="flex h-full min-h-0 flex-col overflow-hidden"> {railCollapsed && ( <nav a…`.

*Source: [Components.tsx:939–1067](../../../../../packages/studio/src/page/Components.tsx#L939-L1067)*
