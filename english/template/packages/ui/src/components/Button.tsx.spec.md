# Button.tsx

*Source: [template/packages/ui/src/components/Button.tsx](../../../../../../template/packages/ui/src/components/Button.tsx) · TypeScript · rev `5bfa6a44053e`*

## Types & Contracts

- **`ButtonProps`** *(type)* — ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { /** Shows a spinner and refuses clicks while work is… · [Button.tsx:24–30](../../../../../../template/packages/ui/src/components/Button.tsx#L24-L30)

## Behavior

### `buttonVariants`

Calls `cva( [focusRing, "inline-flex items-center justify-center gap-2 rounded-md text-sm font…` (as `buttonVariants`).

*Source: [Button.tsx:7–22](../../../../../../template/packages/ui/src/components/Button.tsx#L7-L22)*

### `Button({ variant, size, loading = fals…)`

An action a person can take. Give one without text, such as an icon, an `aria-label`.

*Takes `{ variant, size, loading = fals…: ButtonProps`.*

Computes `Comp` as `asChild ? Slot : "button"`, computes `off` as `disabled || loading`, computes `state` as `asChild ? off ? { "aria-disabled": true, tabIndex: -1, onClickCapture: (event: Mous…`, and returns `<Comp aria-busy={loading || undefined} className={cn(buttonVariants({ variant, size }), c…`.

*Source: [Button.tsx:33–61](../../../../../../template/packages/ui/src/components/Button.tsx#L33-L61)*
