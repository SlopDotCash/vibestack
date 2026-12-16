# Checkbox.tsx

*Source: [template/packages/ui/src/components/Checkbox.tsx](../../../../../../template/packages/ui/src/components/Checkbox.tsx) · TypeScript · rev `d78551668bd7`*

## Types & Contracts

- **`CheckboxProps`** *(type)* — Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> & { /** Marks the choice as refused, visibly and throug… · [Checkbox.tsx:5–8](../../../../../../template/packages/ui/src/components/Checkbox.tsx#L5-L8)

## Behavior

### `Checkbox({ invalid = false, className, .…)`

A yes-or-no choice. Name it with a `Label` or `aria-label`.

*Takes `{ invalid = false, className, .…: CheckboxProps`.*

Returns `<CheckboxPrimitive.Root aria-invalid={invalid || undefined} className={cn( focusRing, "gr…`.

*Source: [Checkbox.tsx:11–30](../../../../../../template/packages/ui/src/components/Checkbox.tsx#L11-L30)*
