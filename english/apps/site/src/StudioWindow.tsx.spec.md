# StudioWindow.tsx

*Source: [apps/site/src/StudioWindow.tsx](../../../../apps/site/src/StudioWindow.tsx) · TypeScript · rev `92df7cce6fba`*

## Behavior

### `QuintSnippet`

Calls `memo(function QuintSnippet({ code }: { readonly code: string }) { const parts = useMemo…` (as `QuintSnippet`).

*Source: [StudioWindow.tsx:40–89](../../../../apps/site/src/StudioWindow.tsx#L40-L89)*

### `StatusIndicator({ status })`

*Takes `{ status }: { readonly status: StateId }`.*

Computes `dotColor` as `status === "Paid" ? "bg-ok" : status === "OnHold" ? "bg-warn" : status === "Pending…`, then returns `<span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-fore…`.

*Source: [StudioWindow.tsx:91–107](../../../../apps/site/src/StudioWindow.tsx#L91-L107)*

### `OrderPreviewCard({ spec, cursor, view, onTrigger…)`

*Takes `{ spec, cursor, view, onTrigger…: { readonly spec: SpecRegistry; readonly cursor:…`.*

Computes `{ snapshot, inspect }` as `cursor`, then returns `<Card className="w-full max-w-sm gap-4 p-5"> <div className="flex items-center justify-be…`.

*Source: [StudioWindow.tsx:109–198](../../../../apps/site/src/StudioWindow.tsx#L109-L198)*

### `CompositionBar({ spec, activePart, onSelectPar…)`

*Takes `{ spec, activePart, onSelectPar…: { readonly spec: SpecRegistry; readonly activeP…`.*

Returns `<div role="group" aria-label="Component tree" className="flex flex-wrap items-center gap-…`.

*Source: [StudioWindow.tsx:200–240](../../../../apps/site/src/StudioWindow.tsx#L200-L240)*

### `StoriesPane({ spec, density, view, onSelect…)`

*Takes `{ spec, density, view, onSelect…: { readonly spec: SpecRegistry; readonly density…`.*

Returns `<div className="flex flex-col gap-3 p-4"> {spec.storyOrder.map((storyId) => { const story…`.

*Source: [StudioWindow.tsx:242–305](../../../../apps/site/src/StudioWindow.tsx#L242-L305)*

### `StatesInspector({ spec, cursor, view, })`

*Takes `{ spec, cursor, view, }: { readonly spec: SpecRegistry; readonly cursor:…`.*

Computes `activeTransition` as `cursor.focus.kind === "transition" ? spec.transitions[cursor.focus.transitionId] : …`, then returns `<aside className="flex flex-col gap-3 border-t border-border bg-card p-4 lg:w-104 lg:flex…`.

*Source: [StudioWindow.tsx:307–355](../../../../apps/site/src/StudioWindow.tsx#L307-L355)*

### `StudioWindow({ spec })`

*Takes `{ spec }: { readonly spec: SpecRegistry }`.*

- Calls `useState<StudioCursor>(() => initialCursor(spec))` (as `[cursor, setCursor]`).
- Calls `useMemo(() => projectStudio(spec, cursor), [spec, cursor])` (as `view`).
- Computes `heldCount` as `view.invariants.filter((item) => item.holds).length`.
- Computes `allInvariantsHold` as `heldCount === view.invariants.length`.
- Computes `setFocus` as `(focus: StudioFocus) => { setCursor((prev) => ({ ...prev, focus })); }`.
- Computes `triggerTransition` as `(id: TransitionId) => { setCursor((prev) => stepCursor(spec, prev, id)); }`.
- Returns `<section aria-label="Vibestack Studio" className="flex flex-col overflow-hidden rounded-x…`.

*Source: [StudioWindow.tsx:357–578](../../../../apps/site/src/StudioWindow.tsx#L357-L578)*
