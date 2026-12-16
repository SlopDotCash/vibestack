# Meter.tsx

*Source: [packages/vibestack/src/stories/test/fixtures/src/Meter.tsx](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Meter.tsx) · TypeScript · rev `1a3086e71201`*

## Types & Contracts

- **`MeterProps`** *(interface)* — `value: number`, `unit: "kb" | "mb"`, `loading?: boolean`, `error?: string` · [Meter.tsx:1–6](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Meter.tsx#L1-L6)

## Behavior

### `Meter({ value, unit, loading, error })`

*Takes `{ value, unit, loading, error }: MeterProps`.*

Returns `<output aria-busy={loading}>{error ?? `${value} ${unit}`}</output>`.

*Source: [Meter.tsx:8](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Meter.tsx#L8)*
