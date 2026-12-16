# main.tsx

*Source: [examples/everything-dev/apps/app/ui/src/main.tsx](../../../../../../../examples/everything-dev/apps/app/ui/src/main.tsx) · TypeScript · rev `3235f8b6f731`*

## Behavior

### `container`

*Returns `HTMLElement` or none.*

Calls `document.getElementById("root")`.

*Source: [main.tsx:7](../../../../../../../examples/everything-dev/apps/app/ui/src/main.tsx#L7)*

### `(module top-level)`

If the container exists, calls `createRoot(container).render( <StrictMode> <App /> </StrictMode>, )`.

*Source: [main.tsx:8–14](../../../../../../../examples/everything-dev/apps/app/ui/src/main.tsx#L8-L14)*
