# Button.tsx

*Source: [examples/fullstack/src/web/components/Button.tsx](../../../../../../examples/fullstack/src/web/components/Button.tsx) · TypeScript · rev `93390b6070fa`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ButtonProps`** | type | `ComponentProps<"button"> & VariantProps<typeof buttonVariants>` | [Button.tsx:15](../../../../../../examples/fullstack/src/web/components/Button.tsx#L15) |

## Behavior

### `buttonVariants`

Calls `cva([focusRing, "inline-flex size-9 shrink-0 items-center justify-center rounded-md tex…`.

*Source: [Button.tsx:5–13](../../../../../../examples/fullstack/src/web/components/Button.tsx#L5-L13)*

### `Button(variant, type?, className, props)`

A square action showing one sign, named by its `aria-label`.

*Accepts props `variant`, optional `type`, `className`, and `props`.*

Renders a layout.

*Source: [Button.tsx:18–20](../../../../../../examples/fullstack/src/web/components/Button.tsx#L18-L20)*
