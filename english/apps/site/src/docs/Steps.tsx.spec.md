# Steps.tsx

*Source: [apps/site/src/docs/Steps.tsx](../../../../../apps/site/src/docs/Steps.tsx) · TypeScript · rev `cce1b5611785`*

## Types & Contracts

- **`Step`** *(interface)* — readonly `id: string`, readonly `label: string`, readonly `content: ReactNode` · [Steps.tsx:4–8](../../../../../apps/site/src/docs/Steps.tsx#L4-L8)

## Behavior

### `Arrow(flip?)`

*Accepts props optional `flip` (`boolean`).*

Renders a `<svg>` view.

*Source: [Steps.tsx:10–16](../../../../../apps/site/src/docs/Steps.tsx#L10-L16)*

### `Steps(label, steps)`

*Accepts props `label` (`string`) and `steps` (`readonly Step[]`).*

- Tracks UI state `at` (initially `0`).
- Sets `current` to `steps[at]`.
- Sets `last` to `steps.length - 1`.
- Returns `null` if `current` is missing or false.
- Renders a "Previous step" `<figure>` view, composed of `<Button>`, `<Arrow>`, iterating over `steps`.

*Source: [Steps.tsx:18–64](../../../../../apps/site/src/docs/Steps.tsx#L18-L64)*
