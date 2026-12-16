# Textarea.tsx

*Source: [template/packages/ui/src/components/Textarea.tsx](../../../../../../template/packages/ui/src/components/Textarea.tsx) · TypeScript · rev `920b14865bea`*

## Types & Contracts

- **`TextareaProps`** *(type)* — Omit<ComponentProps<"textarea">, "children"> & { /** Marks the value as refused, visibly and through `aria-invalid`. */… · [Textarea.tsx:4–7](../../../../../../template/packages/ui/src/components/Textarea.tsx#L4-L7)

## Behavior

### `Textarea({ invalid = false, className, .…)`

A text field of several lines that grows with what it holds. Name it with a `Label` or `aria-label`.

*Takes `{ invalid = false, className, .…: TextareaProps`.*

Returns `<textarea aria-invalid={invalid || undefined} className={cn( focusRing, "field-sizing-con…`.

*Source: [Textarea.tsx:10–22](../../../../../../template/packages/ui/src/components/Textarea.tsx#L10-L22)*
