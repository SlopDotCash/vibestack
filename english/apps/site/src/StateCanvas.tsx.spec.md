# StateCanvas.tsx

*Source: [apps/site/src/StateCanvas.tsx](../../../../apps/site/src/StateCanvas.tsx) · TypeScript · rev `6669ea7dd44e`*

## Types & Contracts

- **`NodeBox`** *(interface)* — readonly `id: StateId`, readonly `x: number`, readonly `y: number`, readonly `w: number`, readonly `h: number` · [StateCanvas.tsx:12–18](../../../../apps/site/src/StateCanvas.tsx#L12-L18)
- **`EdgeRoute`** *(interface)* — readonly `id: TransitionId`, readonly `path: string`, readonly `pillX: number`, readonly `pillY: number`, readonly `pillW: number` · [StateCanvas.tsx:20–26](../../../../apps/site/src/StateCanvas.tsx#L20-L26)
- **`StateCanvasProps`** *(interface)* — readonly `spec: SpecRegistry`, readonly `view: StudioProjection`, readonly `onSelectState: (stateId: StateId) => void`, readonly `onTriggerTransition: (transitionId: TransitionId) => void` · [StateCanvas.tsx:250–255](../../../../apps/site/src/StateCanvas.tsx#L250-L255)

## Behavior

### `GraphStateNode({ box, stateSpec, isActive, isH…)`

*Takes `{ box, stateSpec, isActive, isH…: { readonly box: NodeBox; readonly stateSpec: St…`.*

Calls `Boolean(stateSpec.goal)` (as `isGoal`), computes `frameClass` as `isActive || isHighlighted ? "fill-card stroke-primary" : isGoal ? "fill-card stroke…`, and returns `<g role="button" tabIndex={0} aria-label={`State ${stateSpec.label}`} className="cursor-p…`.

*Source: [StateCanvas.tsx:76–183](../../../../apps/site/src/StateCanvas.tsx#L76-L183)*

### `GraphEdgePill({ route, edge, highlighted, ena…)`

*Takes `{ route, edge, highlighted, ena…: { readonly route: EdgeRoute; readonly edge: Tra…`.*

Calls `Boolean(edge.liveness)` (as `isGoalEdge`), computes `pillBg` as `highlighted ? "fill-accent stroke-primary" : enabled ? isGoalEdge ? "fill-card stro…`, computes `pillText` as `highlighted ? "fill-primary font-semibold" : enabled ? isGoalEdge ? "fill-ok font-s…`, and returns `<g role="button" tabIndex={0} aria-label={`${edge.label} (${edge.sender})`} className="cu…`.

*Source: [StateCanvas.tsx:185–248](../../../../apps/site/src/StateCanvas.tsx#L185-L248)*

### `StateCanvas({ spec, view, onSelectState, on…)`

*Takes `{ spec, view, onSelectState, on…: StateCanvasProps`.*

Calls `useId().replace(/:/g, "")` (as `uid`), calls `useMemo( () => new Set(view.transitions.filter((item) => item.enabled).map((item) => it…` (as `enabledSet`), and returns `<svg viewBox="0 0 800 314" role="group" aria-label={`${spec.stateType} state graph`} clas…`.

*Source: [StateCanvas.tsx:257–384](../../../../apps/site/src/StateCanvas.tsx#L257-L384)*
