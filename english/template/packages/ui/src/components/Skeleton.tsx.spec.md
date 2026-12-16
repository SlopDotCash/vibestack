# Skeleton.tsx

*Source: [template/packages/ui/src/components/Skeleton.tsx](../../../../../../template/packages/ui/src/components/Skeleton.tsx) · TypeScript · rev `fb402949e6b7`*

## Types & Contracts

- **`SkeletonProps`** *(type)* — Omit<ComponentProps<"div">, "children"> · [Skeleton.tsx:4](../../../../../../template/packages/ui/src/components/Skeleton.tsx#L4)

## Behavior

### `Skeleton({ className, ...props })`

A placeholder in the shape of content still loading; size it with `className`.

*Takes `{ className, ...props }: SkeletonProps`.*

Returns `<div aria-hidden className={cn("h-4 w-full animate-pulse rounded-md bg-muted motion-reduc…`.

*Source: [Skeleton.tsx:7–9](../../../../../../template/packages/ui/src/components/Skeleton.tsx#L7-L9)*
