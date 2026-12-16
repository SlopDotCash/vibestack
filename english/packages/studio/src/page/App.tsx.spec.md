# App.tsx

*Source: [packages/studio/src/page/App.tsx](../../../../../packages/studio/src/page/App.tsx) · TypeScript · rev `a8d9aea3e64c`*

## Types & Contracts

- **`ChunkErrorBoundary`** *(class)* — extends Component<{ children: ReactNode }, { failed: boolean }> · [App.tsx:18–33](../../../../../packages/studio/src/page/App.tsx#L18-L33)

## Behavior

### `Components`

Calls `lazy(() => import("./Components.tsx").then((m) => ({ default: m.Components })))`.

*Source: [App.tsx:12](../../../../../packages/studio/src/page/App.tsx#L12)*

### `StateGraph`

Calls `lazy(() => import("./StateGraph.tsx").then((m) => ({ default: m.StateGraph })))`.

*Source: [App.tsx:13](../../../../../packages/studio/src/page/App.tsx#L13)*

### `SplitView`

Calls `lazy(() => import("./SplitView.tsx").then((m) => ({ default: m.SplitView })))`.

*Source: [App.tsx:14](../../../../../packages/studio/src/page/App.tsx#L14)*

### `Prototypes`

Calls `lazy(() => import("./Prototypes.tsx").then((m) => ({ default: m.Prototypes })))`.

*Source: [App.tsx:15](../../../../../packages/studio/src/page/App.tsx#L15)*

### `BuildOverlays`

Calls `lazy(() => import("./Build.tsx").then((m) => ({ default: m.BuildOverlays })))`.

*Source: [App.tsx:16](../../../../../packages/studio/src/page/App.tsx#L16)*

### `ChunkErrorBoundary.getDerivedStateFromError()`

*Returns `{ failed: boolean; }`.*

Returns `{ failed: true }`.

*Source: [App.tsx:20](../../../../../packages/studio/src/page/App.tsx#L20)*

### `ChunkErrorBoundary.render()`

Returns the this's props children if the this's state failed is missing, then renders a layout, composed of `Alert`, `Button`.

*Source: [App.tsx:21–32](../../../../../packages/studio/src/page/App.tsx#L21-L32)*

### `ViewFallback()`

Renders a layout, composed of `Skeleton`.

*Source: [App.tsx:35–40](../../../../../packages/studio/src/page/App.tsx#L35-L40)*

### `ToastBar()`

Calls `useStudioSelector(() => S.toast)`, then renders a layout, with conditional content.

*Source: [App.tsx:42–52](../../../../../packages/studio/src/page/App.tsx#L42-L52)*

### `App()`

- Calls `useStudio()`.
- Tracks UI state `publishing` (initially `false`).
- Tracks UI state `discarding` (initially `false`).
- Sets the open publish to `() => { if (!S.publishing && can({ type: "publish", changes: 0 })) setPublishing(tr…`.
- Sets the has overlay to whether `S.drawer` or `S.cmdOpen` or the publishing exists or the discarding exists or `S.reviewOpen` or `S.overwrite.le…`.
- Calls `useEffect(() => { const disconnect = connect(); const keys = (e: KeyboardEvent) => { co…`.
- Calls `current()`.
- Sets the graph to `graphOf(spec.file)` when the spec exists, otherwise nothing (`undefined`).
- Renders a UI section, composed of `TopBar`, `Rail`, `Alert`, `ChunkErrorBoundary`, `Suspense`, `Prototypes`.

*Source: [App.tsx:54–143](../../../../../packages/studio/src/page/App.tsx#L54-L143)*
