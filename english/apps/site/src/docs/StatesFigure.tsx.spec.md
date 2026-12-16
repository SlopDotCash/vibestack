# StatesFigure.tsx

*Source: [apps/site/src/docs/StatesFigure.tsx](../../../../../apps/site/src/docs/StatesFigure.tsx) · TypeScript · rev `ce0b3342822d`*

## Behavior

### `StatesFigure()`

Calls `useState(() => initialCursor(ORDER_SPEC))` (as `[cursor, setCursor]`), calls `projectStudio(ORDER_SPEC, cursor)` (as `view`), computes `{ snapshot }` as `cursor`, and returns `<figure className="flex flex-col overflow-hidden rounded-xl border border-border bg-card …`.

*Source: [StatesFigure.tsx:6–34](../../../../../apps/site/src/docs/StatesFigure.tsx#L6-L34)*
