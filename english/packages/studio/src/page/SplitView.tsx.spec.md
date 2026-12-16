# SplitView.tsx

*Source: [packages/studio/src/page/SplitView.tsx](../../../../../packages/studio/src/page/SplitView.tsx) · TypeScript · rev `d35bf8b546d8`*

## Behavior

### `pickLayoutRoot(spec, index, hierarchy)`

*Takes `spec: Working | undefined`, `index: ComponentIndex`, `hierarchy: Hierarchy`; returns `Component | undefined`.*

- Computes `isRoot` as `(c: Component) => !c.part && !hierarchy.parentOf.has(c.name)`.
- **If** `spec`:
  - Calls `index.components.find((c) => c.model?.spec === spec.file && isRoot(c) && Boolean(c.chil…` (as `exactRootWithChildren`).
  - Returns `exactRootWithChildren` if `exactRootWithChildren`.
  - Calls `index.components.find((c) => c.model?.spec === spec.file && isRoot(c))` (as `exactRoot`).
  - Returns `exactRoot` if `exactRoot`.
  - Calls `index.components.find((c) => c.model?.spec === spec.file)` (as `exactAny`).
  - Returns `exactAny` if `exactAny`.
- Returns `index.components.find((c) => isRoot(c) && Boolean(c.children?.length) && Boolean(c.model)…`.

*Source: [SplitView.tsx:15–29](../../../../../packages/studio/src/page/SplitView.tsx#L15-L29)*

### `SplitView({ spec, graph, index, })`

*Takes `{ spec, graph, index, }: { spec: Working | undefined; graph: SpecModelGr…`.*

- Calls `usePreviewHost()` (as `preview`).
- Calls `useMemo(() => (index ? buildHierarchy(index) : undefined), [index])` (as `hierarchy`).
- Calls `useMemo( () => (index && hierarchy ? pickLayoutRoot(spec, index, hierarchy) : undefined…` (as `layoutRoot`).
- Calls `useMemo( () => (layoutRoot && hierarchy ? descendantsOf(layoutRoot, hierarchy) : []), […` (as `descendants`).
- Calls `useMemo( () => descendants.find((c) => Boolean(c.uses?.length)) ?? layoutRoot, [descend…` (as `defaultInspected`).
- Calls `useState<{ rootId: string; name: string }>()` (as `[selectedByRoot, setSelectedByRoot]`).
- Calls `useState<{ rootId: string; at: number }>()` (as `[presetByRoot, setPresetByRoot]`).
- Calls `useState(true)` (as `[inspect, setInspect]`).
- Calls `useState<string>()` (as `[selectedNode, setSelectedNode]`).
- Calls `useState<string>()` (as `[selectedEdge, setSelectedEdge]`).
- Calls `useState<string>()` (as `[lastAction, setLastAction]`).
- Computes `inspectedName` as `layoutRoot && selectedByRoot?.rootId === layoutRoot.id ? selectedByRoot.name : defa…`.
- Computes `inspected` as `(inspectedName && hierarchy?.byName.get(inspectedName)) ?? layoutRoot`.
- Calls `useMemo(() => { if (graph && graph.nodes.length > 0) return graph; if (layoutRoot?.mode…` (as `activeGraph`).
- Computes `activeModule` as `activeGraph?.module ?? layoutRoot?.model?.module`.
- Calls `useModelSim(activeModule)` (as `{ sim, busy, step, reset }`).
- Computes `presetIndex` as `layoutRoot && presetByRoot?.rootId === layoutRoot.id ? presetByRoot.at : 0`.
- Computes `activeStory` as `layoutRoot?.stories[presetIndex] ?? layoutRoot?.stories[0]`.
- Calls `useMemo( () => (layoutRoot ? buildStageArgs(layoutRoot, activeStory, sim?.state) : {}),…` (as `stageArgs`).
- Calls `useMemo(() => { if (!inspected) return []; if (inspected.uses?.length) return inspected…` (as `highlightTransitions`).
- Returns `<div className="flex h-full items-center justify-center p-8"> <EmptyState title="No layou…` if `index` is missing or false or `hierarchy` is missing or false or `layoutRoot` is missing or false or `inspected` is missing or false.
- Computes `handleSelectComponent` as `(name: string) => { if (hierarchy.byName.has(name)) { setSelectedByRoot({ rootId: l…`.
- Computes `handleAction` as `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
- Computes `bridgeLabel` as `activeModule ? `gen/${activeModule}.ts · ${inspected.name}` : inspected.name`.
- Returns `<div className="flex h-full min-h-0 flex-col overflow-hidden"> <div className="grid min-h…`.

*Source: [SplitView.tsx:31–225](../../../../../packages/studio/src/page/SplitView.tsx#L31-L225)*
