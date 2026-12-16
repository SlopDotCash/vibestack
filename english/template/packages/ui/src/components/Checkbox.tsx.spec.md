# Checkbox.tsx

*Source: [template/packages/ui/src/components/Checkbox.tsx](../../../../../../template/packages/ui/src/components/Checkbox.tsx) · TypeScript · rev `d78551668bd7`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CheckboxProps`** | type | `Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> & { /** Marks the choice as refused, visibly and through `aria-invalid`. */ invalid?: boolean; }` | [Checkbox.tsx:5–8](../../../../../../template/packages/ui/src/components/Checkbox.tsx#L5-L8) |

## Behavior

### `Checkbox(invalid?, className, props)`

A yes-or-no choice. Name it with a `Label` or `aria-label`.

*Accepts props optional `invalid`, `className`, and `props`.*

Renders a `CheckboxPrimitive.Root` component, composed of `CheckboxPrimitive.Indicator`.

*Source: [Checkbox.tsx:11–30](../../../../../../template/packages/ui/src/components/Checkbox.tsx#L11-L30)*
