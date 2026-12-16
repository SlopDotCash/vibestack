# Module Specification: `main.tsx`

- **Source:** `examples/everything-dev/apps/app/ui/src/main.tsx` (TypeScript, rev `3235f8b6f731`)
- **Coverage:** 1 explained · 0 partial · 1 opaque (2 declarations)

## Behaviors

### `container` (value)

- **Contract (declared/inferred):** Returns `HTMLElement | null`

**Execution sequence:**
1. Stores as `container`: Calls `document.getElementById("root")`.

<details>
<summary>Details & Provenance (`main.tsx:L7`, status: explained)</summary>

- Raw return type: `HTMLElement | null`
- Source span: `examples/everything-dev/apps/app/ui/src/main.tsx:7-7` (offsets `203..253`, hash `e36c6c8a8925`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (container) { createRoot(container).render( <StrictMode> <App /> </StrictMode>, ); }` (`main.tsx:L8-L14`).

<details>
<summary>Details & Provenance (`main.tsx:L8-L14`, status: opaque)</summary>

- Source span: `examples/everything-dev/apps/app/ui/src/main.tsx:8-14` (offsets `254..359`, hash `e90d81c996c4`)

</details>
