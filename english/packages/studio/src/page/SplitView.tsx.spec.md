# SplitView.tsx

*Source: [packages/studio/src/page/SplitView.tsx](../../../../../packages/studio/src/page/SplitView.tsx) · TypeScript · rev `d35bf8b546d8`*

## Behavior

### `pickLayoutRoot(spec, index, hierarchy)`

*Takes `spec` (`Working | undefined`), `index` (`ComponentIndex`), and `hierarchy` (`Hierarchy`); returns `Component | undefined`.*

- Sets the is root to `(c: Component) => !c.part && !hierarchy.parentOf.has(c.name)`.
- When the spec exists:
  - Finds the entry in the index's components where its model spec is the spec's file and `isRoot(c)` and `Boolean(…`.
  - Returns the exact root with children if the exact root with children exists.
  - Finds the entry in the index's components where its model spec is the spec's file and `isRoot(c)`.
  - Returns the exact root if the exact root exists.
  - Finds the entry in the index's components where its model spec is the spec's file.
  - Returns the exact any if the exact any exists.
- Returns `index.components.find((c) => isRoot(c) && Boolean(c.children?.length) && Boolean(c.model)…`.

*Source: [SplitView.tsx:15–29](../../../../../packages/studio/src/page/SplitView.tsx#L15-L29)*

### `SplitView(spec, graph, index)`

*Accepts props `spec` (`Working | undefined`), `graph` (`SpecModelGraph | undefined`), and `index` (`ComponentIndex | undefined`).*

- Calls `usePreviewHost()`.
- Calls `useMemo(() => (index ? buildHierarchy(index) : undefined), [index])`.
- Calls `useMemo( () => (index && hierarchy ? pickLayoutRoot(spec, index, hierarchy) : undefined…`.
- Calls `useMemo( () => (layoutRoot && hierarchy ? descendantsOf(layoutRoot, hierarchy) : []), […`.
- Calls `useMemo( () => descendants.find((c) => Boolean(c.uses?.length)) ?? layoutRoot, [descend…`.
- Tracks UI state `selectedByRoot` (initially `undefined`).
- Tracks UI state `presetByRoot` (initially `undefined`).
- Tracks UI state `inspect` (initially `true`).
- Tracks UI state `selectedNode` (initially `undefined`).
- Tracks UI state `selectedEdge` (initially `undefined`).
- Tracks UI state `lastAction` (initially `undefined`).
- Sets the inspected name to the selected by root's name when the layout root exists and the selected by root's root ID is the layout root's ID, otherwise `defa…`.
- Sets the inspected to whether `(inspectedName && hierarchy?.byName.get(inspectedName)) ?? layoutRoot`.
- Calls `useMemo(() => { if (graph && graph.nodes.length > 0) return graph; if (layoutRoot?.mode…`.
- Sets the active module to `activeGraph?.module ?? layoutRoot?.model?.module`.
- Calls `useModelSim(activeModule)`.
- Sets the preset index to the preset by root's at when the layout root exists and the preset by root's root ID is the layout root's ID, otherwise 0.
- Sets the active story to `layoutRoot?.stories[presetIndex] ?? layoutRoot?.stories[0]`.
- Calls `useMemo( () => (layoutRoot ? buildStageArgs(layoutRoot, activeStory, sim?.state) : {}),…`.
- Calls `useMemo(() => { if (!inspected) return []; if (inspected.uses?.length) return inspected…`.
- If the index is missing or the hierarchy is missing or the layout root is missing or the inspected is missing, renders a layout, composed of `EmptyState`.
- Sets the handle select component to `(name: string) => { if (hierarchy.byName.has(name)) { setSelectedByRoot({ rootId: l…`.
- Sets the handle action to `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
- Sets the bridge label to ``gen/${activeModule}.ts · ${inspected.name}`` when the active module exists, otherwise the inspected's name.
- Renders a "Layout preview pane" layout, composed of `IconButton`, `CompositionStrip`, `LivePreviewStage`, `StateGraphCanvas`, `EmptyState`, `SimStateBar`, iterating over `layoutRoot.stories`.

*Source: [SplitView.tsx:31–225](../../../../../packages/studio/src/page/SplitView.tsx#L31-L225)*
