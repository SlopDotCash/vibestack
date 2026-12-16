# Card.tsx

*Source: [template/packages/ui/src/components/Card.tsx](../../../../../../template/packages/ui/src/components/Card.tsx) · TypeScript · rev `a9bbf1828afa`*

## Types & Contracts

- **`CardProps`** *(type)* — ComponentProps<"div"> & { /** Renders the single child element with the card's styles, for a card that is a link as a w… · [Card.tsx:5–8](../../../../../../template/packages/ui/src/components/Card.tsx#L5-L8)
- **`CardTitleProps`** *(type)* — ComponentProps<"h3"> · [Card.tsx:9](../../../../../../template/packages/ui/src/components/Card.tsx#L9)

## Behavior

### `Card({ asChild = false, className, .…)`

A surface that groups what belongs to one thing.

*Takes `{ asChild = false, className, .…: CardProps`.*

Computes `Comp` as `asChild ? Slot : "div"`, then returns `<Comp className={cn("flex flex-col gap-4 rounded-lg border border-border bg-card p-6 text…`.

*Source: [Card.tsx:12–15](../../../../../../template/packages/ui/src/components/Card.tsx#L12-L15)*

### `CardTitle({ className, ...props })`

The name of what a `Card` holds.

*Takes `{ className, ...props }: CardTitleProps`.*

Returns `<h3 className={cn("text-base leading-none font-semibold", className)} {...props} />`.

*Source: [Card.tsx:18–20](../../../../../../template/packages/ui/src/components/Card.tsx#L18-L20)*

### `CardFooter({ className, ...props })`

The actions of a `Card`, in a row at its end.

*Takes `{ className, ...props }: Omit<CardProps, "asChild">`.*

Returns `<div className={cn("flex items-center justify-end gap-2", className)} {...props} />`.

*Source: [Card.tsx:23–25](../../../../../../template/packages/ui/src/components/Card.tsx#L23-L25)*
