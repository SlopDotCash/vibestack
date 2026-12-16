# SplitView.tsx

*Source: [packages/studio/src/page/SplitView.tsx](../../../../../packages/studio/src/page/SplitView.tsx) · TypeScript · rev `d35bf8b546d8`*

## Behavior

### `pickLayoutRoot(spec, index, hierarchy)`

*Takes `spec` (optional `Working`), `index` (`ComponentIndex`), and `hierarchy` (`Hierarchy`); returns optional `Component`.*

```mermaid
flowchart TD
    s1(["pickLayoutRoot"])
    s2["Set isRoot(c)"]
    s1 --> s2
    s3{"the spec exists?"}
    s2 --> s3
    s4["Finds the matching item in index.components…"]
    s3 -- "Yes" --> s4
    s5(["Return index.components.find((c) = isRoot(…"])
    s3 --> s5
```

- Helper **`isRoot(c)`** — Returns whether the c's part is missing and the hierarchy's parent of does not contain the c's name.
- When the spec exists:
  - Finds the entry in the index's components where its model spec is the spec's file and `c` is a root and `Boolean(…`.
  - Returns the exact root with children if the exact root with children exists.
  - Finds the entry in the index's components where its model spec is the spec's file and `c` is a root.
  - Returns the exact root if the exact root exists.
  - Finds the entry in the index's components where its model spec is the spec's file.
  - Returns the exact any if the exact any exists.
- Returns `index.components.find((c) => isRoot(c) && Boolean(c.children?.length) && Boolean(c.model)…`.

*Source: [SplitView.tsx:15–29](../../../../../packages/studio/src/page/SplitView.tsx#L15-L29)*

### `SplitView(spec, graph, index)`

*Accepts props `spec` (optional `Working`), `graph` (optional `SpecModelGraph`), and `index` (optional `ComponentIndex`).*

```mermaid
flowchart TD
    s1(["SplitView"])
    s2["usePreviewHost()"]
    s1 --> s2
    s3["memoizes hierarchy when [index] changes"]
    s2 --> s3
    s4["memoizes layoutRoot when [spec, index, hierar…"]
    s3 --> s4
    s5["memoizes descendants when [layoutRoot, hierar…"]
    s4 --> s5
    s6["memoizes defaultInspected when [descendants, …"]
    s5 --> s6
    s7["tracks UI state selectedByRoot (initially und…"]
    s6 --> s7
    s8["tracks UI state presetByRoot (initially undef…"]
    s7 --> s8
    s9["tracks UI state inspect (initially true)"]
    s8 --> s9
    s10["tracks UI state selectedNode (initially undef…"]
    s9 --> s10
    s11["tracks UI state selectedEdge (initially undef…"]
    s10 --> s11
    s12["tracks UI state lastAction (initially undefin…"]
    s11 --> s12
    s13["Set inspected name"]
    s12 --> s13
    s14["Set inspected"]
    s13 --> s14
    s15["Set activeGraph (memoized on [graph, layoutRo…"]
    s14 --> s15
    s16["Set active module"]
    s15 --> s16
    s17["useModelSim(activeModule)"]
    s16 --> s17
    s18["Set preset index"]
    s17 --> s18
    s19["Set active story"]
    s18 --> s19
    s20["memoizes stageArgs when [layoutRoot, activeSt…"]
    s19 --> s20
    s21["Set highlightTransitions (memoized on [inspec…"]
    s20 --> s21
    s22{"the index is missing or the hierarchy is mi…?"}
    s21 --> s22
    s23["renders a layout, composed of EmptyState"]
    s22 -- "Yes" --> s23
    s24["Set handleSelectComponent(name)"]
    s22 --> s24
    s25["Set handleAction(prop, actionArgs)"]
    s24 --> s25
```

- Calls `usePreviewHost()`.
- Memoizes `hierarchy` when [index] changes.
- Memoizes `layoutRoot` when [spec, index, hierarchy] changes.
- Memoizes `descendants` when [layoutRoot, hierarchy] changes.
- Memoizes `defaultInspected` when [descendants, layoutRoot] changes.
- Tracks UI state `selectedByRoot` (initially `undefined`).
- Tracks UI state `presetByRoot` (initially `undefined`).
- Tracks UI state `inspect` (initially `true`).
- Tracks UI state `selectedNode` (initially `undefined`).
- Tracks UI state `selectedEdge` (initially `undefined`).
- Tracks UI state `lastAction` (initially `undefined`).
- Sets the inspected name to the selected by root's name when the layout root exists and the selected by root's root ID is the layout root's ID, otherwise `defa…`.
- Sets the inspected to whether the inspected name exists and `hierarchy?.byName.get(inspectedName)` (falling back to the layout root).
- Helper **`activeGraph (memoized on [graph, layoutRoot])`** — Returns the graph if the graph exists and the graph's nodes is non-empty, then returns `graphOf(layoutRoot.model.spec)` (falling back to the graph) when `layoutRoot?.model`, otherwise returns the graph.
- Sets the active module to `activeGraph?.module` (falling back to `layoutRoot?.model?.module`).
- Calls `useModelSim(activeModule)`.
- Sets the preset index to the preset by root's at when the layout root exists and the preset by root's root ID is the layout root's ID, otherwise 0.
- Sets the active story to `layoutRoot?.stories[presetIndex]` (falling back to `layoutRoot?.stories[0]`).
- Memoizes `stageArgs` when [layoutRoot, activeStory, sim?.state] changes.
- Helper **`highlightTransitions (memoized on [inspected, layoutRoot, descendants])`:**
  - Returns an empty list if the inspected is missing.
  - Returns the inspected's uses if `inspected.uses?.length`.
  - Returns `[...new Set(descendants.flatMap((c) => c.uses ?? []))]` when the inspected is the layout root, otherwise returns an empty list.
- If the index is missing or the hierarchy is missing or the layout root is missing or the inspected is missing, renders a layout, composed of `EmptyState`.
- Helper **`handleSelectComponent(name)`** — If the hierarchy's by name already contains the name, calls `setSelectedByRoot({ rootId: layoutRoot.id, name })`.
- Helper **`handleAction(prop, actionArgs)`** — Calls `setLastAction(dispatchPreviewAction(prop, actionArgs, sim, step, busy))`.
- Sets the bridge label to ``gen/${activeModule}.ts · ${inspected.name}`` when the active module exists, otherwise the inspected's name.
- Renders a "Layout preview pane" layout, composed of `IconButton`, `CompositionStrip`, `LivePreviewStage`, `StateGraphCanvas`, `EmptyState`, `SimStateBar`, iterating over `layoutRoot.stories`.

*Source: [SplitView.tsx:31–225](../../../../../packages/studio/src/page/SplitView.tsx#L31-L225)*
