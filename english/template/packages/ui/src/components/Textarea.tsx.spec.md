# Textarea.tsx

*Source: [template/packages/ui/src/components/Textarea.tsx](../../../../../../template/packages/ui/src/components/Textarea.tsx) · TypeScript · rev `920b14865bea`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`TextareaProps`** | type | `Omit<ComponentProps<"textarea">, "children"> & { /** Marks the value as refused, visibly and through `aria-invalid`. */ invalid?: boolean; }` | [Textarea.tsx:4–7](../../../../../../template/packages/ui/src/components/Textarea.tsx#L4-L7) |

## Behavior

### `Textarea(invalid?, className, props)`

A text field of several lines that grows with what it holds. Name it with a `Label` or `aria-label`.

*Accepts props optional `invalid`, `className`, and `props`.*

Renders a layout.

*Source: [Textarea.tsx:10–22](../../../../../../template/packages/ui/src/components/Textarea.tsx#L10-L22)*
