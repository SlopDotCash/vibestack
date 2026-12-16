# Alert.tsx

*Source: [template/packages/ui/src/components/Alert.tsx](../../../../../../template/packages/ui/src/components/Alert.tsx) · TypeScript · rev `027dde6f38c6`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`AlertProps`** | type | `ComponentProps<"div"> & VariantProps<typeof alertVariants>` | [Alert.tsx:10](../../../../../../template/packages/ui/src/components/Alert.tsx#L10) |

## Behavior

### `alertVariants`

Calls `cva("rounded-md border-l-4 bg-muted px-4 py-3 text-sm text-foreground", { variants: { v…`.

*Source: [Alert.tsx:5–8](../../../../../../template/packages/ui/src/components/Alert.tsx#L5-L8)*

### `Alert(variant, className, props)`

A message about what just happened. `warn` and `destructive` interrupt a screen reader; the others wait their turn.

*Accepts props `variant`, `className`, and `props`.*

Sets the urgent to variant === "warn" || variant === "destructive, then renders a layout.

*Source: [Alert.tsx:13–16](../../../../../../template/packages/ui/src/components/Alert.tsx#L13-L16)*
