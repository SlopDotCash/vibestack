# Components.tsx

*Source: [packages/studio/src/page/Components.tsx](../../../../../packages/studio/src/page/Components.tsx) · TypeScript · rev `375871153c1b`*

## Types & Contracts

- **`ViewerProps`** *(interface)* — `component: Component`, `story: Story | undefined`, `hierarchy: Hierarchy`, `preview: PreviewInfo`, `canChooseStory: (at: number) => boolean`, `edits: Record<string, Arg>`, `onChooseStory: (at: number) => void`, `onEdit: (name: string, value: Arg) => void`, `onSelectComponent: (name: string) => void` · [Components.tsx:698–708](../../../../../packages/studio/src/page/Components.tsx#L698-L708)

## Behavior

### `argsParam(args)`

*Takes `args` (`Record<string, Arg>`); returns `string`.*

Sets the safe to `(s: string) => /^[\w .-]*$/.test(s)`, then delegates to `Object.entries(args) .filter(([, v]) => typeof v !== "string" || safe(v)) .map(([k, v])…`.

*Source: [Components.tsx:24–30](../../../../../packages/studio/src/page/Components.tsx#L24-L30)*

### `previewUrl(storybook, story, args?)`

*Takes `storybook` (`string`), `story` (`string`), and optional `args` (`Record<string, Arg>`); returns `string`.*

Calls `argsParam(args)`, then returns ``${storybook.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(story)}&viewMode=sto…`.

*Source: [Components.tsx:32–35](../../../../../packages/studio/src/page/Components.tsx#L32-L35)*

### `typeOf(p)`

*Takes `p` (`Prop`); returns `string`.*

Returns `p.options ? p.options.map((o) => JSON.stringify(o)).join(" | ") : p.kind`.

*Source: [Components.tsx:37](../../../../../packages/studio/src/page/Components.tsx#L37)*

### `isArg(v)`

*Takes `v`; returns `boolean`.*

Returns typeof v === "string" || typeof v === "number" || typeof v === "boolean.

*Source: [Components.tsx:38](../../../../../packages/studio/src/page/Components.tsx#L38)*

### `stateEntries(state)`

*Takes `state`; returns `{ key: string; value: unknown; text: string; }[]`.*

Returns an empty list if the state is missing or the state is not an object or `Array.isArray(state)`, then delegates to `Object.entries(state as Record<string, unknown>).map(([key, value]) => ({ key, value, t…`.

*Source: [Components.tsx:40–47](../../../../../packages/studio/src/page/Components.tsx#L40-L47)*

### `matchGuard(symbol, sim)`

*Takes `symbol` (`string`) and `sim` (`SimResult | undefined`); returns `{ kind: "guard" | "helper"; allowed?: boolean; eventName?: string; }`.*

Calls `transitionNameFromGuard(symbol)`, finds the entry in the sim's enabled events whose name matches `target || ev.name === symbol`, returns `{ kind: "guard", allowed: found.allowed, eventName: found.name }` if the found exists, and returns `{ kind: "guard", eventName: target }` when the symbol starts with "can" and the symbol's length exceeds 3 and `/^[A-Z]/.test(symbol[3])`, otherwise returns `{ kind: "helper" }`.

*Source: [Components.tsx:49–57](../../../../../packages/studio/src/page/Components.tsx#L49-L57)*

### `linkedRulesFor(component, graph)`

*Takes `component` (`Component`) and `graph` (`SpecModelGraph | undefined`); returns `RuleMeta[]`.*

- Returns an empty list if the graph is missing.
- Sets the seen to whether `new Set<string>()`.
- Sets the out to an empty list.
- Walks through each rule in `Object.values(graph.rules)`:
  - Calls `rule.components.some((rc) => rc.id === component.id || rc.name === component.name)`.
  - Calls `component.citations?.some((cit) => cit.spec === graph.file && (cit.heading === rule.hea…`.
  - Calls `component.uses?.some((sym) => rule.defs.includes(sym))`.
  - When the by comp exists or the by cit exists or the by sym exists and the seen does not contain its key:
    - Adds its key to the seen.
    - Appends the rule to the out.
- Returns the out.

*Source: [Components.tsx:59–73](../../../../../packages/studio/src/page/Components.tsx#L59-L73)*

### `FileLink(path)`

*Accepts props `path` (`string`).*

Returns `S.specs.some((s) => s.file === path) ? <Button variant="ghost" size="sm" className="h-aut…`.

*Source: [Components.tsx:75–79](../../../../../packages/studio/src/page/Components.tsx#L75-L79)*

### `StructuredFallback(target, inspected, hierarchy, story, args, onSelectComponent?, onTryStorybook?)`

*Accepts props `target` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), `story` (`Story | undefined`), `args` (`Record<string, unknown>`), optional `onSelectComponent` (`(name: string) => void`), and optional `onTryStorybook` (`() => void`).*

Calls `descendantsOf(target, hierarchy)`, calls `Object.entries(args).filter(([, v]) => v !== undefined)`, and renders a layout, composed of `Button`, iterating over `descendants` and `argEntries`.

*Source: [Components.tsx:81–156](../../../../../packages/studio/src/page/Components.tsx#L81-L156)*

### `CompositionStrip(root, inspected, hierarchy, onSelectComponent)`

*Accepts props `root` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), and `onSelectComponent` (`(name: string) => void`).*

Calls `descendantsOf(root, hierarchy)`, returns nothing (`null`) if the descendants' length is missing, and renders a "Layout elements" layout, iterating over `descendants`.

*Source: [Components.tsx:158–204](../../../../../packages/studio/src/page/Components.tsx#L158-L204)*

### `LivePreviewStage(target, inspected, hierarchy, preview, story, args, scalarEdits?, inspect, viewport, compact?, onSelectComponent?, onAction?)`

*Accepts props `target` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), `preview` (`PreviewInfo`), `story` (`Story | undefined`), `args` (`Record<string, unknown>`), optional `scalarEdits` (`Record<string, Arg>`), `inspect` (`boolean`), `viewport` (`"desktop" | "mobile"`), optional `compact` (`boolean`), optional `onSelectComponent` (`(name: string) => void`), and optional `onAction` (`(prop: string, actionArgs: unknown[]) => void`).*

- Calls `useRef<HTMLIFrameElement>(null)`.
- Calls `useRef(false)`.
- Tracks UI state `useStorybook` (initially `false`).
- Sets the theme to "dark" when `isDarkTheme()`, otherwise "light".
- Calls `useMemo( () => [target.name, ...descendantsOf(target, hierarchy).map((c) => c.name)], […`.
- Calls `useMemo(() => target.props.map((p) => p.name), [target.props])`.
- Calls `useMemo(() => { if (preview.mode !== "embedded" || !preview.url) return undefined; try …`.
- Calls `useMemo(() => { if (preview.mode !== "embedded" || !preview.url) return undefined; try …`.
- Calls `useRef({ file: target.source.file, name: target.name, args, props: propNames, children:…`.
- Calls `useEffect(() => { payloadRef.current = { file: target.source.file, name: target.name, a…`.
- Calls `useEffectEvent((name: string) => onSelectComponent?.(name))`.
- Calls `useEffectEvent((prop: string, actionArgs: unknown[]) => onAction?.(prop, actionArgs))`.
- Calls `useEffect(() => { if (preview.mode !== "embedded" || !previewOrigin) return; const onMs…`.
- Calls `cn( "w-full rounded-lg border border-border bg-card transition-all duration-fast", comp…`.
- If the preview's mode is "embedded" and the embedded source exists, renders a layout.
- When the preview's mode is "storybook" and `preview.url` and the story exists or the use storybook exists and the story exists:
  - Sets the base to the preview's URL when the preview's mode is "storybook" and `preview.url`, otherwise the storybook (`STORYBOOK`).
  - Renders a layout.
- Renders a layout, composed of `StructuredFallback`.

*Source: [Components.tsx:206–353](../../../../../packages/studio/src/page/Components.tsx#L206-L353)*

### `SimStateBar(label, sim, busy, highlightSymbols?, lastAction?, onStep, onReset)`

*Accepts props `label` (`string`), `sim` (`SimResult | undefined`), `busy` (`boolean`), optional `highlightSymbols` (`string[]`), optional `lastAction` (`string`), `onStep` (`(event: unknown, by?: unknown) => void`), and `onReset` (`() => void`).*

- Calls `stateEntries(sim?.state).slice(0, 5)`.
- Calls `(sim?.enabledEvents ?? []).filter((e) => e.allowed)`.
- Sets the highlighted to `new Set((highlightSymbols ?? []).map(transitionNameFromGuard))`.
- Calls `[...allowedEvents].sort((a, b) => Number(highlighted.has(b.name)) - Number(highlighted.…`.
- Renders a layout, composed of `Dot`, `Button`, `IconButton`, iterating over `entries` and `sortedEvents.slice(0, 4)`.

*Source: [Components.tsx:355–420](../../../../../packages/studio/src/page/Components.tsx#L355-L420)*

### `hasInteractiveControl(prop)`

*Takes `prop` (`Prop`); returns `boolean`.*

Returns whether the property is a boolean or the property is a number or the property is a string or `Boolean(pr…`.

*Source: [Components.tsx:422–424](../../../../../packages/studio/src/page/Components.tsx#L422-L424)*

### `PropControl(componentId, prop, story, current, onChange, compact?)`

*Accepts props `componentId` (`string`), `prop` (`Prop`), `story` (`Story | undefined`), `current`, `onChange` (`(value: Arg) => void`), and optional `compact` (`boolean`).*

If the property is a boolean, renders a layout, composed of `Checkbox`, if `prop.options?.every(isArg)`, renders a layout, composed of `Button`, iterating over `prop.options`, if the property is a number or the property is a string, renders a `Input` component, and renders a layout.

*Source: [Components.tsx:426–480](../../../../../packages/studio/src/page/Components.tsx#L426-L480)*

### `PropsTable(component, story, edits, onEdit, compact?)`

*Accepts props `component` (`Component`), `story` (`Story | undefined`), `edits` (`Record<string, Arg>`), `onEdit` (`(name: string, value: Arg) => void`), and optional `compact` (`boolean`).*

If the component's props length is missing, renders a layout, if the compact exists, renders a layout, composed of `PropControl`, `InlineMarkdown`, iterating over `component.props`, and renders a "Props and live controls" layout, composed of `PropControl`, `InlineMarkdown`, iterating over `component.props`.

*Source: [Components.tsx:482–559](../../../../../packages/studio/src/page/Components.tsx#L482-L559)*

### `ElementInspector(component, story, hierarchy, graph, sim, edits, onEdit, onSelectComponent)`

*Accepts props `component` (`Component`), `story` (`Story | undefined`), `hierarchy` (`Hierarchy`), `graph` (`SpecModelGraph | undefined`), `sim` (`SimResult | undefined`), `edits` (`Record<string, Arg>`), `onEdit` (`(name: string, value: Arg) => void`), and `onSelectComponent` (`(name: string) => void`).*

- Calls `breadcrumbOf(component, hierarchy)`.
- Calls `linkedRulesFor(component, graph)`.
- Calls `stateEntries(sim?.state)`.
- Sets the uses to `component.uses ?? []`.
- Sets the file links to `[ ...(component.model ? [component.model.spec] : []), ...(component.design ?? []), …`.
- Renders a "Element inspector" layout, composed of `IconButton`, `FileLink`, `InlineMarkdown`, `CollapsibleSection`, `PropsTable`, iterating over `crumb`, `fileLinks`, `component.diagnostics`, and `fields`.

*Source: [Components.tsx:561–696](../../../../../packages/studio/src/page/Components.tsx#L561-L696)*

### `StoryButtons(stories, activeStory, canChoose, onChoose, className?)`

*Accepts props `stories` (`Story[]`), `activeStory` (`Story | undefined`), `canChoose` (`(at: number) => boolean`), `onChoose` (`(at: number) => void`), and optional `className` (`string`).*

Renders a "Stories" layout, iterating over `stories`.

*Source: [Components.tsx:710–745](../../../../../packages/studio/src/page/Components.tsx#L710-L745)*

### `LayoutViewer(component, story, hierarchy, preview, canChooseStory, edits, onChooseStory, onEdit, onSelectComponent)`

*Accepts props `component`, `story`, `hierarchy`, `preview`, `canChooseStory`, `edits`, `onChooseStory`, `onEdit`, and `onSelectComponent`.*

- Tracks UI state `inspect` (initially `true`).
- Tracks UI state `viewport` (initially `"desktop"`).
- Tracks UI state `isolate` (initially `false`).
- Tracks UI state `inspectorOpen` (initially `true`).
- Tracks UI state `lastAction` (initially `undefined`).
- Calls `breadcrumbOf(component, hierarchy)`.
- Sets the root to the first item in the crumb.
- Sets the stage target to the component when the isolate exists, otherwise the root.
- Sets the model to `component.model ?? stageTarget.model`.
- Sets the graph to `graphOf(model.spec)` when the model exists, otherwise nothing (`undefined`).
- Calls `useModelSim(model?.module)`.
- Sets the stage story to the story when the stage target is the component, otherwise `(stageTarget.stories.find((s) => s.name === sto…`.
- Calls `useMemo( () => buildStageArgs(stageTarget, stageStory, sim?.state, stageTarget === comp…`.
- Sets the handle action to `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
- Renders a layout, composed of `StoryButtons`, `IconButton`, `ViewportToggle`, `InspectorToggle`, `CompositionStrip`, `LivePreviewStage`.

*Source: [Components.tsx:747–850](../../../../../packages/studio/src/page/Components.tsx#L747-L850)*

### `PrimitiveViewer(component, story, hierarchy, preview, canChooseStory, edits, onChooseStory, onEdit, onSelectComponent)`

*Accepts props `component`, `story`, `hierarchy`, `preview`, `canChooseStory`, `edits`, `onChooseStory`, `onEdit`, and `onSelectComponent`.*

- Tracks UI state `viewport` (initially `"desktop"`).
- Calls `useMemo(() => buildStageArgs(component, story, undefined, edits), [component, story, ed…`.
- Sets the parts to `hierarchy.partsOf.get(component.name) ?? []`.
- Sets the file links to `[...(component.design ?? []), `${component.source.file}:${component.source.line}`]`.
- Renders a layout, composed of `FileLink`, `ViewportToggle`, `InlineMarkdown`, `LivePreviewStage`, `StoryButtons`, `PropsTable`, iterating over `fileLinks`, `parts`, and `component.diagnostics`.

*Source: [Components.tsx:852–936](../../../../../packages/studio/src/page/Components.tsx#L852-L936)*

### `Components(index)`

The generated catalog's selected preview. @model spec/components.md

*Accepts props `index` (`ComponentIndex`).*

- Calls `useStudioSelector(() => S.railCollapsed)`.
- Calls `useStudioSelector(() => S.selectedComponentId)`.
- Calls `useStudioSelector(() => S.theme)`.
- Tracks UI state `query` (initially `""`).
- Calls `useMemo(() => getCatalog(), [])`.
- Calls `useMachine(catalog)`.
- Calls `usePreviewHost()`.
- Calls `useMemo(() => buildHierarchy(index), [index])`.
- Sets the component to `index.components[selection.component]`.
- Sets the story to `component?.stories[selection.story]`.
- Sets the shown to ``${selection.key} ${selection.component} ${selection.story}``.
- Tracks UI state `edited` (initially `{ shown, args: {} }`).
- Sets the edits to the edited's arguments when the edited's shown is the shown, otherwise an empty object.
- Sets the choose to `(event: Event) => { setEdited({ shown: "", args: {} }); if (event.type === "chooseC…`.
- Calls `useMemo(() => { const counts = index.components.map((c) => c.stories.length); const key…`.
- Sets `{ key, counts }` to the catalog load.
- Calls `useEffect(() => { void catalog.runPromiseExit(Effect.flatMap(Effect.service(Machine), (…`.
- Calls `useEffect(() => { if (!selectedId || selection.key !== key) return; const at = index.co…`.
- Sets the select by name to `(name: string) => { const at = index.components.findIndex((c) => c.name === name ||…`.
- Calls `query.toLowerCase().split(/\s+/).filter(Boolean)`.
- Calls `index.components.filter((c) => { if (words.length) { const text = [c.package, c.name, c…`.
- Sets the handle edit to `(name: string, value: Arg) => setEdited({ shown, args: { ...edits, [name]: value } …`.
- Sets the viewer props to `component ? { component, story, hierarchy, preview, canChooseStory: (at: number) =>…`.
- Renders a "Component switcher" layout, composed of `Icon`, `Input`, `LayoutViewer`, `PrimitiveViewer`, `EmptyState`, iterating over `topComponents`.

*Source: [Components.tsx:939–1067](../../../../../packages/studio/src/page/Components.tsx#L939-L1067)*
