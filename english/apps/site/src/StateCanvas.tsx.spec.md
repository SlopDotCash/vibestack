# StateCanvas.tsx

*Source: [apps/site/src/StateCanvas.tsx](../../../../apps/site/src/StateCanvas.tsx) · TypeScript · rev `6669ea7dd44e`*

## Overview

```mermaid
flowchart LR
    StateCanvas["StateCanvas"]
    EDGE_ROUTES["EDGE_ROUTES"]
    GraphStateNode["GraphStateNode"]
    GraphEdgePill["GraphEdgePill"]
    StateCanvas --> EDGE_ROUTES
    StateCanvas --> GraphStateNode
    StateCanvas --> GraphEdgePill
```

## Data Shapes & Contracts

### `NodeBox` *(Data Shape)* · [StateCanvas.tsx:12–18](../../../../apps/site/src/StateCanvas.tsx#L12-L18)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `StateId` | required, read-only |
| **x** | number | required, read-only |
| **y** | number | required, read-only |
| **w** | number | required, read-only |
| **h** | number | required, read-only |

### `EdgeRoute` *(Data Shape)* · [StateCanvas.tsx:20–26](../../../../apps/site/src/StateCanvas.tsx#L20-L26)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `TransitionId` | required, read-only |
| **path** | text | required, read-only |
| **pillX** | number | required, read-only |
| **pillY** | number | required, read-only |
| **pillW** | number | required, read-only |

### `StateCanvasProps` *(Data Shape)* · [StateCanvas.tsx:250–255](../../../../apps/site/src/StateCanvas.tsx#L250-L255)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **spec** | `SpecRegistry` | required, read-only |
| **view** | `StudioProjection` | required, read-only |
| **onSelectState** | function returning nothing | required, read-only |
| **onTriggerTransition** | function returning nothing | required, read-only |

## Behavior

### `NODE_POSITIONS`

| Key | Value |
| :--- | :--- |
| `Draft` | { id: "Draft", x: 54, y: 74, w: NODE_W, h: NODE_H } |
| `Pending` | { id: "Pending", x: 322, y: 74, w: NODE_W, h: NODE_H } |
| `OnHold` | { id: "OnHold", x: 322, y: 216, w: NODE_W, h: NODE_H } |
| `Paid` | { id: "Paid", x: 590, y: 74, w: NODE_W, h: NODE_H } |

*Source: [StateCanvas.tsx:31–36](../../../../apps/site/src/StateCanvas.tsx#L31-L36)*

### `EDGE_ROUTES`

| ID | path | pill x | pill y | pill w |
| :--- | :--- | :--- | :--- | :--- |
| "addItem" | "M 102,71 C 102,18 162,18 162,68" | 132 | 28 | 94 |
| "submit" | "M 210,111 L 315,111" | 263 | 111 | 76 |
| "pay" | "M 478,111 L 583,111" | 531 | 111 | 72 |
| "hold" | "M 366,148 C 344,174 344,190 366,210" | 306 | 182 | 74 |
| "release" | "M 434,216 C 456,190 456,174 434,154" | 494 | 182 | 82 |

*Source: [StateCanvas.tsx:38–74](../../../../apps/site/src/StateCanvas.tsx#L38-L74)*

### `GraphStateNode(box, stateSpec, isActive, isHighlighted, onSelect)`

*Accepts props `box` (`NodeBox`), `stateSpec` (`StateSpec`), `isActive` (yes/no flag), `isHighlighted` (yes/no flag), and `onSelect` (function returning nothing).*

Calls `Boolean(stateSpec.goal)`, sets the frame class to "fill-card stroke-primary" when the is active exists or the is highlighted exists, otherwise `isGoal ? "fill-card stroke…`, and renders a layout, iterating over `stateSpec.invariantLines`.

*Source: [StateCanvas.tsx:76–183](../../../../apps/site/src/StateCanvas.tsx#L76-L183)*

### `GraphEdgePill(route, edge, highlighted, enabled, onTrigger)`

*Accepts props `route` (`EdgeRoute`), `edge` (`TransitionSpec`), `highlighted` (yes/no flag), `enabled` (yes/no flag), and `onTrigger` (function returning nothing).*

Calls `Boolean(edge.liveness)`, sets the pill bg to "fill-accent stroke-primary" when the highlighted exists, otherwise `enabled ? isGoalEdge ? "fill-card stro…`, sets the pill text to "fill-primary font-semibold" when the highlighted exists, otherwise `enabled ? isGoalEdge ? "fill-ok font-s…`, and renders a layout.

*Source: [StateCanvas.tsx:185–248](../../../../apps/site/src/StateCanvas.tsx#L185-L248)*

### `StateCanvas(spec, view, onSelectState, onTriggerTransition)`

*Accepts props `spec`, `view`, `onSelectState`, and `onTriggerTransition`.*

Calls `useId().replace(/:/g, "")`, memoizes `enabledSet` when [view.transitions] changes, and renders a "Initial state" layout, composed of `GraphStateNode`, `GraphEdgePill`, iterating over `EDGE_ROUTES` and `spec.stateOrder`.

*Source: [StateCanvas.tsx:257–384](../../../../apps/site/src/StateCanvas.tsx#L257-L384)*
