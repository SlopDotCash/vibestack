# Button.tsx

*Source: [template/packages/ui/src/components/Button.tsx](../../../../../../template/packages/ui/src/components/Button.tsx) · TypeScript · rev `5bfa6a44053e`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ButtonProps`** | type | `ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { /** Shows a spinner and refuses clicks while work is in flight. */ loading?: boolean; /** Re…` | [Button.tsx:24–30](../../../../../../template/packages/ui/src/components/Button.tsx#L24-L30) |

## Behavior

### `buttonVariants`

Calls `cva( [focusRing, "inline-flex items-center justify-center gap-2 rounded-md text-sm font…`.

*Source: [Button.tsx:7–22](../../../../../../template/packages/ui/src/components/Button.tsx#L7-L22)*

### `Button(variant, size, loading?, asChild?, type?, disabled, className, children, onClickCapture, onKeyDownCapture, props)`

An action a person can take. Give one without text, such as an icon, an `aria-label`.

*Accepts props `variant`, `size`, optional `loading`, optional `asChild`, optional `type`, `disabled`, `className`, `children`, `onClickCapture`, `onKeyDownCapture`, and `props`.*

Sets `Comp` to `Slot` when the as child exists, otherwise "button", sets the off to whether the disabled exists or the loading exists, sets the state to `asChild ? off ? { "aria-disabled": true, tabIndex: -1, onClickCapture: (event: Mous…`, and renders a `Comp` component, composed of `Spinner`, `Slottable`.

*Source: [Button.tsx:33–61](../../../../../../template/packages/ui/src/components/Button.tsx#L33-L61)*
