# Spinner.tsx

*Source: [template/packages/ui/src/components/Spinner.tsx](../../../../../../template/packages/ui/src/components/Spinner.tsx) · TypeScript · rev `4a0460bffe03`*

## Types & Contracts

- **`SpinnerProps`** *(type)* — Omit<ComponentProps<"svg">, "children"> & VariantProps<typeof spinnerVariants> & { /** What is loading, for assistive t… · [Spinner.tsx:10–14](../../../../../../template/packages/ui/src/components/Spinner.tsx#L10-L14)

## Behavior

### `spinnerVariants`

Calls `cva("animate-spin motion-reduce:animate-none", { variants: { size: { sm: "size-4", md: …` (as `spinnerVariants`).

*Source: [Spinner.tsx:5–8](../../../../../../template/packages/ui/src/components/Spinner.tsx#L5-L8)*

### `Spinner({ size, label = "Loading", clas…)`

A turning ring for work whose length is unknown.

*Takes `{ size, label = "Loading", clas…: SpinnerProps`.*

Computes `hidden` as `props["aria-hidden"] === true || props["aria-hidden"] === "true"`, then returns `<svg role={hidden ? undefined : "status"} aria-label={hidden ? undefined : label} viewBox…`.

*Source: [Spinner.tsx:17–35](../../../../../../template/packages/ui/src/components/Spinner.tsx#L17-L35)*
