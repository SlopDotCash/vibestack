# Button.tsx

*Source: [examples/fullstack/src/web/components/Button.tsx](../../../../../../examples/fullstack/src/web/components/Button.tsx) · TypeScript · rev `93390b6070fa`*

## Types & Contracts

- **`ButtonProps`** *(type)* — ComponentProps<"button"> & VariantProps<typeof buttonVariants> · [Button.tsx:15](../../../../../../examples/fullstack/src/web/components/Button.tsx#L15)

## Behavior

### `buttonVariants`

Calls `cva([focusRing, "inline-flex size-9 shrink-0 items-center justify-center rounded-md tex…` (as `buttonVariants`).

*Source: [Button.tsx:5–13](../../../../../../examples/fullstack/src/web/components/Button.tsx#L5-L13)*

### `Button({ variant, type = "button", cla…)`

A square action showing one sign, named by its `aria-label`.

*Takes `{ variant, type = "button", cla…: ButtonProps`.*

Returns `<button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />`.

*Source: [Button.tsx:18–20](../../../../../../examples/fullstack/src/web/components/Button.tsx#L18-L20)*
