# Steps.tsx

*Source: [apps/site/src/docs/Steps.tsx](../../../../../apps/site/src/docs/Steps.tsx) · TypeScript · rev `cce1b5611785`*

## Types & Contracts

- **`Step`** *(interface)* — readonly `id: string`, readonly `label: string`, readonly `content: ReactNode` · [Steps.tsx:4–8](../../../../../apps/site/src/docs/Steps.tsx#L4-L8)

## Behavior

### `Arrow(flip?)`

*Accepts props optional `flip` (`boolean`).*

Renders a layout.

*Source: [Steps.tsx:10–16](../../../../../apps/site/src/docs/Steps.tsx#L10-L16)*

### `Steps(label, steps)`

*Accepts props `label` (`string`) and `steps` (`readonly Step[]`).*

- Tracks UI state `at` (initially `0`).
- Sets the current to the entry for the at in steps.
- Sets the last to `steps.length - 1`.
- Returns nothing (`null`) if the current is missing.
- Renders a "Previous step" layout, composed of `Button`, `Arrow`, iterating over `steps`.

*Source: [Steps.tsx:18–64](../../../../../apps/site/src/docs/Steps.tsx#L18-L64)*
