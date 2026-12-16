# Spinner.tsx

*Source: [template/packages/ui/src/components/Spinner.tsx](../../../../../../template/packages/ui/src/components/Spinner.tsx) · TypeScript · rev `4a0460bffe03`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`SpinnerProps`** | type | `Omit<ComponentProps<"svg">, "children"> & VariantProps<typeof spinnerVariants> & { /** What is loading, for assistive technology. */ label?: string; }` | [Spinner.tsx:10–14](../../../../../../template/packages/ui/src/components/Spinner.tsx#L10-L14) |

## Behavior

### `spinnerVariants`

Calls `cva("animate-spin motion-reduce:animate-none", { variants: { size: { sm: "size-4", md: …`.

*Source: [Spinner.tsx:5–8](../../../../../../template/packages/ui/src/components/Spinner.tsx#L5-L8)*

### `Spinner(size, label?, className, props)`

A turning ring for work whose length is unknown.

*Accepts props `size`, optional `label`, `className`, and `props`.*

Sets the hidden to props["aria-hidden"] === true || props["aria-hidden"] === "true, then renders a layout.

*Source: [Spinner.tsx:17–35](../../../../../../template/packages/ui/src/components/Spinner.tsx#L17-L35)*
