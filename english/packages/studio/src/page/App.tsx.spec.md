# App.tsx

*Source: [packages/studio/src/page/App.tsx](../../../../../packages/studio/src/page/App.tsx) · TypeScript · rev `a8d9aea3e64c`*

## Types & Contracts

- **`ChunkErrorBoundary`** *(class)* — extends Component<{ children: ReactNode }, { failed: boolean }> · [App.tsx:18–33](../../../../../packages/studio/src/page/App.tsx#L18-L33)

## Behavior

### `Components`

Calls `lazy(() => import("./Components.tsx").then((m) => ({ default: m.Components })))` (as `Components`).

*Source: [App.tsx:12](../../../../../packages/studio/src/page/App.tsx#L12)*

### `StateGraph`

Calls `lazy(() => import("./StateGraph.tsx").then((m) => ({ default: m.StateGraph })))` (as `StateGraph`).

*Source: [App.tsx:13](../../../../../packages/studio/src/page/App.tsx#L13)*

### `SplitView`

Calls `lazy(() => import("./SplitView.tsx").then((m) => ({ default: m.SplitView })))` (as `SplitView`).

*Source: [App.tsx:14](../../../../../packages/studio/src/page/App.tsx#L14)*

### `Prototypes`

Calls `lazy(() => import("./Prototypes.tsx").then((m) => ({ default: m.Prototypes })))` (as `Prototypes`).

*Source: [App.tsx:15](../../../../../packages/studio/src/page/App.tsx#L15)*

### `BuildOverlays`

Calls `lazy(() => import("./Build.tsx").then((m) => ({ default: m.BuildOverlays })))` (as `BuildOverlays`).

*Source: [App.tsx:16](../../../../../packages/studio/src/page/App.tsx#L16)*

### `ChunkErrorBoundary.getDerivedStateFromError()`

*Returns `{ failed: boolean; }`.*

Returns `{ failed: true }`.

*Source: [App.tsx:20](../../../../../packages/studio/src/page/App.tsx#L20)*

### `ChunkErrorBoundary.render()`

Returns `this.props.children` if `this.state.failed` is missing or false, then returns `<div className="mx-auto flex w-full max-w-160 flex-col gap-3 p-6"> <Alert variant="destru…`.

*Source: [App.tsx:21–32](../../../../../packages/studio/src/page/App.tsx#L21-L32)*

### `ViewFallback()`

Returns `<div className="mx-auto flex w-full max-w-220 flex-col gap-4 px-8 pt-6"> <Skeleton classN…`.

*Source: [App.tsx:35–40](../../../../../packages/studio/src/page/App.tsx#L35-L40)*

### `ToastBar()`

Calls `useStudioSelector(() => S.toast)` (as `activeToast`), then returns `<div role="status" aria-live="polite" className={cn("fixed bottom-6 left-1/2 z-40 flex ma…`.

*Source: [App.tsx:42–52](../../../../../packages/studio/src/page/App.tsx#L42-L52)*

### `App()`

- Calls `useStudio()`.
- Calls `useState(false)` (as `[publishing, setPublishing]`).
- Calls `useState(false)` (as `[discarding, setDiscarding]`).
- Computes `openPublish` as `() => { if (!S.publishing && can({ type: "publish", changes: 0 })) setPublishing(tr…`.
- Computes `hasOverlay` as `S.drawer || S.cmdOpen || publishing || discarding || S.reviewOpen || S.overwrite.le…`.
- Calls `useEffect(() => { const disconnect = connect(); const keys = (e: KeyboardEvent) => { co…`.
- Calls `current()` (as `spec`).
- Computes `graph` as `spec ? graphOf(spec.file) : undefined`.
- Returns `<> <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground m…`.

*Source: [App.tsx:54–143](../../../../../packages/studio/src/page/App.tsx#L54-L143)*
