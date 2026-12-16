# Progress.tsx

*Source: [template/packages/ui/src/components/Progress.tsx](../../../../../../template/packages/ui/src/components/Progress.tsx) · TypeScript · rev `860227ed409d`*

## Types & Contracts

- **`ProgressProps`** *(type)* — Omit<ComponentProps<typeof ProgressPrimitive.Root>, "children"> & { /** How much is done, from 0 to `max`; leave out while the amount is unknown. */ value?: nu… · [Progress.tsx:5–10](../../../../../../template/packages/ui/src/components/Progress.tsx#L5-L10)

## Behavior

### `Progress(value, max?, className, props)`

A bar for work whose length is known. Name it with `aria-label`.

*Accepts props `value`, optional `max`, `className`, and `props`.*

- Sets `validMax` to `Number.isFinite(max) && max > 0`.
- Sets `safeMax` to `max` when `validMax`, otherwise `100`.
- Sets `done` to `null` when `value` is null or `value` is not finite, otherwise `validMax ? Math.min(Math.max(valu…`.
- Sets `ratio` to `0` when `done` is null or `validMax` is missing or false, otherwise `done / max`.
- Renders a `<ProgressPrimitive.Root>` component, composed of `<ProgressPrimitive.Indicator>`.

*Source: [Progress.tsx:13–27](../../../../../../template/packages/ui/src/components/Progress.tsx#L13-L27)*
