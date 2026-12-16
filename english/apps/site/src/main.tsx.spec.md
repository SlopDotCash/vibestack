# main.tsx

*Source: [apps/site/src/main.tsx](../../../../apps/site/src/main.tsx) · TypeScript · rev `124f379ba6e2`*

## Types & Contracts

- **`HotState`** *(interface)* — `root?: Root` · [main.tsx:6–8](../../../../apps/site/src/main.tsx#L6-L8)

## Behavior

### `container`

*Returns `HTMLElement | null`.*

Calls `document.getElementById("root")`.

*Source: [main.tsx:11](../../../../apps/site/src/main.tsx#L11)*

### `mount()`

- Returns if the container is missing.
- Awaits `loadSiteRoute(pathname)`.
- Renders a `StrictMode` component.
- When the root exists:
  - Calls `root.render(page)`.
- Otherwise:
  - When `container.firstElementChild` and the container's dataset route is the route's kind:
    - Updates the root to `hydrateRoot(container, page)`.
  - Otherwise:
    - Updates the root to `createRoot(container)`.
    - Calls `root.render(page)`.

*Source: [main.tsx:15–27](../../../../apps/site/src/main.tsx#L15-L27)*

### `(IfStatement)()`

Reads `if (import.meta.hot) { import.meta.hot.accept(); import.meta.hot.dispose((data: HotState) => { data…`.

*Source: [main.tsx:29–34](../../../../apps/site/src/main.tsx#L29-L34)*

### `(module top-level)`

Calls `mount().catch(() => { if (container && !container.firstElementChild) { container.textCo…`.

*Source: [main.tsx:36–40](../../../../apps/site/src/main.tsx#L36-L40)*
