# Components.tsx

*Source: [packages/studio/src/page/Components.tsx](../../../../../packages/studio/src/page/Components.tsx) · TypeScript · rev `375871153c1b`*

## Overview

```mermaid
flowchart LR
    previewUrl["previewUrl"]
    argsParam["argsParam"]
    LivePreviewStage["LivePreviewStage"]
    StructuredFallback["StructuredFallback"]
    SimStateBar["SimStateBar"]
    stateEntries["stateEntries"]
    PropsTable["PropsTable"]
    PropControl["PropControl"]
    ElementInspector["ElementInspector"]
    linkedRulesFor["linkedRulesFor"]
    FileLink["FileLink"]
    LayoutViewer["LayoutViewer"]
    CompositionStrip["CompositionStrip"]
    StoryButtons["StoryButtons"]
    PrimitiveViewer["PrimitiveViewer"]
    Components["Components"]
    previewUrl --> argsParam
    LivePreviewStage --> StructuredFallback
    SimStateBar --> stateEntries
    PropsTable --> PropControl
    ElementInspector --> linkedRulesFor
    ElementInspector --> stateEntries
    ElementInspector --> FileLink
    ElementInspector --> PropsTable
    LayoutViewer --> CompositionStrip
    LayoutViewer --> LivePreviewStage
    LayoutViewer --> StoryButtons
    PrimitiveViewer --> FileLink
    PrimitiveViewer --> LivePreviewStage
    PrimitiveViewer --> PropsTable
    PrimitiveViewer --> StoryButtons
    Components --> LayoutViewer
    Components --> PrimitiveViewer
```

## Data Shapes & Contracts

### `ViewerProps` *(Data Shape)* · [Components.tsx:698–708](../../../../../packages/studio/src/page/Components.tsx#L698-L708)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **component** | `Component` | required |
| **story** | optional `Story` | required |
| **hierarchy** | `Hierarchy` | required |
| **preview** | `PreviewInfo` | required |
| **canChooseStory** | function returning yes/no flag | required |
| **edits** | map from text to `Arg` | required |
| **onChooseStory** | function returning nothing | required |
| **onEdit** | function returning nothing | required |
| **onSelectComponent** | function returning nothing | required |

## Behavior

### `argsParam(args)`

*Takes `args` (map from text to `Arg`); returns text.*

- Helper **`safe(s)`** — Delegates to `/^[\w .-]*$/.test(s)`.
- Joins `Object.entries(args)
    .filter(([, v]) => typeof v !== "string" || safe(v))
    .map(([k, v]) => `${k}:${typeof v === "boolean" ? `!${v}` : encodeURIComponent(String(v))}`)` with ";".

