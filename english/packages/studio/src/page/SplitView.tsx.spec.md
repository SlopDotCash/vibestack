# Module Specification: `SplitView.tsx`

- **Source:** `packages/studio/src/page/SplitView.tsx` (TypeScript, rev `d35bf8b546d8`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `pickLayoutRoot` (function)

- **Inputs:** `spec: Working | undefined`, `index: ComponentIndex`, `hierarchy: Hierarchy`
- **Contract (declared/inferred):** Returns `Component | undefined`

**Execution sequence:**
1. Sets `isRoot` to `(c: Component) => !c.part && !hierarchy.parentOf.has(c.name)`.
2. **If** `spec`:
   1. Stores as `exactRootWithChildren`: Calls `index.components.find((c) => c.model?.spec === spec.file && isRoot(c) && Boolean(c.chil…`.
   2. **If** `exactRootWithChildren`:
      1. Returns `exactRootWithChildren`.
   3. Stores as `exactRoot`: Calls `index.components.find((c) => c.model?.spec === spec.file && isRoot(c))`.
   4. **If** `exactRoot`:
      1. Returns `exactRoot`.
   5. Stores as `exactAny`: Calls `index.components.find((c) => c.model?.spec === spec.file)`.
   6. **If** `exactAny`:
      1. Returns `exactAny`.
3. Returns `index.components.find((c) => isRoot(c) && Boolean(c.children?.length) && Boolean(c.model)…`.

<details>
<summary>Details & Provenance (`SplitView.tsx:L15-L29`, status: explained)</summary>

- Raw return type: `Component | undefined`
- Source span: `packages/studio/src/page/SplitView.tsx:15-29` (offsets `780..1707`, hash `47f855ac8704`)

</details>

### `SplitView` (exported function)

- **Inputs:** `{ spec, graph, index, }: { spec: Working | undefined; graph: SpecModelGr…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `preview`: Calls `usePreviewHost()`.
2. Stores as `hierarchy`: Calls `useMemo(() => (index ? buildHierarchy(index) : undefined), [index])`.
3. Stores as `layoutRoot`: Calls `useMemo( () => (index && hierarchy ? pickLayoutRoot(spec, index, hierarchy) : undefined…`.
4. Stores as `descendants`: Calls `useMemo( () => (layoutRoot && hierarchy ? descendantsOf(layoutRoot, hierarchy) : []), […`.
5. Stores as `defaultInspected`: Calls `useMemo( () => descendants.find((c) => Boolean(c.uses?.length)) ?? layoutRoot, [descend…`.
6. Stores as `[selectedByRoot, setSelectedByRoot]`: Calls `useState<{ rootId: string; name: string }>()`.
7. Stores as `[presetByRoot, setPresetByRoot]`: Calls `useState<{ rootId: string; at: number }>()`.
8. Stores as `[inspect, setInspect]`: Calls `useState(true)`.
9. Stores as `[selectedNode, setSelectedNode]`: Calls `useState<string>()`.
10. Stores as `[selectedEdge, setSelectedEdge]`: Calls `useState<string>()`.
11. Stores as `[lastAction, setLastAction]`: Calls `useState<string>()`.
12. Sets `inspectedName` to `layoutRoot && selectedByRoot?.rootId === layoutRoot.id ? selectedByRoot.name : defa…`.
13. Sets `inspected` to `(inspectedName && hierarchy?.byName.get(inspectedName)) ?? layoutRoot`.
14. Stores as `activeGraph`: Calls `useMemo(() => { if (graph && graph.nodes.length > 0) return graph; if (layoutRoot?.mode…`.
15. Sets `activeModule` to `activeGraph?.module ?? layoutRoot?.model?.module`.
16. Stores as `{ sim, busy, step, reset }`: Calls `useModelSim(activeModule)`.
17. Sets `presetIndex` to `layoutRoot && presetByRoot?.rootId === layoutRoot.id ? presetByRoot.at : 0`.
18. Sets `activeStory` to `layoutRoot?.stories[presetIndex] ?? layoutRoot?.stories[0]`.
19. Stores as `stageArgs`: Calls `useMemo( () => (layoutRoot ? buildStageArgs(layoutRoot, activeStory, sim?.state) : {}),…`.
20. Stores as `highlightTransitions`: Calls `useMemo(() => { if (!inspected) return []; if (inspected.uses?.length) return inspected…`.
21. **If** `!index || !hierarchy || !layoutRoot || !inspected`:
   1. Returns `<div className="flex h-full items-center justify-center p-8"> <EmptyState title="No layou…`.
22. Sets `handleSelectComponent` to `(name: string) => { if (hierarchy.byName.has(name)) { setSelectedByRoot({ rootId: l…`.
23. Sets `handleAction` to `(prop: string, actionArgs: unknown[]) => { setLastAction(dispatchPreviewAction(prop…`.
24. Sets `bridgeLabel` to `activeModule ? `gen/${activeModule}.ts · ${inspected.name}` : inspected.name`.
25. Returns `<div className="flex h-full min-h-0 flex-col overflow-hidden"> <div className="grid min-h…`.

<details>
<summary>Details & Provenance (`SplitView.tsx:L31-L225`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/SplitView.tsx:31-225` (offsets `1709..9597`, hash `f8ff8358f4a0`)

</details>
