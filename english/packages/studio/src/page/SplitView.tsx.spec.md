# SplitView.tsx

*Source: [packages/studio/src/page/SplitView.tsx](../../../../../packages/studio/src/page/SplitView.tsx) · TypeScript · rev `d35bf8b546d8`*

## Behavior

### `pickLayoutRoot(spec, index, hierarchy)`

*Takes `spec` (`Working | undefined`), `index` (`ComponentIndex`), and `hierarchy` (`Hierarchy`); returns `Component | undefined`.*

- Sets `isRoot` to `(c: Component) => !c.part && !hierarchy.parentOf.has(c.name)`.
- **If** `spec`:
  - Finds the matching item in `index.components` ((c) => c.model?.spec === spec.file && isRoot(c) && Boolean(…) (as `exactRootWithChildren`).
  - Returns `exactRootWithChildren` if `exactRootWithChildren`.
  - Finds the matching item in `index.components` ((c) => c.model?.spec === spec.file && isRoot(c)) (as `exactRoot`).
  - Returns `exactRoot` if `exactRoot`.
  - Finds the matching item in `index.components` ((c) => c.model?.spec === spec.file) (as `exactAny`).
  - Returns `exactAny` if `exactAny`.
- Returns `index.components.find((c) => isRoot(c) && Boolean(c.children?.length) && Boolean(c.model)…`.

*Source: [SplitView.tsx:15–29](../../../../../packages/studio/src/page/SplitView.tsx#L15-L29)*

### `SplitView(spec, graph, index)`

*Accepts props `spec` (`Working | undefined`), `graph` (`SpecModelGraph | undefined`), and `index` (`ComponentIndex | undefined`).*

- Calls `usePreviewHost()` (as `preview`).
- Calls `useMemo(() => (index ? buildHierarchy(index) : undefined), [index])` (as `hierarchy`).
- Calls `useMemo( () => (index && hierarchy ? pickLayoutRoot(spec, index, hierarchy) : undefined…` (as `layoutRoot`).
- Calls `useMemo( () => (layoutRoot && hierarchy ? descendantsOf(layoutRoot, hierarchy) : []), […` (as `descendants`).
- Calls `useMemo( () => descendants.find((c) => Boolean(c.uses?.length)) ?? layoutRoot, [descend…` (as `defaultInspected`).
- Tracks UI state `selectedByRoot` (initially `undefined`).
- Tracks UI state `presetByRoot` (initially `undefined`).
- Tracks UI state `inspect` (initially `true`).
- Tracks UI state `selectedNode` (initially `undefined`).
- Tracks UI state `selectedEdge` (initially `undefined`).
- Tracks UI state `lastAction` (initially `undefined`).
- Sets `inspectedName` to `selectedByRoot.name` when `layoutRoot` and `selectedByRoot?.rootId` is `layoutRoot.id`, otherwise `defa…`.
- Sets `inspected` to `(inspectedName && hierarchy?.byName.get(inspectedName)) ?? layoutRoot`.
- Calls `useMemo(() => { if (graph && graph.nodes.length > 0) return graph; if (layoutRoot?.mode…` (as `activeGraph`).
- Sets `activeModule` to `activeGraph?.module ?? layoutRoot?.model?.module`.
- Calls `useModelSim(activeModule)` (as `{ sim, busy, step, reset }`).
- Sets `presetIndex` to `presetByRoot.at` when `layoutRoot` and `presetByRoot?.rootId` is `layoutRoot.id`, otherwise `0`.
- Sets `activeStory` to `layoutRoot?.stories[presetIndex] ?? layoutRoot?.stories[0]`.
- Calls `useMemo( () => (layoutRoot ? buildStageArgs(layoutRoot, activeStory, sim?.state) : {}),…` (as `stageArgs`).
- Calls `useMemo(() => { if (!inspected) return []; if (inspected.uses?.length) return inspected…` (as `highlightTransitions`).
- If `index` is missing or false or `hierarchy` is missing or false or `layoutRoot` is missing or false or `inspected` is missing or false, renders a `<div>` view, composed of `<EmptyState>`.
- Sets `handleSelectComponent` to `(name: string) => { if (hierarchy.byName.has(name)) { setSelectedByRoot({ rootId: l…`.
- Sets `handleAction` to `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
- Sets `bridgeLabel` to ``gen/${activeModule}.ts · ${inspected.name}`` when `activeModule`, otherwise `inspected.name`.
- Renders a "Layout preview pane" `<div>` view, composed of `<IconButton>`, `<CompositionStrip>`, `<LivePreviewStage>`, `<StateGraphCanvas>`, `<EmptyState>`, `<SimStateBar>`, iterating over `layoutRoot.stories`.

*Source: [SplitView.tsx:31–225](../../../../../packages/studio/src/page/SplitView.tsx#L31-L225)*
