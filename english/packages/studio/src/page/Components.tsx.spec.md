# Components.tsx

*Source: [packages/studio/src/page/Components.tsx](../../../../../packages/studio/src/page/Components.tsx) · TypeScript · rev `375871153c1b`*

## Types & Contracts

- **`ViewerProps`** *(interface)* — `component: Component`, `story: Story | undefined`, `hierarchy: Hierarchy`, `preview: PreviewInfo`, `canChooseStory: (at: number) => boolean`, `edits: Record<string, Arg>`, `onChooseStory: (at: number) => void`, `onEdit: (name: string, value: Arg) => void`, `onSelectComponent: (name: string) => void` · [Components.tsx:698–708](../../../../../packages/studio/src/page/Components.tsx#L698-L708)

## Behavior

### `argsParam(args)`

*Takes `args` (`Record<string, Arg>`); returns `string`.*

Sets `safe` to `(s: string) => /^[\w .-]*$/.test(s)`, then returns the result of `Object.entries(args) .filter(([, v]) => typeof v !== "string" || safe(v)) .map(([k, v])…`.

*Source: [Components.tsx:24–30](../../../../../packages/studio/src/page/Components.tsx#L24-L30)*

### `previewUrl(storybook, story, args?)`

*Takes `storybook` (`string`), `story` (`string`), and optional `args` (`Record<string, Arg>`); returns `string`.*

Calls `argsParam(args)` (as `extra`), then returns ``${storybook.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(story)}&viewMode=sto…`.

*Source: [Components.tsx:32–35](../../../../../packages/studio/src/page/Components.tsx#L32-L35)*

### `typeOf(p)`

*Takes `p` (`Prop`); returns `string`.*

Returns `p.options ? p.options.map((o) => JSON.stringify(o)).join(" | ") : p.kind`.

*Source: [Components.tsx:37](../../../../../packages/studio/src/page/Components.tsx#L37)*

### `isArg(v)`

*Takes `v`; returns `boolean`.*

Returns `typeof v === "string" || typeof v === "number" || typeof v === "boolean"`.

*Source: [Components.tsx:38](../../../../../packages/studio/src/page/Components.tsx#L38)*

### `stateEntries(state)`

*Takes `state`; returns `{ key: string; value: unknown; text: string; }[]`.*

Returns `[]` if `state` is missing or false or `state` is not an object or `Array.isArray(state)`, then returns the result of `Object.entries(state as Record<string, unknown>).map(([key, value]) => ({ key, value, t…`.

*Source: [Components.tsx:40–47](../../../../../packages/studio/src/page/Components.tsx#L40-L47)*

### `matchGuard(symbol, sim)`

*Takes `symbol` (`string`) and `sim` (`SimResult | undefined`); returns `{ kind: "guard" | "helper"; allowed?: boolean; eventName?: string; }`.*

- Calls `transitionNameFromGuard(symbol)` (as `target`).
- Finds the matching item in `sim?.enabledEvents` ((ev) => ev.name === target || ev.name === symbol) (as `found`).
- Returns `{ kind: "guard", allowed: found.allowed, eventName: found.name }` if `found`.
- Returns `{ kind: "guard", eventName: target }` if `symbol` starts with `"can"` and `symbol.length` exceeds `3` and `/^[A-Z]/.test(symbol[3])`.
- Returns `{ kind: "helper" }`.

*Source: [Components.tsx:49–57](../../../../../packages/studio/src/page/Components.tsx#L49-L57)*

### `linkedRulesFor(component, graph)`

*Takes `component` (`Component`) and `graph` (`SpecModelGraph | undefined`); returns `RuleMeta[]`.*

- Returns `[]` if `graph` is missing or false.
- Sets `seen` to `new Set<string>()`.
- Sets `out` to `[]`.
- **For each `rule` in `Object.values(graph.rules)`:**
  - Calls `rule.components.some((rc) => rc.id === component.id || rc.name === component.name)` (as `byComp`).
  - Calls `component.citations?.some((cit) => cit.spec === graph.file && (cit.heading === rule.hea…` (as `byCit`).
  - Calls `component.uses?.some((sym) => rule.defs.includes(sym))` (as `bySym`).
  - **If** `byComp` or `byCit` or `bySym` and `seen` does not contain `rule.key`:
    - Calls `seen.add(rule.key)`.
    - Appends `rule` to `out`.
- Returns `out`.

*Source: [Components.tsx:59–73](../../../../../packages/studio/src/page/Components.tsx#L59-L73)*

### `FileLink(path)`

*Accepts props `path` (`string`).*

Returns `S.specs.some((s) => s.file === path) ? <Button variant="ghost" size="sm" className="h-aut…`.

*Source: [Components.tsx:75–79](../../../../../packages/studio/src/page/Components.tsx#L75-L79)*

### `StructuredFallback(target, inspected, hierarchy, story, args, onSelectComponent?, onTryStorybook?)`

*Accepts props `target` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), `story` (`Story | undefined`), `args` (`Record<string, unknown>`), optional `onSelectComponent` (`(name: string) => void`), and optional `onTryStorybook` (`() => void`).*

Calls `descendantsOf(target, hierarchy)` (as `descendants`), calls `Object.entries(args).filter(([, v]) => v !== undefined)` (as `argEntries`), and renders a `<div>` view, composed of `<Button>`, iterating over `descendants` and `argEntries`.

*Source: [Components.tsx:81–156](../../../../../packages/studio/src/page/Components.tsx#L81-L156)*

### `CompositionStrip(root, inspected, hierarchy, onSelectComponent)`

*Accepts props `root` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), and `onSelectComponent` (`(name: string) => void`).*

Calls `descendantsOf(root, hierarchy)` (as `descendants`), returns `null` if `descendants.length` is missing or false, and renders a "Layout elements" `<div>` view, iterating over `descendants`.

*Source: [Components.tsx:158–204](../../../../../packages/studio/src/page/Components.tsx#L158-L204)*

### `LivePreviewStage(target, inspected, hierarchy, preview, story, args, scalarEdits?, inspect, viewport, compact?, onSelectComponent?, onAction?)`

*Accepts props `target` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), `preview` (`PreviewInfo`), `story` (`Story | undefined`), `args` (`Record<string, unknown>`), optional `scalarEdits` (`Record<string, Arg>`), `inspect` (`boolean`), `viewport` (`"desktop" | "mobile"`), optional `compact` (`boolean`), optional `onSelectComponent` (`(name: string) => void`), and optional `onAction` (`(prop: string, actionArgs: unknown[]) => void`).*

- Calls `useRef<HTMLIFrameElement>(null)` (as `iframeRef`).
- Calls `useRef(false)` (as `readyRef`).
- Tracks UI state `useStorybook` (initially `false`).
- Sets `theme` to `"dark"` when `isDarkTheme()`, otherwise `"light"`.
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
- If `preview.mode` is "embedded" and `embeddedSrc`, renders a `<div>` view.
- **If** `preview.mode` is "storybook" and `preview.url` and `story` or `useStorybook` and `story`:
  - Sets `base` to `preview.url` when `preview.mode` is "storybook" and `preview.url`, otherwise `STORYBOOK`.
  - Renders a `<div>` view.
- Renders a `<div>` view, composed of `<StructuredFallback>`.

*Source: [Components.tsx:206–353](../../../../../packages/studio/src/page/Components.tsx#L206-L353)*

### `SimStateBar(label, sim, busy, highlightSymbols?, lastAction?, onStep, onReset)`

*Accepts props `label` (`string`), `sim` (`SimResult | undefined`), `busy` (`boolean`), optional `highlightSymbols` (`string[]`), optional `lastAction` (`string`), `onStep` (`(event: unknown, by?: unknown) => void`), and `onReset` (`() => void`).*

- Calls `stateEntries(sim?.state).slice(0, 5)` (as `entries`).
- Calls `(sim?.enabledEvents ?? []).filter((e) => e.allowed)` (as `allowedEvents`).
- Sets `highlighted` to `new Set((highlightSymbols ?? []).map(transitionNameFromGuard))`.
- Calls `[...allowedEvents].sort((a, b) => Number(highlighted.has(b.name)) - Number(highlighted.…` (as `sortedEvents`).
- Renders a `<div>` view, composed of `<Dot>`, `<Button>`, `<IconButton>`, iterating over `entries` and `sortedEvents.slice(0, 4)`.

*Source: [Components.tsx:355–420](../../../../../packages/studio/src/page/Components.tsx#L355-L420)*

### `hasInteractiveControl(prop)`

*Takes `prop` (`Prop`); returns `boolean`.*

Returns `prop.kind === "boolean" || prop.kind === "number" || prop.kind === "string" || Boolean(pr…`.

*Source: [Components.tsx:422–424](../../../../../packages/studio/src/page/Components.tsx#L422-L424)*

### `PropControl(componentId, prop, story, current, onChange, compact?)`

*Accepts props `componentId` (`string`), `prop` (`Prop`), `story` (`Story | undefined`), `current`, `onChange` (`(value: Arg) => void`), and optional `compact` (`boolean`).*

If `prop.kind` is "boolean", renders a `<label>` view, composed of `<Checkbox>`, if `prop.options?.every(isArg)`, renders a `<div>` view, composed of `<Button>`, iterating over `prop.options`, if `prop.kind` is "number" or `prop.kind` is "string", renders a `<Input>` component, and renders a `<span>` view.

*Source: [Components.tsx:426–480](../../../../../packages/studio/src/page/Components.tsx#L426-L480)*

### `PropsTable(component, story, edits, onEdit, compact?)`

*Accepts props `component` (`Component`), `story` (`Story | undefined`), `edits` (`Record<string, Arg>`), `onEdit` (`(name: string, value: Arg) => void`), and optional `compact` (`boolean`).*

If `component.props.length` is missing or false, renders a `<p>` view, if `compact`, renders a `<div>` view, composed of `<PropControl>`, `<InlineMarkdown>`, iterating over `component.props`, and renders a "Props and live controls" `<div>` view, composed of `<PropControl>`, `<InlineMarkdown>`, iterating over `component.props`.

*Source: [Components.tsx:482–559](../../../../../packages/studio/src/page/Components.tsx#L482-L559)*

### `ElementInspector(component, story, hierarchy, graph, sim, edits, onEdit, onSelectComponent)`

*Accepts props `component` (`Component`), `story` (`Story | undefined`), `hierarchy` (`Hierarchy`), `graph` (`SpecModelGraph | undefined`), `sim` (`SimResult | undefined`), `edits` (`Record<string, Arg>`), `onEdit` (`(name: string, value: Arg) => void`), and `onSelectComponent` (`(name: string) => void`).*

- Calls `breadcrumbOf(component, hierarchy)` (as `crumb`).
- Calls `linkedRulesFor(component, graph)` (as `rules`).
- Calls `stateEntries(sim?.state)` (as `fields`).
- Sets `uses` to `component.uses ?? []`.
- Sets `fileLinks` to `[ ...(component.model ? [component.model.spec] : []), ...(component.design ?? []), …`.
- Renders a "Element inspector" `<aside>` view, composed of `<IconButton>`, `<FileLink>`, `<InlineMarkdown>`, `<CollapsibleSection>`, `<PropsTable>`, iterating over `crumb`, `fileLinks`, `component.diagnostics`, and `fields`.

*Source: [Components.tsx:561–696](../../../../../packages/studio/src/page/Components.tsx#L561-L696)*

### `StoryButtons(stories, activeStory, canChoose, onChoose, className?)`

*Accepts props `stories` (`Story[]`), `activeStory` (`Story | undefined`), `canChoose` (`(at: number) => boolean`), `onChoose` (`(at: number) => void`), and optional `className` (`string`).*

Renders a "Stories" `<div>` view, iterating over `stories`.

*Source: [Components.tsx:710–745](../../../../../packages/studio/src/page/Components.tsx#L710-L745)*

### `LayoutViewer(component, story, hierarchy, preview, canChooseStory, edits, onChooseStory, onEdit, onSelectComponent)`

*Accepts props `component`, `story`, `hierarchy`, `preview`, `canChooseStory`, `edits`, `onChooseStory`, `onEdit`, and `onSelectComponent`.*

- Tracks UI state `inspect` (initially `true`).
- Tracks UI state `viewport` (initially `"desktop"`).
- Tracks UI state `isolate` (initially `false`).
- Tracks UI state `inspectorOpen` (initially `true`).
- Tracks UI state `lastAction` (initially `undefined`).
- Calls `breadcrumbOf(component, hierarchy)` (as `crumb`).
- Sets `root` to `crumb[0]`.
- Sets `stageTarget` to `component` when `isolate`, otherwise `root`.
- Sets `model` to `component.model ?? stageTarget.model`.
- Sets `graph` to `graphOf(model.spec)` when `model`, otherwise `undefined`.
- Calls `useModelSim(model?.module)` (as `{ sim, busy, step, reset }`).
- Sets `stageStory` to `story` when `stageTarget` is `component`, otherwise `(stageTarget.stories.find((s) => s.name === sto…`.
- Calls `useMemo( () => buildStageArgs(stageTarget, stageStory, sim?.state, stageTarget === comp…` (as `stageArgs`).
- Sets `handleAction` to `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
- Renders a `<div>` view, composed of `<StoryButtons>`, `<IconButton>`, `<ViewportToggle>`, `<InspectorToggle>`, `<CompositionStrip>`, `<LivePreviewStage>`.

*Source: [Components.tsx:747–850](../../../../../packages/studio/src/page/Components.tsx#L747-L850)*

### `PrimitiveViewer(component, story, hierarchy, preview, canChooseStory, edits, onChooseStory, onEdit, onSelectComponent)`

*Accepts props `component`, `story`, `hierarchy`, `preview`, `canChooseStory`, `edits`, `onChooseStory`, `onEdit`, and `onSelectComponent`.*

- Tracks UI state `viewport` (initially `"desktop"`).
- Calls `useMemo(() => buildStageArgs(component, story, undefined, edits), [component, story, ed…` (as `stageArgs`).
- Sets `parts` to `hierarchy.partsOf.get(component.name) ?? []`.
- Sets `fileLinks` to `[...(component.design ?? []), `${component.source.file}:${component.source.line}`]`.
- Renders a `<div>` view, composed of `<FileLink>`, `<ViewportToggle>`, `<InlineMarkdown>`, `<LivePreviewStage>`, `<StoryButtons>`, `<PropsTable>`, iterating over `fileLinks`, `parts`, and `component.diagnostics`.

*Source: [Components.tsx:852–936](../../../../../packages/studio/src/page/Components.tsx#L852-L936)*

### `Components(index)`

The generated catalog's selected preview. @model spec/components.md

*Accepts props `index` (`ComponentIndex`).*

- Calls `useStudioSelector(() => S.railCollapsed)` (as `railCollapsed`).
- Calls `useStudioSelector(() => S.selectedComponentId)` (as `selectedId`).
- Calls `useStudioSelector(() => S.theme)`.
- Tracks UI state `query` (initially `""`).
- Calls `useMemo(() => getCatalog(), [])` (as `catalog`).
- Calls `useMachine(catalog)` (as `{ state: selection = initial, can, send…`).
- Calls `usePreviewHost()` (as `preview`).
- Calls `useMemo(() => buildHierarchy(index), [index])` (as `hierarchy`).
- Sets `component` to `index.components[selection.component]`.
- Sets `story` to `component?.stories[selection.story]`.
- Sets `shown` to ``${selection.key} ${selection.component} ${selection.story}``.
- Tracks UI state `edited` (initially `{ shown, args: {} }`).
- Sets `edits` to `edited.args` when `edited.shown` is `shown`, otherwise `{}`.
- Sets `choose` to `(event: Event) => { setEdited({ shown: "", args: {} }); if (event.type === "chooseC…`.
- Calls `useMemo(() => { const counts = index.components.map((c) => c.stories.length); const key…` (as `catalogLoad`).
- Sets `{ key, counts }` to `catalogLoad`.
- Calls `useEffect(() => { void catalog.runPromiseExit(Effect.flatMap(Effect.service(Machine), (…`.
- Calls `useEffect(() => { if (!selectedId || selection.key !== key) return; const at = index.co…`.
- Sets `selectByName` to `(name: string) => { const at = index.components.findIndex((c) => c.name === name ||…`.
- Calls `query.toLowerCase().split(/\s+/).filter(Boolean)` (as `words`).
- Calls `index.components.filter((c) => { if (words.length) { const text = [c.package, c.name, c…` (as `topComponents`).
- Sets `handleEdit` to `(name: string, value: Arg) => setEdited({ shown, args: { ...edits, [name]: value } …`.
- Sets `viewerProps` to `component ? { component, story, hierarchy, preview, canChooseStory: (at: number) =>…`.
- Renders a "Component switcher" `<div>` view, composed of `<Icon>`, `<Input>`, `<LayoutViewer>`, `<PrimitiveViewer>`, `<EmptyState>`, iterating over `topComponents`.

*Source: [Components.tsx:939–1067](../../../../../packages/studio/src/page/Components.tsx#L939-L1067)*
