# Input.tsx

*Source: [examples/fullstack/src/web/components/Input.tsx](../../../../../../examples/fullstack/src/web/components/Input.tsx) · TypeScript · rev `869636a85f67`*

## Types & Contracts

- **`InputProps`** *(type)* — Omit<ComponentProps<"input">, "children"> · [Input.tsx:4](../../../../../../examples/fullstack/src/web/components/Input.tsx#L4)

## Behavior

### `Input({ className, ...props })`

A single-line text field, underlined. Name it with `aria-label`.

*Takes `{ className, ...props }: InputProps`.*

Returns `<input className={cn(focusRing, "h-9 w-full rounded-sm border-b-2 border-input bg-transpa…`.

*Source: [Input.tsx:7–9](../../../../../../examples/fullstack/src/web/components/Input.tsx#L7-L9)*
