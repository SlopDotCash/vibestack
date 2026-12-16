# Module Specification: `Receipt.tsx`

- **Source:** `packages/vibestack/src/stories/test/fixtures/src/Receipt.tsx` (TypeScript, rev `9d8c58271f0b`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `Receipt` (exported function)

- **Author intent (jsdoc):** What an order came to.
- **Inputs:** `{ order, compact }: { order: Order; compact?: boolean }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<p data-compact={compact}>{order.status}: {order.units}</p>`.

<details>
<summary>Details & Provenance (`Receipt.tsx:L8-L10`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Receipt.tsx:8-10` (offsets `134..288`, hash `a2338d781fa4`)

</details>
