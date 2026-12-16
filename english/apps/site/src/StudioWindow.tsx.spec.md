# Module Specification: `StudioWindow.tsx`

- **Source:** `apps/site/src/StudioWindow.tsx` (TypeScript, rev `92df7cce6fba`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Behaviors

### `QuintSnippet` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `QuintSnippet`: Calls `memo(function QuintSnippet({ code }: { readonly code: string }) { const parts = useMemo…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L40-L89`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:40-89` (offsets `732..2227`, hash `96c343630d9e`)

</details>

### `StatusIndicator` (function)

- **Inputs:** `{ status }: { readonly status: StateId }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `dotColor` to `status === "Paid" ? "bg-ok" : status === "OnHold" ? "bg-warn" : status === "Pending…`.
2. Returns `<span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-fore…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L91-L107`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:91-107` (offsets `2229..2716`, hash `608340bddcab`)

</details>

### `OrderPreviewCard` (function)

- **Inputs:** `{ spec, cursor, view, onTrigger…: { readonly spec: SpecRegistry; readonly cursor:…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `{ snapshot, inspect }` to `cursor`.
2. Returns `<Card className="w-full max-w-sm gap-4 p-5"> <div className="flex items-center justify-be…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L109-L198`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:109-198` (offsets `2718..5783`, hash `aca4e1bc7f69`)

</details>

### `CompositionBar` (function)

- **Inputs:** `{ spec, activePart, onSelectPar…: { readonly spec: SpecRegistry; readonly activeP…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div role="group" aria-label="Component tree" className="flex flex-wrap items-center gap-…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L200-L240`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:200-240` (offsets `5785..6971`, hash `bd121d6c50b2`)

</details>

### `StoriesPane` (function)

- **Inputs:** `{ spec, density, view, onSelect…: { readonly spec: SpecRegistry; readonly density…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex flex-col gap-3 p-4"> {spec.storyOrder.map((storyId) => { const story…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L242-L305`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:242-305` (offsets `6973..9362`, hash `f6df4bb6941a`)

</details>

### `StatesInspector` (function)

- **Inputs:** `{ spec, cursor, view, }: { readonly spec: SpecRegistry; readonly cursor:…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `activeTransition` to `cursor.focus.kind === "transition" ? spec.transitions[cursor.focus.transitionId] : …`.
2. Returns `<aside className="flex flex-col gap-3 border-t border-border bg-card p-4 lg:w-104 lg:flex…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L307-L355`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:307-355` (offsets `9364..11086`, hash `44095dc9f860`)

</details>

### `StudioWindow` (exported function)

- **Inputs:** `{ spec }: { readonly spec: SpecRegistry }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[cursor, setCursor]`: Calls `useState<StudioCursor>(() => initialCursor(spec))`.
2. Stores as `view`: Calls `useMemo(() => projectStudio(spec, cursor), [spec, cursor])`.
3. Sets `heldCount` to `view.invariants.filter((item) => item.holds).length`.
4. Sets `allInvariantsHold` to `heldCount === view.invariants.length`.
5. Sets `setFocus` to `(focus: StudioFocus) => { setCursor((prev) => ({ ...prev, focus })); }`.
6. Sets `triggerTransition` to `(id: TransitionId) => { setCursor((prev) => stepCursor(spec, prev, id)); }`.
7. Returns `<section aria-label="Vibestack Studio" className="flex flex-col overflow-hidden rounded-x…`.

<details>
<summary>Details & Provenance (`StudioWindow.tsx:L357-L578`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/StudioWindow.tsx:357-578` (offsets `11088..20234`, hash `cf47637b7bd3`)

</details>
