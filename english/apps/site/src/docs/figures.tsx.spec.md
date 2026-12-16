# figures.tsx

*Source: [apps/site/src/docs/figures.tsx](../../../../../apps/site/src/docs/figures.tsx) · TypeScript · rev `441db34e740c`*

## Behavior

### `LazyStatesFigure`

Calls `lazy(() => import("./StatesFigure.tsx").then(({ StatesFigure }) => ({ default: StatesFi…` (as `LazyStatesFigure`).

*Source: [figures.tsx:12](../../../../../apps/site/src/docs/figures.tsx#L12)*

### `DeferredStatesFigure()`

Returns `<Suspense fallback={<div className="aspect-[800/314] w-full rounded-xl border border-bord…`.

*Source: [figures.tsx:14–20](../../../../../apps/site/src/docs/figures.tsx#L14-L20)*

### `PipelineFigure()`

Returns `<Steps label="From a story to a running app, in the order example" steps={PIPELINE.map( (…`.

*Source: [figures.tsx:22–48](../../../../../apps/site/src/docs/figures.tsx#L22-L48)*

### `CheckStagesFigure()`

Returns `<Steps label="The stages of pnpm check" steps={STAGES.map( (row, index): Step => ({ id: S…`.

*Source: [figures.tsx:50–78](../../../../../apps/site/src/docs/figures.tsx#L50-L78)*

### `ReliesFigure()`

Returns `<figure aria-label="Which rules a rule relies on" className="rounded-xl border border-bor…`.

*Source: [figures.tsx:80–107](../../../../../apps/site/src/docs/figures.tsx#L80-L107)*

### `FIGURES`

*Returns `Readonly<Partial<Record<`${DocFile}#${string}`, ComponentType>>>`.*

Computes `FIGURES` as `{ "README.md#from-a-story-to-a-running-app": PipelineFigure, "README.md#what-pnpm-c…`.

*Source: [figures.tsx:109–114](../../../../../apps/site/src/docs/figures.tsx#L109-L114)*
