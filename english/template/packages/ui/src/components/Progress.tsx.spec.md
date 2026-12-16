# Progress.tsx

*Source: [template/packages/ui/src/components/Progress.tsx](../../../../../../template/packages/ui/src/components/Progress.tsx) · TypeScript · rev `860227ed409d`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ProgressProps`** | type | `Omit<ComponentProps<typeof ProgressPrimitive.Root>, "children"> & { /** How much is done, from 0 to `max`; leave out while the amount is unknown. */ value?: nu…` | [Progress.tsx:5–10](../../../../../../template/packages/ui/src/components/Progress.tsx#L5-L10) |

## Behavior

### `Progress(value, max?, className, props)`

A bar for work whose length is known. Name it with `aria-label`.

*Accepts props `value`, optional `max`, `className`, and `props`.*

- Sets the valid maximum to whether the maximum is finite and the maximum exceeds 0.
- Sets the safe maximum to the maximum when the valid maximum exists, otherwise 100.
- Sets the done to nothing (`null`) when the value is not set or the value is not finite, otherwise `validMax ? Math.min(Math.max(valu…`.
- Sets the ratio to 0 when the done is not set or the valid maximum is missing, otherwise `done / max`.
- Renders a `ProgressPrimitive.Root` component, composed of `ProgressPrimitive.Indicator`.

*Source: [Progress.tsx:13–27](../../../../../../template/packages/ui/src/components/Progress.tsx#L13-L27)*
