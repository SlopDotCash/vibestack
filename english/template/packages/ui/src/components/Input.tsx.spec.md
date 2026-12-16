# Input.tsx

*Source: [template/packages/ui/src/components/Input.tsx](../../../../../../template/packages/ui/src/components/Input.tsx) · TypeScript · rev `81d6f6d2125f`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`InputProps`** | type | `Omit<ComponentProps<"input">, "children"> & { /** Marks the value as refused, visibly and through `aria-invalid`. */ invalid?: boolean; }` | [Input.tsx:4–7](../../../../../../template/packages/ui/src/components/Input.tsx#L4-L7) |

## Behavior

### `Input(invalid?, className, props)`

A single-line text field. Name it with a `Label` or `aria-label`.

*Accepts props optional `invalid`, `className`, and `props`.*

Renders a layout.

*Source: [Input.tsx:10–22](../../../../../../template/packages/ui/src/components/Input.tsx#L10-L22)*
