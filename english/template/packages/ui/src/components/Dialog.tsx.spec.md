# Dialog.tsx

*Source: [template/packages/ui/src/components/Dialog.tsx](../../../../../../template/packages/ui/src/components/Dialog.tsx) · TypeScript · rev `0bc8002e1a5f`*

## Types & Contracts

- **`DialogProps`** *(type)* — ComponentProps<typeof DialogPrimitive.Root> · [Dialog.tsx:5](../../../../../../template/packages/ui/src/components/Dialog.tsx#L5)
- **`DialogContentProps`** *(type)* — ComponentProps<typeof DialogPrimitive.Content> & { /** The accessible name of the close button. */ closeLabel?: string;… · [Dialog.tsx:6–9](../../../../../../template/packages/ui/src/components/Dialog.tsx#L6-L9)
- **`DialogTitleProps`** *(type)* — ComponentProps<typeof DialogPrimitive.Title> · [Dialog.tsx:10](../../../../../../template/packages/ui/src/components/Dialog.tsx#L10)

## Behavior

### `Dialog(props)`

A modal task: holds a `DialogTrigger` and a `DialogContent`.

*Takes `props: DialogProps`.*

Returns `<DialogPrimitive.Root {...props} />`.

*Source: [Dialog.tsx:13–15](../../../../../../template/packages/ui/src/components/Dialog.tsx#L13-L15)*

### `DialogTrigger`

Opens the dialog; pass `asChild` to use a `Button`.

Computes `DialogTrigger` as `DialogPrimitive.Trigger`.

*Source: [Dialog.tsx:18](../../../../../../template/packages/ui/src/components/Dialog.tsx#L18)*

### `DialogClose`

Closes the dialog; pass `asChild` to use a `Button`.

Computes `DialogClose` as `DialogPrimitive.Close`.

*Source: [Dialog.tsx:21](../../../../../../template/packages/ui/src/components/Dialog.tsx#L21)*

### `DialogContent({ closeLabel = "Close", classNa…)`

The panel over a dimmed page. Needs a `DialogTitle`; Escape and the close button dismiss it.

*Takes `{ closeLabel = "Close", classNa…: DialogContentProps`.*

Returns `<DialogPrimitive.Portal> <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foregr…`.

*Source: [Dialog.tsx:24–42](../../../../../../template/packages/ui/src/components/Dialog.tsx#L24-L42)*

### `DialogTitle({ className, ...props })`

The dialog's heading and accessible name.

*Takes `{ className, ...props }: DialogTitleProps`.*

Returns `<DialogPrimitive.Title className={cn("pr-10 text-base leading-none font-semibold", classN…`.

*Source: [Dialog.tsx:45–47](../../../../../../template/packages/ui/src/components/Dialog.tsx#L45-L47)*
