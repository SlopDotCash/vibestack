# StateCanvas.tsx

*Source: [apps/site/src/StateCanvas.tsx](../../../../apps/site/src/StateCanvas.tsx) · TypeScript · rev `6669ea7dd44e`*

## Types & Contracts

- **`NodeBox`** *(interface)* — readonly `id: StateId`, readonly `x: number`, readonly `y: number`, readonly `w: number`, readonly `h: number` · [StateCanvas.tsx:12–18](../../../../apps/site/src/StateCanvas.tsx#L12-L18)
- **`EdgeRoute`** *(interface)* — readonly `id: TransitionId`, readonly `path: string`, readonly `pillX: number`, readonly `pillY: number`, readonly `pillW: number` · [StateCanvas.tsx:20–26](../../../../apps/site/src/StateCanvas.tsx#L20-L26)
- **`StateCanvasProps`** *(interface)* — readonly `spec: SpecRegistry`, readonly `view: StudioProjection`, readonly `onSelectState: (stateId: StateId) => void`, readonly `onTriggerTransition: (transitionId: TransitionId) => void` · [StateCanvas.tsx:250–255](../../../../apps/site/src/StateCanvas.tsx#L250-L255)

## Behavior

### `GraphStateNode(box, stateSpec, isActive, isHighlighted, onSelect)`

*Accepts props `box` (`NodeBox`), `stateSpec` (`StateSpec`), `isActive` (`boolean`), `isHighlighted` (`boolean`), and `onSelect` (`(id: StateId) => void`).*

Calls `Boolean(stateSpec.goal)` (as `isGoal`), sets `frameClass` to `"fill-card stroke-primary"` when `isActive` or `isHighlighted`, otherwise `isGoal ? "fill-card stroke…`, and renders a `<g>` view, iterating over `stateSpec.invariantLines`.

*Source: [StateCanvas.tsx:76–183](../../../../apps/site/src/StateCanvas.tsx#L76-L183)*

### `GraphEdgePill(route, edge, highlighted, enabled, onTrigger)`

*Accepts props `route` (`EdgeRoute`), `edge` (`TransitionSpec`), `highlighted` (`boolean`), `enabled` (`boolean`), and `onTrigger` (`(id: TransitionId) => void`).*

Calls `Boolean(edge.liveness)` (as `isGoalEdge`), sets `pillBg` to `"fill-accent stroke-primary"` when `highlighted`, otherwise `enabled ? isGoalEdge ? "fill-card stro…`, sets `pillText` to `"fill-primary font-semibold"` when `highlighted`, otherwise `enabled ? isGoalEdge ? "fill-ok font-s…`, and renders a `<g>` view.

*Source: [StateCanvas.tsx:185–248](../../../../apps/site/src/StateCanvas.tsx#L185-L248)*

### `StateCanvas(spec, view, onSelectState, onTriggerTransition)`

*Accepts props `spec`, `view`, `onSelectState`, and `onTriggerTransition`.*

Calls `useId().replace(/:/g, "")` (as `uid`), calls `useMemo( () => new Set(view.transitions.filter((item) => item.enabled).map((item) => it…` (as `enabledSet`), and renders a "Initial state" `<svg>` view, composed of `<GraphStateNode>`, `<GraphEdgePill>`, iterating over `EDGE_ROUTES` and `spec.stateOrder`.

*Source: [StateCanvas.tsx:257–384](../../../../apps/site/src/StateCanvas.tsx#L257-L384)*
