# main.tsx

*Source: [apps/site/src/main.tsx](../../../../apps/site/src/main.tsx) · TypeScript · rev `124f379ba6e2`*

## Data Shapes & Contracts

### `HotState` *(Data Shape)* · [main.tsx:6–8](../../../../apps/site/src/main.tsx#L6-L8)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | `Root` | optional |

## Behavior

### `container`

*Returns `HTMLElement` or none.*

Calls `document.getElementById("root")`.

*Source: [main.tsx:11](../../../../apps/site/src/main.tsx#L11)*

### `mount()`

```mermaid
flowchart TD
    s1(["mount"])
    s2{"the container is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["loadSiteRoute(pathname)"]
    s2 --> s4
    s5["renders a StrictMode component"]
    s4 --> s5
    s6{"the root exists?"}
    s5 --> s6
    s7["root.render(page)"]
    s6 -- "Yes" --> s7
```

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

### `(module top-level)`

- When `import.meta.hot`:
  - Calls `import.meta.hot.accept()`.
  - Calls `import.meta.hot.dispose((data: HotState) => { data.root = root; })`.

*Source: [main.tsx:29–34](../../../../apps/site/src/main.tsx#L29-L34)*

### `(module top-level)`

Calls `mount().catch(() => { if (container && !container.firstElementChild) { container.textCo…`.

*Source: [main.tsx:36–40](../../../../apps/site/src/main.tsx#L36-L40)*
