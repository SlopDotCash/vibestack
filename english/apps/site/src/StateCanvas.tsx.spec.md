# Module Specification: `StateCanvas.tsx`

- **Source:** `apps/site/src/StateCanvas.tsx` (TypeScript, rev `6669ea7dd44e`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `NodeBox` | readonly `id: StateId`, readonly `x: number`, readonly `y: number`, readonly `w: number`, readonly `h: number` | `StateCanvas.tsx:L12-L18` |
| interface | `EdgeRoute` | readonly `id: TransitionId`, readonly `path: string`, readonly `pillX: number`, readonly `pillY: number`, readonly `pillW: number` | `StateCanvas.tsx:L20-L26` |
| export interface | `StateCanvasProps` | readonly `spec: SpecRegistry`, readonly `view: StudioProjection`, readonly `onSelectState: (stateId: StateId) => void`, readonly `onTriggerTransition: (transitionId: TransitionId) => void` | `StateCanvas.tsx:L250-L255` |

## Behaviors

### `GraphStateNode` (function)

- **Inputs:** `{ box, stateSpec, isActive, isH…: { readonly box: NodeBox; readonly stateSpec: St…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `isGoal`: Calls `Boolean(stateSpec.goal)`.
2. Sets `frameClass` to `isActive || isHighlighted ? "fill-card stroke-primary" : isGoal ? "fill-card stroke…`.
3. Returns `<g role="button" tabIndex={0} aria-label={`State ${stateSpec.label}`} className="cursor-p…`.

<details>
<summary>Details & Provenance (`StateCanvas.tsx:L76-L183`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StateCanvas.tsx:76-183` (offsets `1482..4084`, hash `dc65e8dba23d`)

</details>

### `GraphEdgePill` (function)

- **Inputs:** `{ route, edge, highlighted, ena…: { readonly route: EdgeRoute; readonly edge: Tra…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `isGoalEdge`: Calls `Boolean(edge.liveness)`.
2. Sets `pillBg` to `highlighted ? "fill-accent stroke-primary" : enabled ? isGoalEdge ? "fill-card stro…`.
3. Sets `pillText` to `highlighted ? "fill-primary font-semibold" : enabled ? isGoalEdge ? "fill-ok font-s…`.
4. Returns `<g role="button" tabIndex={0} aria-label={`${edge.label} (${edge.sender})`} className="cu…`.

<details>
<summary>Details & Provenance (`StateCanvas.tsx:L185-L248`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StateCanvas.tsx:185-248` (offsets `4086..5701`, hash `a0be16a76743`)

</details>

### `StateCanvas` (exported function)

- **Inputs:** `{ spec, view, onSelectState, on…: StateCanvasProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `uid`: Calls `useId().replace(/:/g, "")`.
2. Stores as `enabledSet`: Calls `useMemo( () => new Set(view.transitions.filter((item) => item.enabled).map((item) => it…`.
3. Returns `<svg viewBox="0 0 800 314" role="group" aria-label={`${spec.stateType} state graph`} clas…`.

<details>
<summary>Details & Provenance (`StateCanvas.tsx:L257-L384`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StateCanvas.tsx:257-384` (offsets `5932..9705`, hash `8a31f8cec596`)

</details>
