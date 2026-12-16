# Dialog.tsx

*Source: [template/packages/ui/src/components/Dialog.tsx](../../../../../../template/packages/ui/src/components/Dialog.tsx) · TypeScript · rev `0bc8002e1a5f`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`DialogProps`** | type | `ComponentProps<typeof DialogPrimitive.Root>` | [Dialog.tsx:5](../../../../../../template/packages/ui/src/components/Dialog.tsx#L5) |
| **`DialogContentProps`** | type | `ComponentProps<typeof DialogPrimitive.Content> & { /** The accessible name of the close button. */ closeLabel?: string; }` | [Dialog.tsx:6–9](../../../../../../template/packages/ui/src/components/Dialog.tsx#L6-L9) |
| **`DialogTitleProps`** | type | `ComponentProps<typeof DialogPrimitive.Title>` | [Dialog.tsx:10](../../../../../../template/packages/ui/src/components/Dialog.tsx#L10) |

## Behavior

### `Dialog(props)`

A modal task: holds a `DialogTrigger` and a `DialogContent`.

*Takes `props` (`DialogProps`).*

Renders a `DialogPrimitive.Root` component.

*Source: [Dialog.tsx:13–15](../../../../../../template/packages/ui/src/components/Dialog.tsx#L13-L15)*

### `DialogTrigger`

Opens the dialog; pass `asChild` to use a `Button`.

Sets `DialogTrigger` to the dialog primitive's trigger.

*Source: [Dialog.tsx:18](../../../../../../template/packages/ui/src/components/Dialog.tsx#L18)*

### `DialogClose`

Closes the dialog; pass `asChild` to use a `Button`.

Sets `DialogClose` to the dialog primitive's close.

*Source: [Dialog.tsx:21](../../../../../../template/packages/ui/src/components/Dialog.tsx#L21)*

### `DialogContent(closeLabel?, className, children, props)`

The panel over a dimmed page. Needs a `DialogTitle`; Escape and the close button dismiss it.

*Accepts props optional `closeLabel`, `className`, `children`, and `props`.*

Renders a `DialogPrimitive.Portal` component, composed of `DialogPrimitive.Overlay`, `DialogPrimitive.Content`, `DialogPrimitive.Close`.

*Source: [Dialog.tsx:24–42](../../../../../../template/packages/ui/src/components/Dialog.tsx#L24-L42)*

### `DialogTitle(className, props)`

The dialog's heading and accessible name.

*Accepts props `className` and `props`.*

Renders a `DialogPrimitive.Title` component.

*Source: [Dialog.tsx:45–47](../../../../../../template/packages/ui/src/components/Dialog.tsx#L45-L47)*
