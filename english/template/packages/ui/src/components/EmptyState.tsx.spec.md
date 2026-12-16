# EmptyState.tsx

*Source: [template/packages/ui/src/components/EmptyState.tsx](../../../../../../template/packages/ui/src/components/EmptyState.tsx) · TypeScript · rev `4e25d02bfff2`*

## Types & Contracts

- **`EmptyStateProps`** *(type)* — Omit<ComponentProps<"div">, "title"> & { /** What is missing, in a few words. */ title: string; /** A picture of what i… · [EmptyState.tsx:4–11](../../../../../../template/packages/ui/src/components/EmptyState.tsx#L4-L11)

## Behavior

### `EmptyState({ title, icon, className, child…)`

Stands where a list or view has nothing to show yet.

*Takes `{ title, icon, className, child…: EmptyStateProps`.*

Returns `<div className={cn("flex flex-col items-center gap-4 p-8 text-center", className)} {...pr…`.

*Source: [EmptyState.tsx:14–22](../../../../../../template/packages/ui/src/components/EmptyState.tsx#L14-L22)*
