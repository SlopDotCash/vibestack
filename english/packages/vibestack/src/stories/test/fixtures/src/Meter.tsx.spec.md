# Module Specification: `Meter.tsx`

- **Source:** `packages/vibestack/src/stories/test/fixtures/src/Meter.tsx` (TypeScript, rev `1a3086e71201`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `MeterProps` | `value: number`, `unit: "kb" \| "mb"`, `loading?: boolean`, `error?: string` | `Meter.tsx:L1-L6` |

## Behaviors

### `Meter` (exported function)

- **Inputs:** `{ value, unit, loading, error }: MeterProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<output aria-busy={loading}>{error ?? `${value} ${unit}`}</output>`.

<details>
<summary>Details & Provenance (`Meter.tsx:L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Meter.tsx:8-8` (offsets `110..247`, hash `b20378a48a47`)

</details>
