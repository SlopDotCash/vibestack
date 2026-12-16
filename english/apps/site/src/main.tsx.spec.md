# main.tsx

*Source: [apps/site/src/main.tsx](../../../../apps/site/src/main.tsx) · TypeScript · rev `124f379ba6e2`*

## Types & Contracts

- **`HotState`** *(interface)* — `root?: Root` · [main.tsx:6–8](../../../../apps/site/src/main.tsx#L6-L8)

## Behavior

### `container`

*Returns `HTMLElement | null`.*

Calls `document.getElementById("root")` (as `container`).

*Source: [main.tsx:11](../../../../apps/site/src/main.tsx#L11)*

### `mount()`

- Returns if `container` is missing or false.
- Awaits `loadSiteRoute(pathname)` (as `route`).
- Computes `page` as `<StrictMode>{route.element}</StrictMode>`.
- **If** `root`:
  - Calls `root.render(page)`.
- **Otherwise:**
  - **If** `container.firstElementChild` and `container.dataset.route` is `route.kind`:
    - Updates `root = hydrateRoot(container, page)`.
  - **Otherwise:**
    - Updates `root = createRoot(container)`.
    - Calls `root.render(page)`.

*Source: [main.tsx:15–27](../../../../apps/site/src/main.tsx#L15-L27)*

### `(IfStatement)()`

Reads `if (import.meta.hot) { import.meta.hot.accept(); import.meta.hot.dispose((data: HotState) => { data…`.

*Source: [main.tsx:29–34](../../../../apps/site/src/main.tsx#L29-L34)*

### `(module top-level)`

Calls `mount().catch(() => { if (container && !container.firstElementChild) { container.textCo…`.

*Source: [main.tsx:36–40](../../../../apps/site/src/main.tsx#L36-L40)*
