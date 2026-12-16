# StatesFigure.tsx

*Source: [apps/site/src/docs/StatesFigure.tsx](../../../../../apps/site/src/docs/StatesFigure.tsx) · TypeScript · rev `ce0b3342822d`*

## Behavior

### `StatesFigure()`

Tracks UI state `cursor` (initially `() => initialCursor(ORDER_SPEC)`), calls `projectStudio(ORDER_SPEC, cursor)`, sets `{ snapshot }` to the cursor, and renders a layout, composed of `StateCanvas`, `Button`.

*Source: [StatesFigure.tsx:6–34](../../../../../apps/site/src/docs/StatesFigure.tsx#L6-L34)*
