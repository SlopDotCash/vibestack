# EmptyState.tsx

*Source: [template/packages/ui/src/components/EmptyState.tsx](../../../../../../template/packages/ui/src/components/EmptyState.tsx) · TypeScript · rev `4e25d02bfff2`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`EmptyStateProps`** | type | `Omit<ComponentProps<"div">, "title"> & { /** What is missing, in a few words. */ title: string; /** A picture of what is missing; decorative, so hidden from as…` | [EmptyState.tsx:4–11](../../../../../../template/packages/ui/src/components/EmptyState.tsx#L4-L11) |

## Behavior

### `EmptyState(title, icon, className, children, props)`

Stands where a list or view has nothing to show yet.

*Accepts props `title`, `icon`, `className`, `children`, and `props`.*

Renders a layout, with conditional content.

*Source: [EmptyState.tsx:14–22](../../../../../../template/packages/ui/src/components/EmptyState.tsx#L14-L22)*
