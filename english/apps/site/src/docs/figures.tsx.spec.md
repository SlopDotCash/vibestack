# figures.tsx

*Source: [apps/site/src/docs/figures.tsx](../../../../../apps/site/src/docs/figures.tsx) · TypeScript · rev `441db34e740c`*

## Behavior

### `LazyStatesFigure`

Calls `lazy(() => import("./StatesFigure.tsx").then(({ StatesFigure }) => ({ default: StatesFi…`.

*Source: [figures.tsx:12](../../../../../apps/site/src/docs/figures.tsx#L12)*

### `DeferredStatesFigure()`

Renders a `Suspense` component, composed of `LazyStatesFigure`.

*Source: [figures.tsx:14–20](../../../../../apps/site/src/docs/figures.tsx#L14-L20)*

### `PipelineFigure()`

Renders a `Steps` component.

*Source: [figures.tsx:22–48](../../../../../apps/site/src/docs/figures.tsx#L22-L48)*

### `CheckStagesFigure()`

Renders a `Steps` component.

*Source: [figures.tsx:50–78](../../../../../apps/site/src/docs/figures.tsx#L50-L78)*

### `ReliesFigure()`

Renders a "Which rules a rule relies on" layout, iterating over `RELIES.nodes` and `more`.

*Source: [figures.tsx:80–107](../../../../../apps/site/src/docs/figures.tsx#L80-L107)*

### `FIGURES`

| Key | Value |
| :--- | :--- |
| `README.md#from-a-story-to-a-running-app` | PipelineFigure |
| `README.md#what-pnpm-check-runs` | CheckStagesFigure |
| `README.md#studio` | DeferredStatesFigure |
| `SPEC.md#review` | ReliesFigure |

*Source: [figures.tsx:109–114](../../../../../apps/site/src/docs/figures.tsx#L109-L114)*
