# Steps.tsx

*Source: [apps/site/src/docs/Steps.tsx](../../../../../apps/site/src/docs/Steps.tsx) · TypeScript · rev `cce1b5611785`*

## Types & Contracts

- **`Step`** *(interface)* — readonly `id: string`, readonly `label: string`, readonly `content: ReactNode` · [Steps.tsx:4–8](../../../../../apps/site/src/docs/Steps.tsx#L4-L8)

## Behavior

### `Arrow({ flip = false })`

*Takes `{ flip = false }: { readonly flip?: boolean }`.*

Returns `<svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 fill-none stroke-current", fli…`.

*Source: [Steps.tsx:10–16](../../../../../apps/site/src/docs/Steps.tsx#L10-L16)*

### `Steps({ label, steps })`

*Takes `{ label, steps }: { readonly label: string; readonly steps: reado…`.*

- Calls `useState(0)` (as `[at, setAt]`).
- Computes `current` as `steps[at]`.
- Computes `last` as `steps.length - 1`.
- Returns `null` if `current` is missing or false.
- Returns `<figure aria-label={label} className="flex flex-col overflow-hidden rounded-xl border bor…`.

*Source: [Steps.tsx:18–64](../../../../../apps/site/src/docs/Steps.tsx#L18-L64)*
