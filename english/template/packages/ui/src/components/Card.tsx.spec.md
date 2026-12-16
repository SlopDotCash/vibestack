# Card.tsx

*Source: [template/packages/ui/src/components/Card.tsx](../../../../../../template/packages/ui/src/components/Card.tsx) · TypeScript · rev `a9bbf1828afa`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CardProps`** | type | `ComponentProps<"div"> & { /** Renders the single child element with the card's styles, for a card that is a link as a whole. */ asChild?: boolean; }` | [Card.tsx:5–8](../../../../../../template/packages/ui/src/components/Card.tsx#L5-L8) |
| **`CardTitleProps`** | type | `ComponentProps<"h3">` | [Card.tsx:9](../../../../../../template/packages/ui/src/components/Card.tsx#L9) |

## Behavior

### `Card(asChild?, className, props)`

A surface that groups what belongs to one thing.

*Accepts props optional `asChild`, `className`, and `props`.*

Sets `Comp` to `Slot` when the as child exists, otherwise "div", then renders a `Comp` component.

*Source: [Card.tsx:12–15](../../../../../../template/packages/ui/src/components/Card.tsx#L12-L15)*

### `CardTitle(className, props)`

The name of what a `Card` holds.

*Accepts props `className` and `props`.*

Renders a layout.

*Source: [Card.tsx:18–20](../../../../../../template/packages/ui/src/components/Card.tsx#L18-L20)*

### `CardFooter(className, props)`

The actions of a `Card`, in a row at its end.

*Accepts props `className` and `props`.*

Renders a layout.

*Source: [Card.tsx:23–25](../../../../../../template/packages/ui/src/components/Card.tsx#L23-L25)*
