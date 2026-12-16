# Input.tsx

*Source: [template/packages/ui/src/components/Input.tsx](../../../../../../template/packages/ui/src/components/Input.tsx) · TypeScript · rev `81d6f6d2125f`*

## Types & Contracts

- **`InputProps`** *(type)* — Omit<ComponentProps<"input">, "children"> & { /** Marks the value as refused, visibly and through `aria-invalid`. */ in… · [Input.tsx:4–7](../../../../../../template/packages/ui/src/components/Input.tsx#L4-L7)

## Behavior

### `Input({ invalid = false, className, .…)`

A single-line text field. Name it with a `Label` or `aria-label`.

*Takes `{ invalid = false, className, .…: InputProps`.*

Returns `<input aria-invalid={invalid || undefined} className={cn( focusRing, "h-9 w-full rounded-…`.

*Source: [Input.tsx:10–22](../../../../../../template/packages/ui/src/components/Input.tsx#L10-L22)*