*Source: [Components.tsx:24–30](../../../../../packages/studio/src/page/Components.tsx#L24-L30)*

### `previewUrl(storybook, story, args?)`

*Takes `storybook` (text), `story` (text), and optional `args` (map from text to `Arg`); returns text.*

Calls `argsParam(args)`, then returns ``${storybook.replace(/\/$/, "")}/iframe.html?id=${encodeURIComponent(story)}&viewMode=sto…`.

*Source: [Components.tsx:32–35](../../../../../packages/studio/src/page/Components.tsx#L32-L35)*

### `typeOf(p)`

*Takes `p` (`Prop`); returns text.*

Returns `p.options ? p.options.map((o) => JSON.stringify(o)).join(" | ") : p.kind`.

*Source: [Components.tsx:37](../../../../../packages/studio/src/page/Components.tsx#L37)*

### `isArg(v)`

*Takes `v`; returns yes/no flag.*

Returns typeof v === "string" || typeof v === "number" || typeof v === "boolean.

*Source: [Components.tsx:38](../../../../../packages/studio/src/page/Components.tsx#L38)*

### `stateEntries(state)`

*Takes `state`; returns list of `{ key: string; value: unknown; text: string; }`.*

Returns an empty list if the state is missing or the state is not an object or the state is an array, then transforms each item of `Object.entries(state as Record<string, unknown>)`.

*Source: [Components.tsx:40–47](../../../../../packages/studio/src/page/Components.tsx#L40-L47)*

### `matchGuard(symbol, sim)`

*Takes `symbol` (text) and `sim` (optional `SimResult`); returns `{ kind: "guard" | "helper"; allowed?: boolean; eventName?: string; }`.*

Calls `transitionNameFromGuard(symbol)`, finds the entry in the sim's enabled events whose name matches `target || ev.name === symbol`, returns a `"guard"` record with `allowed` and `eventName` if the found exists, and returns a `"guard"` record with `eventName` when the symbol starts with "can" and the symbol's length exceeds 3 and `/^[A-Z]/.test(symbol[3])`, otherwise returns a `"helper"` record.

*Source: [Components.tsx:49–57](../../../../../packages/studio/src/page/Components.tsx#L49-L57)*

### `linkedRulesFor(component, graph)`

*Takes `component` (`Component`) and `graph` (optional `SpecModelGraph`); returns list of `RuleMeta`.*

```mermaid
flowchart TD
    s1(["linkedRulesFor"])
    s2{"the graph is missing?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set seen"]
    s2 --> s4
    s5["Set out"]
    s4 --> s5
    s6["For each rule in Object.values(graph.rules)"]
    s5 --> s6
    s7(["Return out"])
    s6 --> s7
```

- Returns an empty list if the graph is missing.
- Sets the seen to `new Set<string>()`.
- Sets the out to an empty list.
- Walks through each rule in `Object.values(graph.rules)`:
  - Checks whether any item in its components has ID matches `component.id || rc.name === component.name`.
  - Checks whether any item in the component's citations has spec matches `graph.file && (cit.heading === rule.h…`.
  - Checks whether any item in the component's uses satisfies `rule.defs.includes(sym)`.
  - When the by comp exists or the by cit exists or the by sym exists and the seen does not contain its key:
    - Adds its key to the seen.
    - Appends the rule to the out.
- Returns the out.

*Source: [Components.tsx:59–73](../../../../../packages/studio/src/page/Components.tsx#L59-L73)*

### `FileLink(path)`

*Accepts props `path` (text).*

Returns `S.specs.some((s) => s.file === path) ? <Button variant="ghost" size="sm" className="h-aut…`.

*Source: [Components.tsx:75–79](../../../../../packages/studio/src/page/Components.tsx#L75-L79)*

### `StructuredFallback(target, inspected, hierarchy, story, args, onSelectComponent?, onTryStorybook?)`

*Accepts props `target` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), `story` (optional `Story`), `args` (map from text to any value), optional `onSelectComponent` (function returning nothing), and optional `onTryStorybook` (function returning nothing).*

Calls `descendantsOf(target, hierarchy)`, filters `Object.entries(args)` to items `([, v]) => v !== undefined`, and renders a layout, composed of `Button`, iterating over `descendants` and `argEntries`.

*Source: [Components.tsx:81–156](../../../../../packages/studio/src/page/Components.tsx#L81-L156)*

### `CompositionStrip(root, inspected, hierarchy, onSelectComponent)`

*Accepts props `root` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), and `onSelectComponent` (function returning nothing).*

Calls `descendantsOf(root, hierarchy)`, returns nothing (`null`) if the descendants' length is missing, and renders a "Layout elements" layout, iterating over `descendants`.

*Source: [Components.tsx:158–204](../../../../../packages/studio/src/page/Components.tsx#L158-L204)*

### `LivePreviewStage(target, inspected, hierarchy, preview, story, args, scalarEdits?, inspect, viewport, compact?, onSelectComponent?, onAction?)`

*Accepts props `target` (`Component`), `inspected` (`Component`), `hierarchy` (`Hierarchy`), `preview` (`PreviewInfo`), `story` (optional `Story`), `args` (map from text to any value), optional `scalarEdits` (map from text to `Arg`), `inspect` (yes/no flag), `viewport` ("desktop" or "mobile"), optional `compact` (yes/no flag), optional `onSelectComponent` (function returning nothing), and optional `onAction` (function returning nothing).*

- Keeps a mutable reference `iframeRef` across renders (starting at `null`).
- Keeps a mutable reference `readyRef` across renders (starting at `false`).
- Tracks UI state `useStorybook` (initially `false`).
- Sets the theme to "dark" when `isDarkTheme()`, otherwise "light".
- Memoizes `allChildren` when [target, hierarchy] changes.
- Memoizes `propNames` when [target.props] changes.
- Helper **`previewOrigin (memoized on [preview.mode, preview.url])`:**
  - Returns nothing (`undefined`) if the preview's mode is not "embedded" or the preview's URL is missing.
  - Tries to returns `new URL(preview.url).origin`; if that fails, returns nothing (`undefined`).
- Helper **`embeddedSrc (memoized on [preview.mode, preview.url])`:**
  - Returns nothing (`undefined`) if the preview's mode is not "embedded" or the preview's URL is missing.
  - Tries the following:
    - Sets the URL to `new URL(preview.url)`.
    - Saves "origin" in the URL's search parameters.
    - Delegates to `url.toString()`.
    On failure:
      - Returns the preview's URL.
- Keeps a mutable reference `payloadRef` across renders (starting at `{ file: target.source.file, name: target.name, args, props:…`).
- Within a managed resource scope (on mount/change of [target.source.file, target.name, args, propNam…):
  - Updates `payloadRef.current = { file: target.source.file, name: target.name, args, props:…`.
  - If `readyRef.current` and the preview origin exists, calls `iframeRef.current?.contentWindow?.postMessage({ type: "studio:preview", ...payloadRef.c…`.
- Calls `useEffectEvent((name: string) => onSelectComponent?.(name))`.
- Calls `useEffectEvent((prop: string, actionArgs: unknown[]) => onAction?.(prop, actionArgs))`.
- Within a managed resource scope (on mount/change of [preview.mode, previewOrigin]):
  - Returns if the preview's mode is not "embedded" or the preview origin is missing.
  - Helper **`onMsg(ev)`:**
    - Sets the frame window to `iframeRef.current?.contentWindow`.
    - Returns if the frame window is missing or the ev's source is not the frame window or the ev's origin is not the preview origin.
    - Sets the data to the ev's data.
    - Returns if the data is missing or the data is not an object.
    - When the data's type is "studio:ready":
      - Updates `readyRef.current = true`.
      - Calls `frameWindow.postMessage({ type: "studio:preview", ...payloadRef.current }, previewOrigi…`.
    - Otherwise:
      - When the data's type is "studio:select" and the data's component name is a string:
        - Calls `selectComponent(data.componentName)`.
      - Otherwise:
        - If the data's type is "studio:action" and the data's property is a string, calls `sendAction(data.prop, Array.isArray(data.args) ? data.args : [])`.
  - Calls `window.addEventListener("message", onMsg)`.
  - Updates `readyRef.current = false`.
  - Calls `window.removeEventListener("message", onMsg)`.
- Calls `cn( "w-full rounded-lg border border-border bg-card transition-all duration-fast", comp…`.
- If the preview's mode is "embedded" and the embedded source exists, renders a layout.
- When the preview's mode is "storybook" and `preview.url` and the story exists or the use storybook exists and the story exists:
  - Sets the base to the preview's URL when the preview's mode is "storybook" and `preview.url`, otherwise the storybook (`STORYBOOK`).
  - Renders a layout.
- Renders a layout, composed of `StructuredFallback`.

*Source: [Components.tsx:206–353](../../../../../packages/studio/src/page/Components.tsx#L206-L353)*

### `SimStateBar(label, sim, busy, highlightSymbols?, lastAction?, onStep, onReset)`

*Accepts props `label` (text), `sim` (optional `SimResult`), `busy` (yes/no flag), optional `highlightSymbols` (list of text), optional `lastAction` (text), `onStep` (function returning nothing), and `onReset` (function returning nothing).*

- Calls `stateEntries(sim?.state).slice(0, 5)`.
- Filters `(sim?.enabledEvents ?? [])` to items where `e.allowed`.
- Sets the highlighted to `new Set((highlightSymbols ?? []).map(transitionNameFromGuard))`.
- Sorts `[...allowedEvents]`.
- Renders a layout, composed of `Dot`, `Button`, `IconButton`, iterating over `entries` and `sortedEvents.slice(0, 4)`.

*Source: [Components.tsx:355–420](../../../../../packages/studio/src/page/Components.tsx#L355-L420)*

### `hasInteractiveControl(prop)`

*Takes `prop` (`Prop`); returns yes/no flag.*

Returns whether the property is a boolean or the property is a number or the property is a string or `Boolean(pr…`.

*Source: [Components.tsx:422–424](../../../../../packages/studio/src/page/Components.tsx#L422-L424)*

### `PropControl(componentId, prop, story, current, onChange, compact?)`

*Accepts props `componentId` (text), `prop` (`Prop`), `story` (optional `Story`), `current`, `onChange` (function returning nothing), and optional `compact` (yes/no flag).*

```mermaid
flowchart TD
    s1(["PropControl"])
    s2{"the property is a boolean?"}
    s1 --> s2
    s3["renders a layout, composed of Checkbox"]
    s2 -- "Yes" --> s3
    s4{"prop.options?.every(isArg)?"}
    s2 --> s4
    s5["renders a layout, composed of Button, itera…"]
    s4 -- "Yes" --> s5
    s6{"the property is a number or the property is…?"}
    s4 --> s6
    s7["renders a Input component"]
    s6 -- "Yes" --> s7
    s8["renders a layout"]
    s6 --> s8
```

If the property is a boolean, renders a layout, composed of `Checkbox`, if `prop.options?.every(isArg)`, renders a layout, composed of `Button`, iterating over `prop.options`, if the property is a number or the property is a string, renders a `Input` component, and renders a layout.

*Source: [Components.tsx:426–480](../../../../../packages/studio/src/page/Components.tsx#L426-L480)*

### `PropsTable(component, story, edits, onEdit, compact?)`

*Accepts props `component` (`Component`), `story` (optional `Story`), `edits` (map from text to `Arg`), `onEdit` (function returning nothing), and optional `compact` (yes/no flag).*

If the component's props length is missing, renders a layout, if the compact exists, renders a layout, composed of `PropControl`, `InlineMarkdown`, iterating over `component.props`, and renders a "Props and live controls" layout, composed of `PropControl`, `InlineMarkdown`, iterating over `component.props`.

*Source: [Components.tsx:482–559](../../../../../packages/studio/src/page/Components.tsx#L482-L559)*

### `ElementInspector(component, story, hierarchy, graph, sim, edits, onEdit, onSelectComponent)`

*Accepts props `component` (`Component`), `story` (optional `Story`), `hierarchy` (`Hierarchy`), `graph` (optional `SpecModelGraph`), `sim` (optional `SimResult`), `edits` (map from text to `Arg`), `onEdit` (function returning nothing), and `onSelectComponent` (function returning nothing).*

- Calls `breadcrumbOf(component, hierarchy)`.
- Calls `linkedRulesFor(component, graph)`.
- Calls `stateEntries(sim?.state)`.
- Sets the uses to the component's uses (falling back to an empty list).
- Sets the file links to `[ ...(component.model ? [component.model.spec] : []), ...(component.design ?? []), …`.
- Renders a "Element inspector" layout, composed of `IconButton`, `FileLink`, `InlineMarkdown`, `CollapsibleSection`, `PropsTable`, iterating over `crumb`, `fileLinks`, `component.diagnostics`, and `fields`.

*Source: [Components.tsx:561–696](../../../../../packages/studio/src/page/Components.tsx#L561-L696)*

### `StoryButtons(stories, activeStory, canChoose, onChoose, className?)`

*Accepts props `stories` (list of `Story`), `activeStory` (optional `Story`), `canChoose` (function returning yes/no flag), `onChoose` (function returning nothing), and optional `className` (text).*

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
- Sets the model to the component's model (falling back to the stage target's model).
- Sets the graph to `graphOf(model.spec)` when the model exists, otherwise nothing (`undefined`).
- Calls `useModelSim(model?.module)`.
- Sets the stage story to the story when the stage target is the component, otherwise `(stageTarget.stories.find((s) => s.name === sto…`.
- Memoizes `stageArgs` when [stageTarget, stageStory, sim?.state, component… changes.
- Helper **`handleAction(prop, actionArgs)`** — Calls `setLastAction(dispatchPreviewAction(prop, actionArgs, sim, step, busy))`.
- Renders a layout, composed of `StoryButtons`, `IconButton`, `ViewportToggle`, `InspectorToggle`, `CompositionStrip`, `LivePreviewStage`.

*Source: [Components.tsx:747–850](../../../../../packages/studio/src/page/Components.tsx#L747-L850)*

### `PrimitiveViewer(component, story, hierarchy, preview, canChooseStory, edits, onChooseStory, onEdit, onSelectComponent)`

*Accepts props `component`, `story`, `hierarchy`, `preview`, `canChooseStory`, `edits`, `onChooseStory`, `onEdit`, and `onSelectComponent`.*

- Tracks UI state `viewport` (initially `"desktop"`).
- Memoizes `stageArgs` when [component, story, edits] changes.
- Sets the parts to `hierarchy.partsOf.get(component.name)` (falling back to an empty list).
- Sets the file links to `[...(component.design ?? []), `${component.source.file}:${component.source.line}`]`.
- Renders a layout, composed of `FileLink`, `ViewportToggle`, `InlineMarkdown`, `LivePreviewStage`, `StoryButtons`, `PropsTable`, iterating over `fileLinks`, `parts`, and `component.diagnostics`.

*Source: [Components.tsx:852–936](../../../../../packages/studio/src/page/Components.tsx#L852-L936)*

### `Components(index)`

The generated catalog's selected preview. @model spec/components.md

*Accepts props `index` (`ComponentIndex`).*

```mermaid
flowchart TD
    s1(["Components"])
    s2["useStudioSelector(() = S.railCollapsed)"]
    s1 --> s2
    s3["useStudioSelector(() = S.selectedComponentId)"]
    s2 --> s3
    s4["useStudioSelector(() = S.theme)"]
    s3 --> s4
    s5["tracks UI state query (initially )"]
    s4 --> s5
    s6["memoizes catalog when [] changes"]
    s5 --> s6
    s7["useMachine(catalog)"]
    s6 --> s7
    s8["usePreviewHost()"]
    s7 --> s8
    s9["memoizes hierarchy when [index] changes"]
    s8 --> s9
    s10["Set component"]
    s9 --> s10
    s11["Set story"]
    s10 --> s11
    s12["Set shown"]
    s11 --> s12
    s13["tracks UI state edited (initially { shown, ar…"]
    s12 --> s13
    s14["Set edits"]
    s13 --> s14
    s15["Set choose(event)"]
    s14 --> s15
    s16["Set catalogLoad (memoized on [index])"]
    s15 --> s16
    s17["Set { key, counts }"]
    s16 --> s17
    s18["on mount/change of [catalog, key, counts]"]
    s17 --> s18
    s19["on mount/change of [catalog, selectedId, inde…"]
    s18 --> s19
    s20["Set selectByName(name)"]
    s19 --> s20
    s21["Filters query.toLowerCase().split(/\s+/) (Boo…"]
    s20 --> s21
    s22["Filters index.components ((c) = { if (words.l…"]
    s21 --> s22
    s23["Set handleEdit(name, value)"]
    s22 --> s23
    s24["Set viewer props"]
    s23 --> s24
    s25["renders a Component switcher layout, composed…"]
    s24 --> s25
```

- Calls `useStudioSelector(() => S.railCollapsed)`.
- Calls `useStudioSelector(() => S.selectedComponentId)`.
- Calls `useStudioSelector(() => S.theme)`.
- Tracks UI state `query` (initially `""`).
- Memoizes `catalog` when [] changes.
- Calls `useMachine(catalog)`.
- Calls `usePreviewHost()`.
- Memoizes `hierarchy` when [index] changes.
- Sets the component to `index.components[selection.component]`.
- Sets the story to `component?.stories[selection.story]`.
- Sets the shown to ``${selection.key} ${selection.component} ${selection.story}``.
- Tracks UI state `edited` (initially `{ shown, args: {} }`).
- Sets the edits to the edited's arguments when the edited's shown is the shown, otherwise an empty object.
- Helper **`choose(event)`:**
  - Calls `setEdited({ shown: "", args: {} })`.
  - When the event is a chooseComponent:
    - Sets the picked to `index.components[event.at]`.
    - If the picked exists, calls `openComponent(picked.id)`.
  - Reads `void send(event)`.
- Helper **`catalogLoad (memoized on [index])`:**
  - Transforms each item of the index's components.
  - Joins `index.components.map((c) => `${c.id}\0${c.stories.map((s) => s.id).join("\x1f")}`)` with "\x1e".
  - Returns `key` and `counts`.
- Sets `{ key, counts }` to the catalog load.
- Within a managed resource scope (on mount/change of [catalog, key, counts]):
  - Reads `void catalog.runPromiseExit(Effect.flatMap(Effect.service(Machine), (m) => m.send({…`.
- Within a managed resource scope (on mount/change of [catalog, selectedId, index, key, selection.key…):
  - Returns if the selected ID is missing or the selection's key is not the key.
  - Finds the position in the index's components whose ID matches `selectedId || c.name === selectedId`.
  - If the at is at least 0 and the at is not the selection's component, reads `void catalog.runPromiseExit(Effect.flatMap(Effect.service(Machine), (m) => m.send({…`.
- Helper **`selectByName(name)`** — Finds the position in the index's components whose name matches `name || c.id === name`, then if the at is at least 0 and `can({ type: "chooseComponent", at })`, calls `choose({ type: "chooseComponent", at })`.
- Filters `query.toLowerCase().split(/\s+/)` to items `Boolean`.
- Filters the index's components to items where `{ if (words.length) { const text = [c.package, c.nam…`.
- Helper **`handleEdit(name, value)`** — Delegates to `setEdited({ shown, args: { ...edits, [name]: value } })`.
- Sets the viewer props to `component ? { component, story, hierarchy, preview, canChooseStory: (at: number) =>…`.
- Renders a "Component switcher" layout, composed of `Icon`, `Input`, `LayoutViewer`, `PrimitiveViewer`, `EmptyState`, iterating over `topComponents`.

*Source: [Components.tsx:939–1067](../../../../../packages/studio/src/page/Components.tsx#L939-L1067)*
