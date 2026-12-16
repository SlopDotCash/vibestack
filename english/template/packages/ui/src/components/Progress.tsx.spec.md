# Progress.tsx

*Source: [template/packages/ui/src/components/Progress.tsx](../../../../../../template/packages/ui/src/components/Progress.tsx) · TypeScript · rev `860227ed409d`*

## Types & Contracts

- **`ProgressProps`** *(type)* — Omit<ComponentProps<typeof ProgressPrimitive.Root>, "children"> & { /** How much is done, from 0 to `max`; leave out wh… · [Progress.tsx:5–10](../../../../../../template/packages/ui/src/components/Progress.tsx#L5-L10)

## Behavior

### `Progress({ value, max = 100, className, …)`

A bar for work whose length is known. Name it with `aria-label`.

*Takes `{ value, max = 100, className, …: ProgressProps`.*

- Computes `validMax` as `Number.isFinite(max) && max > 0`.
- Computes `safeMax` as `validMax ? max : 100`.
- Computes `done` as `value == null || !Number.isFinite(value) ? null : validMax ? Math.min(Math.max(valu…`.
- Computes `ratio` as `done === null || !validMax ? 0 : done / max`.
- Returns `<ProgressPrimitive.Root value={done} max={safeMax} className={cn("h-2 w-full overflow-hid…`.

*Source: [Progress.tsx:13–27](../../../../../../template/packages/ui/src/components/Progress.tsx#L13-L27)*
