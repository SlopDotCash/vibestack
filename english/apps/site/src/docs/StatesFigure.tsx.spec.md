# Module Specification: `StatesFigure.tsx`

- **Source:** `apps/site/src/docs/StatesFigure.tsx` (TypeScript, rev `ce0b3342822d`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `StatesFigure` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[cursor, setCursor]`: Calls `useState(() => initialCursor(ORDER_SPEC))`.
2. Stores as `view`: Calls `projectStudio(ORDER_SPEC, cursor)`.
3. Sets `{ snapshot }` to `cursor`.
4. Returns `<figure className="flex flex-col overflow-hidden rounded-xl border border-border bg-card …`.

<details>
<summary>Details & Provenance (`StatesFigure.tsx:L6-L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/StatesFigure.tsx:6-34` (offsets `235..1692`, hash `3a551f30c572`)

</details>
