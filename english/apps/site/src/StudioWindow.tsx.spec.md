# StudioWindow.tsx

*Source: [apps/site/src/StudioWindow.tsx](../../../../apps/site/src/StudioWindow.tsx) · TypeScript · rev `92df7cce6fba`*

## Behavior

### `QuintSnippet`

Calls `memo(function QuintSnippet({ code }: { readonly code: string }) { const parts = useMemo…`.

*Source: [StudioWindow.tsx:40–89](../../../../apps/site/src/StudioWindow.tsx#L40-L89)*

### `StatusIndicator(status)`

*Accepts props `status` (`StateId`).*

Sets the dot color to "bg-ok" when the status is "Paid", otherwise whether `status === "OnHold" ? "bg-warn" : status === "Pending…`, then renders a layout.

*Source: [StudioWindow.tsx:91–107](../../../../apps/site/src/StudioWindow.tsx#L91-L107)*

### `OrderPreviewCard(spec, cursor, view, onTriggerTransition, onFocusControl)`

*Accepts props `spec` (`SpecRegistry`), `cursor` (`StudioCursor`), `view` (`StudioProjection`), `onTriggerTransition` (`(id: TransitionId) => void`), and `onFocusControl` (`(id: ControlId) => void`).*

Sets `{ snapshot, inspect }` to the cursor, then renders a `Card` component, composed of `CardTitle`, `StatusIndicator`, `Progress`, `CardFooter`, `Button`, iterating over `spec.controlOrder`.

*Source: [StudioWindow.tsx:109–198](../../../../apps/site/src/StudioWindow.tsx#L109-L198)*

### `CompositionBar(spec, activePart, onSelectPart)`

*Accepts props `spec` (`SpecRegistry`), `activePart` (`LayoutPartId | null`), and `onSelectPart` (`(partId: LayoutPartId) => void`).*

Renders a "Component tree" layout, iterating over `spec.partOrder`.

*Source: [StudioWindow.tsx:200–240](../../../../apps/site/src/StudioWindow.tsx#L200-L240)*

### `StoriesPane(spec, density, view, onSelectRule)`

*Accepts props `spec` (`SpecRegistry`), `density` (`DensityMode`), `view` (`StudioProjection`), and `onSelectRule` (`(ruleId: RuleId) => void`).*

Renders a layout, composed of `QuintSnippet`, iterating over `spec.storyOrder` and `story.rules`.

*Source: [StudioWindow.tsx:242–305](../../../../apps/site/src/StudioWindow.tsx#L242-L305)*

### `StatesInspector(spec, cursor, view)`

*Accepts props `spec` (`SpecRegistry`), `cursor` (`StudioCursor`), and `view` (`StudioProjection`).*

Sets the active transition to `spec.transitions[cursor.focus.transitionId]` when the cursor's focus kind is "transition", otherwise `…`, then renders a layout, composed of `QuintSnippet`, iterating over `view.invariants`.

*Source: [StudioWindow.tsx:307–355](../../../../apps/site/src/StudioWindow.tsx#L307-L355)*

### `StudioWindow(spec)`

*Accepts props `spec` (`SpecRegistry`).*

- Tracks UI state `cursor` (initially `() => initialCursor(spec)`).
- Calls `useMemo(() => projectStudio(spec, cursor), [spec, cursor])`.
- Sets the held count to `view.invariants.filter((item) => item.holds).length`.
- Sets the all invariants hold to whether the held count is the view's invariants length.
- Sets the set focus to `(focus: StudioFocus) => { setCursor((prev) => ({ ...prev, focus })); }`.
- Sets the trigger transition to `(id: TransitionId) => { setCursor((prev) => stepCursor(spec, prev, id)); }`.
- Renders a "Vibestack Studio" layout, composed of `Button`, `StoriesPane`, `CompositionBar`, `OrderPreviewCard`, `StateCanvas`, `StatesInspector`, iterating over `PIPELINE_STEPS`, `(["prose", "quint"] as const)`, `[ ["status", cursor.snapshot.status], […`, and `view.transitions .filter((item) => item…`.

*Source: [StudioWindow.tsx:357–578](../../../../apps/site/src/StudioWindow.tsx#L357-L578)*
